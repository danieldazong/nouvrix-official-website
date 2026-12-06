import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, test } from 'node:test';
import {
  processStartProjectSubmission,
  validateAndBuildBrief,
} from '../server/projectEmailService.ts';

const TEST_API_KEY = 're_test_key_do_not_leak';
const ENV_KEYS = [
  'RESEND_API_KEY',
  'MAIL_FROM',
  'NOTIFICATION_EMAIL',
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_SECURE',
  'SMTP_USER',
  'SMTP_PASS',
  'GMAIL_USER',
  'GMAIL_APP_PASSWORD',
] as const;

interface ResendCall {
  headers: Record<string, string>;
  body: {
    from: string;
    to: string[];
    reply_to: string;
    subject: string;
    html: string;
    text: string;
  };
}

const realFetch = globalThis.fetch;
const savedEnv: Record<string, string | undefined> = {};
let calls: ResendCall[] = [];
let ipCounter = 0;

function nextIp(): string {
  ipCounter += 1;
  return `203.0.113.${ipCounter}`;
}

function stubFetch(respond: () => Response | Promise<Response>): void {
  globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
    calls.push({
      headers: init?.headers as Record<string, string>,
      body: JSON.parse(String(init?.body)),
    });
    return respond();
  }) as typeof fetch;
}

function validInquiry(overrides: Record<string, unknown> = {}) {
  return {
    submissionType: 'general_inquiry',
    name: 'Jordan Lee',
    email: 'jordan@example.com',
    message: 'Hello, we would like to talk about a partnership.',
    website: '',
    ...overrides,
  };
}

beforeEach(() => {
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key];
    delete process.env[key];
  }
  process.env.RESEND_API_KEY = TEST_API_KEY;
  process.env.NOTIFICATION_EMAIL = 'studio@nouvrix.test';
  calls = [];
});

afterEach(() => {
  globalThis.fetch = realFetch;
  for (const key of ENV_KEYS) {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
});

describe('general_inquiry: success', () => {
  test('confirmed delivery returns 200 ok with a reference id', async () => {
    stubFetch(() => new Response('{}', { status: 200 }));
    const result = await processStartProjectSubmission(validInquiry(), nextIp());

    assert.equal(result.status, 200);
    assert.equal(result.body.ok, true);
    assert.match(result.body.referenceId ?? '', /^NVX-\d{6}$/);
  });

  test('sends exactly one email, only to the studio, never to the submitter', async () => {
    stubFetch(() => new Response('{}', { status: 200 }));
    await processStartProjectSubmission(validInquiry(), nextIp());

    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0].body.to, ['studio@nouvrix.test']);
    assert.match(calls[0].body.reply_to, /jordan@example\.com/);
    assert.match(calls[0].body.subject, /GENERAL INQUIRY/);
    assert.match(calls[0].body.text, /Hello, we would like to talk/);
  });

  test('does not leak the API key in the response', async () => {
    stubFetch(() => new Response('{}', { status: 200 }));
    const result = await processStartProjectSubmission(validInquiry(), nextIp());
    assert.ok(!JSON.stringify(result).includes(TEST_API_KEY));
  });

  test('escapes HTML in the message', async () => {
    stubFetch(() => new Response('{}', { status: 200 }));
    await processStartProjectSubmission(
      validInquiry({ message: '<script>alert(1)</script> please call me' }),
      nextIp()
    );
    assert.ok(!calls[0].body.html.includes('<script>alert(1)</script>'));
    assert.ok(calls[0].body.html.includes('&lt;script&gt;'));
  });

  test('strips CR/LF from name so headers cannot be injected', () => {
    const result = validateAndBuildBrief(
      validInquiry({ name: 'Eve\r\nBcc: victim@example.com' })
    );
    assert.equal(result.ok, true);
    if (result.ok) assert.ok(!/[\r\n]/.test(result.brief.name));
  });
});

describe('email header safety', () => {
  const hostileNames = [
    'Eve <evil@attacker.test>',
    'Eve" <evil@attacker.test>, "Bob',
    'Eve\r\nBcc: victim@example.com',
    'Eve\nReply-To: evil@attacker.test',
    'Eve, Mallory; Trent',
  ];

  for (const name of hostileNames) {
    test(`Reply-To is the bare submitter address for name ${JSON.stringify(name)}`, async () => {
      stubFetch(() => new Response('{}', { status: 200 }));
      const result = await processStartProjectSubmission(validInquiry({ name }), nextIp());

      assert.equal(result.status, 200);
      assert.equal(calls.length, 1);
      assert.equal(calls[0].body.reply_to, 'jordan@example.com');
      assert.ok(!/[\r\n]/.test(calls[0].body.subject));
      assert.ok(!/[\r\n]/.test(calls[0].body.from));
      assert.ok(!calls[0].body.reply_to.includes(name.split(/[\r\n]/)[0]));
    });
  }

  test('project submissions also use the bare address for Reply-To', async () => {
    stubFetch(() => new Response('{}', { status: 200 }));
    await processStartProjectSubmission(
      {
        selectedService: 'websites',
        budget: 'Under $10,000',
        timeline: '1–2 months',
        name: 'Eve <evil@attacker.test>',
        email: 'casey@example.com',
        summary: 'We need a marketing website for our new product line.',
      },
      nextIp()
    );
    const studio = calls.find((c) => c.body.to[0] === 'studio@nouvrix.test');
    assert.equal(studio?.body.reply_to, 'casey@example.com');
  });

  for (const email of [
    'a>b@example.com',
    '"x"@example.com',
    'a,b@example.com',
    'Eve <evil@attacker.test>',
    'a@b@example.com',
  ]) {
    test(`address with header-altering characters is rejected: ${email}`, async () => {
      stubFetch(() => new Response('{}', { status: 200 }));
      const result = await processStartProjectSubmission(validInquiry({ email }), nextIp());
      assert.equal(result.status, 400);
      assert.equal(calls.length, 0);
    });
  }
});

describe('general_inquiry: validation failures (no email is sent)', () => {
  const cases: Array<[string, Record<string, unknown>]> = [
    ['missing name', { name: '' }],
    ['non-string name', { name: 42 }],
    ['name over 120 chars', { name: 'a'.repeat(121) }],
    ['invalid email', { email: 'not-an-email' }],
    ['email over 254 chars', { email: `${'a'.repeat(250)}@x.co` }],
    ['message too short', { message: 'short' }],
    ['message missing', { message: undefined }],
    ['message too long', { message: 'a'.repeat(5001) }],
    ['message sent under the project "summary" key only', { message: undefined, summary: 'x'.repeat(50) }],
    ['company over 140 chars', { company: 'c'.repeat(141) }],
  ];

  for (const [label, overrides] of cases) {
    test(label, async () => {
      stubFetch(() => new Response('{}', { status: 200 }));
      const result = await processStartProjectSubmission(validInquiry(overrides), nextIp());

      assert.equal(result.status, 400);
      assert.equal(result.body.ok, false);
      assert.ok(result.body.error);
      assert.equal(calls.length, 0);
    });
  }

  test('honeypot submissions are rejected without sending', async () => {
    stubFetch(() => new Response('{}', { status: 200 }));
    const result = await processStartProjectSubmission(
      validInquiry({ website: 'http://spam.example' }),
      nextIp()
    );
    assert.equal(result.status, 400);
    assert.equal(result.body.ok, false);
    assert.equal(calls.length, 0);
  });
});

describe('general_inquiry: error states never report success', () => {
  test('email not configured returns 503 EMAIL_NOT_CONFIGURED', async () => {
    delete process.env.RESEND_API_KEY;
    stubFetch(() => new Response('{}', { status: 200 }));
    const result = await processStartProjectSubmission(validInquiry(), nextIp());

    assert.equal(result.status, 503);
    assert.equal(result.body.ok, false);
    assert.equal(result.body.code, 'EMAIL_NOT_CONFIGURED');
    assert.equal(result.body.referenceId, undefined);
    assert.equal(calls.length, 0);
  });

  test('provider rejection (HTTP 500) returns 502 EMAIL_DELIVERY_FAILED', async () => {
    stubFetch(() => new Response(`boom ${TEST_API_KEY}`, { status: 500 }));
    const result = await processStartProjectSubmission(validInquiry(), nextIp());

    assert.equal(result.status, 502);
    assert.equal(result.body.ok, false);
    assert.equal(result.body.code, 'EMAIL_DELIVERY_FAILED');
    assert.equal(result.body.referenceId, undefined);
    assert.ok(!JSON.stringify(result).includes(TEST_API_KEY));
  });

  test('provider authentication failure (HTTP 401) returns 502', async () => {
    stubFetch(() => new Response('{"message":"invalid key"}', { status: 401 }));
    const result = await processStartProjectSubmission(validInquiry(), nextIp());
    assert.equal(result.status, 502);
    assert.equal(result.body.ok, false);
  });

  test('network failure while contacting provider returns 502', async () => {
    globalThis.fetch = (async () => {
      throw new TypeError('fetch failed');
    }) as typeof fetch;
    const result = await processStartProjectSubmission(validInquiry(), nextIp());

    assert.equal(result.status, 502);
    assert.equal(result.body.ok, false);
    assert.equal(result.body.code, 'EMAIL_DELIVERY_FAILED');
  });

  test('rate limit returns 429 after repeated submissions from one IP', async () => {
    stubFetch(() => new Response('{}', { status: 200 }));
    const ip = nextIp();
    let last = await processStartProjectSubmission(validInquiry(), ip);
    for (let i = 0; i < 8; i += 1) {
      last = await processStartProjectSubmission(validInquiry(), ip);
    }
    assert.equal(last.status, 429);
    assert.equal(last.body.code, 'RATE_LIMITED');
  });
});

describe('existing project submissions are unaffected', () => {
  test('standard start-project form still sends confirmation + studio copy', async () => {
    stubFetch(() => new Response('{}', { status: 200 }));
    const result = await processStartProjectSubmission(
      {
        selectedService: 'websites',
        budget: 'Under $10,000',
        timeline: '1–2 months',
        name: 'Casey Rowe',
        email: 'casey@example.com',
        summary: 'We need a marketing website for our new product line.',
        website: '',
      },
      nextIp()
    );

    assert.equal(result.status, 200);
    assert.equal(calls.length, 2);
    assert.deepEqual(
      calls.map((c) => c.body.to[0]).sort(),
      ['casey@example.com', 'studio@nouvrix.test']
    );
  });

  test('unknown submissionType with a "message" field is not treated as a general inquiry', () => {
    const result = validateAndBuildBrief({
      submissionType: 'something-else',
      name: 'X Y',
      email: 'x@example.com',
      message: 'This message should not satisfy the project summary check.',
    });
    assert.equal(result.ok, false);
  });
});
