import assert from 'node:assert/strict';
import { afterEach, describe, test } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"></div></body></html>', {
  url: 'https://nouvrix.test/',
  pretendToBeVisual: true,
});
for (const key of [
  'window', 'document', 'navigator', 'history', 'location', 'HTMLElement', 'Node', 'Event',
  'MouseEvent', 'PopStateEvent', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'FileReader', 'File', 'Blob',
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

type Root = ReturnType<typeof createRoot>;
let root: Root | null = null;
async function mount(url = '/'): Promise<void> {
  win.history.replaceState(null, '', url);
  root = createRoot(doc.getElementById('root')!);
  await act(async () => {
    root!.render(createElement(BrowserRouter, null, createElement(App)));
  });
}
afterEach(async () => {
  if (root) {
    const r = root;
    root = null;
    await act(async () => r.unmount());
  }
});

(URL as unknown as { createObjectURL: () => string }).createObjectURL = () => 'blob:test';
(URL as unknown as { revokeObjectURL: () => void }).revokeObjectURL = () => {};
const rules = await import('../src/attachments/rules.ts');
const realFetch = globalThis.fetch;

const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPG = [0xff, 0xd8, 0xff, 0xe0];
const WEBP = [0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50];
const ZIP = [0x50, 0x4b, 0x03, 0x04];
const EXE = [0x4d, 0x5a, 0x90, 0x00];

function makeFile(name: string, sig: number[], size = 2048): File {
  const bytes = new Uint8Array(Math.max(size, sig.length));
  bytes.set(sig);
  return new win.File([bytes], name, { type: 'application/octet-stream', lastModified: 1 });
}
const fileInput = () => doc.querySelector<HTMLInputElement>('main form input[type=file][multiple]')!;
const replaceInput = () => doc.querySelector<HTMLInputElement>('main form input[type=file]:not([multiple])')!;
const rows = () => Array.from(doc.querySelectorAll('ul[aria-label="Selected attachments"] li'));
const names = () => rows().map((r) => r.querySelector('span span')!.textContent);
const alertText = () => doc.querySelector('[role=alert]')?.textContent ?? '';

async function pick(input: HTMLInputElement, files: File[]): Promise<void> {
  Object.defineProperty(input, 'files', { value: files, configurable: true });
  await act(async () => {
    input.dispatchEvent(new win.Event('change', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 40));
  });
}
async function click(el: Element): Promise<void> {
  await act(async () => {
    el.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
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

describe('attachment rules (client-side convenience checks)', () => {
  test('extension allowlist, case-insensitive, hostile names do not confuse it', () => {
    assert.deepEqual([...rules.ATTACHMENT_EXTENSIONS], ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'docx']);
    assert.equal(rules.MAX_ATTACHMENTS, 5);
    assert.equal(rules.MAX_ATTACHMENT_BYTES, 10 * 1024 * 1024);
    assert.equal(rules.extensionOf('Brief.PDF'), 'pdf');
    assert.equal(rules.extensionOf('invoice.pdf.exe'), 'exe');
    assert.equal(rules.extensionOf('../../etc/passwd.png'), 'png');
    assert.equal(rules.extensionOf('noextension'), '');
    assert.equal(rules.extensionOf('.pdf'), '');
    for (const bad of ['a.exe', 'a.svg', 'a.html', 'a.js', 'a.zip', 'a.docm', 'a.gif', 'a.pdf.exe', 'a']) {
      assert.match(rules.checkCandidate({ name: bad, size: 10 }, 0) ?? '', /not a supported file type/, bad);
    }
  });

  test('size and count limits', () => {
    const limit = 10 * 1024 * 1024;
    assert.equal(rules.checkCandidate({ name: 'a.pdf', size: limit }, 0), null);
    assert.match(rules.checkCandidate({ name: 'a.pdf', size: limit + 1 }, 0)!, /10 MB or smaller/);
    assert.match(rules.checkCandidate({ name: 'a.pdf', size: 0 }, 0)!, /empty/);
    assert.equal(rules.checkCandidate({ name: 'a.pdf', size: 1 }, 4), null);
    assert.match(rules.checkCandidate({ name: 'a.pdf', size: 1 }, 5)!, /up to 5 files/);
  });

  test('file signatures: real files match, disguised files do not', () => {
    const k = (b: number[]) => rules.sniffKind(new Uint8Array(b));
    assert.equal(k(PDF), 'pdf');
    assert.equal(k(PNG), 'png');
    assert.equal(k(JPG), 'jpeg');
    assert.equal(k(WEBP), 'webp');
    assert.equal(k(ZIP), 'docx');
    assert.equal(k(EXE), null);
    assert.equal(k([]), null);
    assert.equal(rules.signatureMatchesExtension('x.jpg', k(JPG)), true);
    assert.equal(rules.signatureMatchesExtension('x.jpeg', k(JPG)), true);
    assert.equal(rules.signatureMatchesExtension('x.pdf', k(EXE)), false, 'program renamed to .pdf');
    assert.equal(rules.signatureMatchesExtension('x.png', k(JPG)), false, 'JPEG renamed to .png');
    assert.equal(rules.signatureMatchesExtension('x.pdf', k(ZIP)), false);
  });
});

describe('Project References & Attachments section', () => {
  test('is optional, titled and worded as specified, inside the form on the left, before submit', async () => {
    await mount('/start-project');
    const form = doc.querySelector('main form')!;
    assert.match(form.textContent!, /Project References & Attachments/);
    assert.match(form.textContent!, /Have a design, document, screenshot, or example you'd like us to review\? Attach it here to help us understand your project\./);
    assert.match(form.textContent!, /optional/i);
    const input = fileInput();
    assert.equal(input.multiple, true);
    assert.equal(input.getAttribute('accept'), '.pdf,.jpg,.jpeg,.png,.webp,.docx');
    const submit = form.querySelector('button[type=submit]')!;
    assert.ok(input.compareDocumentPosition(submit) & win.Node.DOCUMENT_POSITION_FOLLOWING, 'picker is before submit');
    assert.equal(rows().length, 0);
  });

  test('is clearly labelled as a preview: files are not uploaded', async () => {
    await mount('/start-project');
    assert.match(doc.querySelector('main form [role=note]')!.textContent!, /Preview only[.] Attachments are not uploaded or sent yet/);
  });

  test('selecting several valid files lists names, sizes and thumbnails for images', async () => {
    await mount('/start-project');
    await pick(fileInput(), [makeFile('brief.pdf', PDF), makeFile('mock.png', PNG), makeFile('photo.JPG', JPG), makeFile('hero.webp', WEBP), makeFile('spec.docx', ZIP)]);
    assert.deepEqual(names(), ['brief.pdf', 'mock.png', 'photo.JPG', 'hero.webp', 'spec.docx']);
    assert.equal(alertText(), '');
    assert.equal(rows().filter((r) => r.querySelector('img')).length, 3, 'image thumbnails');
    assert.equal(rows()[0].querySelector('img'), null, 'PDF gets a file icon');
    assert.match(rows()[0].textContent!, /2 KB/);
  });

  test('a sixth file is refused with a clear message', async () => {
    await mount('/start-project');
    const six = ['a', 'b', 'c', 'd', 'e', 'f'].map((n) => makeFile(n + '.pdf', PDF));
    await pick(fileInput(), six);
    assert.equal(rows().length, 5);
    assert.match(alertText(), /up to 5 files/);
  });

  test('oversized, unsupported, empty, duplicate and disguised files are rejected with specific errors', async () => {
    await mount('/start-project');
    await pick(fileInput(), [
      makeFile('huge.pdf', PDF, 10 * 1024 * 1024 + 1),
      makeFile('tool.exe', EXE),
      makeFile('empty.pdf', [], 0),
      makeFile('fake.pdf', EXE),
      makeFile('fake.png', JPG),
      makeFile('good.pdf', PDF),
    ]);
    assert.deepEqual(names(), ['good.pdf']);
    const msg = alertText();
    assert.match(msg, /huge.pdf is 10.0 MB|huge.pdf is 10[.]\d MB/);
    assert.match(msg, /tool.exe is not a supported file type/);
    assert.match(msg, /empty.pdf is empty/);
    assert.match(msg, /fake.pdf doesn't look like a valid PDF file/);
    assert.match(msg, /fake.png doesn't look like a valid PNG file/);
    await pick(fileInput(), [makeFile('good.pdf', PDF)]);
    assert.match(alertText(), /already attached/);
    assert.equal(rows().length, 1);
  });

  test('exactly 10 MB is accepted', async () => {
    await mount('/start-project');
    await pick(fileInput(), [makeFile('limit.pdf', PDF, 10 * 1024 * 1024)]);
    assert.deepEqual(names(), ['limit.pdf']);
    assert.equal(alertText(), '');
  });

  test('files can be removed, and a replacement keeps its position', async () => {
    await mount('/start-project');
    await pick(fileInput(), [makeFile('one.pdf', PDF), makeFile('two.png', PNG), makeFile('three.pdf', PDF)]);
    await click(doc.querySelector('button[aria-label="Remove two.png"]')!);
    assert.deepEqual(names(), ['one.pdf', 'three.pdf']);

    await click(doc.querySelector('button[aria-label="Replace one.pdf"]')!);
    await pick(replaceInput(), [makeFile('new.jpg', JPG)]);
    assert.deepEqual(names(), ['new.jpg', 'three.pdf']);

    await click(doc.querySelector('button[aria-label="Replace three.pdf"]')!);
    await pick(replaceInput(), [makeFile('bad.pdf', EXE)]);
    assert.deepEqual(names(), ['new.jpg', 'three.pdf'], 'a bad replacement leaves the original');
    assert.match(alertText(), /bad.pdf doesn't look like a valid PDF/);
  });

  test('drag and drop adds files', async () => {
    await mount('/start-project');
    const zone = fileInput().closest('label')!;
    const drop = new win.Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(drop, 'dataTransfer', { value: { files: [makeFile('dropped.pdf', PDF)] } });
    await act(async () => {
      zone.dispatchEvent(drop);
      await new Promise((r) => setTimeout(r, 40));
    });
    assert.deepEqual(names(), ['dropped.pdf']);
  });

  test('keyboard and screen-reader support: native focusable input, labelled buttons, live regions', async () => {
    await mount('/start-project');
    const input = fileInput();
    assert.notEqual(input.getAttribute('tabindex'), '-1');
    assert.match(input.className, /sr-only/, 'visually hidden but still focusable, not display:none');
    assert.ok(input.getAttribute('aria-describedby'));
    assert.ok(input.closest('label'), 'the whole drop zone is the control label');
    await pick(input, [makeFile('brief.pdf', PDF)]);
    for (const b of doc.querySelectorAll('ul[aria-label="Selected attachments"] button')) {
      assert.equal(b.tagName, 'BUTTON');
      assert.equal((b as HTMLButtonElement).type, 'button');
      assert.match(b.getAttribute('aria-label')!, /^(Remove|Replace) brief.pdf$/);
    }
    assert.ok(doc.querySelector('[aria-live=polite]'));
    await pick(input, [makeFile('x.exe', EXE)]);
    assert.ok(doc.querySelector('[role=alert]'), 'errors are announced');
  });

  test('mobile: long names truncate inside the row instead of overflowing the form', async () => {
    await mount('/start-project');
    await pick(fileInput(), [makeFile('a-very-long-file-name-for-a-design-reference-document-v12-final-FINAL.pdf', PDF)]);
    const row = rows()[0];
    assert.match(row.className, /flex/);
    assert.match(row.querySelector('span.min-w-0')!.className, /min-w-0/);
    assert.match(row.querySelector('span span')!.className, /truncate/);
  });
});

describe('submission with and without attachments (prototype: files are never sent)', () => {
  async function submitForm(): Promise<Array<{ url: string; init: RequestInit }>> {
    const calls: Array<{ url: string; init: RequestInit }> = [];
    globalThis.fetch = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ ok: true, referenceId: 'NVX-123456' }), { status: 200 });
    }) as typeof fetch;
    await type('#bp-name', 'Alex Rivera');
    await type('#bp-email', 'alex@example.com');
    await type('#bp-summary', 'We want to build a companion app for our customers.');
    await act(async () => {
      doc.querySelector('form')!.dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 40));
    });
    globalThis.fetch = realFetch;
    return calls;
  }

  test('no attachments: the request and success screen are unchanged', async () => {
    await mount('/start-project?service=mobile-apps');
    const calls = await submitForm();
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, '/api/start-project');
    const body = JSON.parse(String(calls[0].init.body));
    assert.deepEqual(Object.keys(body).sort(), ['budget', 'company', 'email', 'name', 'selectedService', 'summary', 'timeline', 'website']);
    assert.match(doc.querySelector('main')!.textContent!, /Blueprint Received/);
    assert.doesNotMatch(doc.querySelector('main')!.textContent!, /were not uploaded|was not uploaded/);
  });

  test('with attachments: still one JSON request to the existing endpoint, files are not included, and the user is told', async () => {
    await mount('/start-project?service=mobile-apps');
    await pick(fileInput(), [makeFile('brief.pdf', PDF), makeFile('mock.png', PNG)]);
    const calls = await submitForm();
    assert.equal(calls.length, 1, 'no upload request is made');
    assert.equal(calls[0].url, '/api/start-project');
    assert.equal(typeof calls[0].init.body, 'string', 'JSON, not multipart');
    assert.doesNotMatch(String(calls[0].init.body), /brief[.]pdf|mock[.]png|attachment/i);
    const main = doc.querySelector('main')!.textContent!;
    assert.match(main, /Blueprint Received/);
    assert.match(main, /2 files you selected were not uploaded or sent/);
  });

  test('budgets below $2,000 remain available alongside attachments', async () => {
    await mount('/start-project');
    const values = Array.from(doc.querySelectorAll('#bp-budget option')).map((o) => o.getAttribute('value'));
    assert.ok(values.includes('Under $1,000') && values.includes('$1,000 – $1,999'));
  });
});

describe('no insecure upload surface exists yet', () => {
  test('there is no upload endpoint, storage SDK or storage secret in the project', () => {
    assert.deepEqual(readdirSync(new URL('../api/', import.meta.url)).sort(), ['start-project.ts']);
    const pkg = readFileSync(new URL('../package.json', import.meta.url), 'utf8');
    assert.doesNotMatch(pkg, /@vercel[/]blob|aws-sdk|multer|busboy|formidable/);
    for (const f of ['../src/components/AttachmentPicker.tsx', '../src/pages/StartProjectPage.tsx', '../src/attachments/rules.ts']) {
      const text = readFileSync(new URL(f, import.meta.url), 'utf8');
      assert.doesNotMatch(text, /BLOB_|TOKEN|SECRET|multipart|FormData|XMLHttpRequest/i, f);
    }
  });
});
