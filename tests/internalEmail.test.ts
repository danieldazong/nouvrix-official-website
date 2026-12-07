import assert from 'node:assert/strict';
import { afterEach, describe, test } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { processStartProjectSubmission } from '../server/projectEmailService.ts';

const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"></div></body></html>', {
  url: 'https://nouvrix.test/',
  pretendToBeVisual: true,
});
for (const key of [
  'window', 'document', 'navigator', 'history', 'location', 'HTMLElement', 'Node', 'Event',
  'MouseEvent', 'PopStateEvent', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame',
]) {
  Object.defineProperty(globalThis, key, {
    value: (dom.window as unknown as Record<string, unknown>)[key],
    configurable: true,
    writable: true,
  });
}
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
(dom.window as unknown as { scrollTo: () => void }).scrollTo = () => {};

const { act, createElement } = await import('react');
const { createRoot } = await import('react-dom/client');
const { BrowserRouter } = await import('react-router');
const { default: App } = await import('../src/App.tsx');
const win = dom.window;
const doc = win.document;

const INTERNAL = /daniel@/i;
const realFetch = globalThis.fetch;
const savedEnv = { ...process.env };
let root: ReturnType<typeof createRoot> | null = null;

afterEach(async () => {
  globalThis.fetch = realFetch;
  for (const key of ['RESEND_API_KEY', 'NOTIFICATION_EMAIL', 'SMTP_HOST', 'GMAIL_USER']) {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
  if (root) {
    const r = root;
    root = null;
    await act(async () => r.unmount());
  }
});

async function mount(url: string): Promise<void> {
  win.history.replaceState(null, '', url);
  root = createRoot(doc.getElementById('root')!);
  await act(async () => {
    root!.render(createElement(BrowserRouter, null, createElement(App)));
  });
}
async function type(sel: string, value: string): Promise<void> {
  const el = doc.querySelector<HTMLInputElement | HTMLTextAreaElement>(sel)!;
  const proto = el.tagName === 'TEXTAREA' ? win.HTMLTextAreaElement.prototype : win.HTMLInputElement.prototype;
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, value);
    el.dispatchEvent(new win.Event('input', { bubbles: true }));
  });
}
async function submit(prefix: 'bp' | 'review', status: number, body: object): Promise<void> {
  globalThis.fetch = (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;
  await type(`#${prefix}-name`, 'Alex Rivera');
  await type(`#${prefix}-email`, 'alex@example.com');
  await type(`#${prefix}-summary`, 'We need a simple website for our new local business.');
  await act(async () => {
    doc.querySelector(`#${prefix}-name`)!.closest('form')!
      .dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 30));
  });
}
const pageText = () => doc.querySelector('main')!.textContent!;
const links = () => [...doc.querySelectorAll('a')].map((a) => a.getAttribute('href') ?? '').join(' ');

describe('customer-facing screens never show the internal address', () => {
  test('Start a Project confirmation uses the approved wording and keeps the details', async () => {
    await mount('/start-project?service=websites');
    await submit('bp', 200, { ok: true, referenceId: 'NVX-123456' });
    const text = pageText();
    assert.ok(text.includes('A confirmation email has been sent to your email address. The Nouvrix Team has received your project brief and will review the details.'));
    assert.ok(text.includes("We'll be in touch with the next steps."));
    for (const detail of ['NVX-123456', 'Alex Rivera', 'Website Design & Development', 'Not sure yet', 'Anticipated Budget', 'Target Start', 'Organization']) {
      assert.ok(text.includes(detail), detail);
    }
    assert.doesNotMatch(text, INTERNAL);
    assert.doesNotMatch(links(), INTERNAL);
  });

  test('Pricing review confirmation', async () => {
    await mount('/pricing');
    await submit('review', 200, { ok: true, referenceId: 'NVX-654321' });
    assert.ok(pageText().includes('NVX-654321'));
    assert.ok(pageText().includes('alex@example.com'));
    assert.doesNotMatch(pageText(), INTERNAL);
  });

  test('Pricing review failure points to the public address', async () => {
    await mount('/pricing');
    await submit('review', 502, { ok: false });
    assert.ok(pageText().includes('hello@nouvrix.com'));
    assert.ok(links().includes('mailto:hello@nouvrix.com'));
    assert.doesNotMatch(pageText(), INTERNAL);
    assert.doesNotMatch(links(), INTERNAL);
  });

  test('no frontend source or public text file contains it', () => {
    const rootDir = fileURLToPath(new URL('..', import.meta.url));
    const walk = (dir: string): string[] =>
      readdirSync(join(rootDir, dir), { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
    const files = ['index.html', ...walk('src'), ...walk('public')]
      .filter((f) => /[.](tsx?|jsx?|css|html|json|txt|xml|svg|webmanifest)$/.test(f));
    assert.ok(files.length > 20);
    for (const f of files) assert.doesNotMatch(readFileSync(join(rootDir, f), 'utf8'), INTERNAL, f);
  });
});

describe('API responses and the customer email', () => {
  const SECRET = 'private-recipient@internal.test';
  const payload = {
    selectedService: 'websites',
    budget: 'Not sure yet',
    timeline: '1–2 months',
    name: 'Jordan Lee',
    email: 'jordan@example.com',
    summary: 'We need a simple marketing website for our new business.',
  };
  type Sent = { to: string[]; subject: string; html: string; text: string; reply_to: string };

  async function run(ip: string, resend: 'ok' | 'fails' | 'unset') {
    const sent: Sent[] = [];
    process.env.NOTIFICATION_EMAIL = SECRET;
    delete process.env.SMTP_HOST;
    delete process.env.GMAIL_USER;
    if (resend === 'unset') delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = 're_test_key';
    globalThis.fetch = (async (_u: unknown, init?: RequestInit) => {
      sent.push(JSON.parse(String(init?.body)));
      return new Response('{}', { status: resend === 'ok' ? 200 : 500 });
    }) as typeof fetch;
    const result = await processStartProjectSubmission(payload, ip);
    return { result, sent, body: JSON.stringify(result.body) };
  }

  for (const [mode, status, ip] of [['ok', 200, '198.51.100.201'], ['fails', 502, '198.51.100.202'], ['unset', 503, '198.51.100.203']] as const) {
    test(`response with delivery "${mode}" names no internal recipient`, async (t) => {
      t.mock.method(console, 'error', () => {});
      const { result, body } = await run(ip, mode);
      assert.equal(result.status, status);
      assert.doesNotMatch(body, INTERNAL);
      assert.ok(!body.includes(SECRET));
    });
  }

  test('the studio notification still goes to the configured recipient', async () => {
    const { sent } = await run('198.51.100.204', 'ok');
    assert.equal(sent.filter((m) => m.to.includes(SECRET)).length, 1);
  });

  test('the customer email subject and body name no internal recipient', async () => {
    const { sent } = await run('198.51.100.205', 'ok');
    const customer = sent.find((m) => m.to.includes(payload.email))!;
    for (const part of [customer.subject, customer.html, customer.text]) {
      assert.ok(!part.includes(SECRET));
      assert.doesNotMatch(part, INTERNAL);
    }
  });

  // KNOWN GAP: Reply-To on the customer email is still the notification recipient. Changing it
  // reroutes customer replies, so it waits for approval and a verified hello@ mailbox.
  test(
    'the customer email Reply-To does not expose the internal recipient',
    { todo: 'needs approval to change email delivery configuration' },
    async () => {
      const { sent } = await run('198.51.100.206', 'ok');
      assert.notEqual(sent.find((m) => m.to.includes(payload.email))!.reply_to, SECRET);
    },
  );
});
