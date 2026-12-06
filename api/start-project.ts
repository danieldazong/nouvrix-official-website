import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  processStartProjectSubmission,
  type StartProjectPayload,
} from '../server/projectEmailService.ts';

interface VercelIncomingMessage extends IncomingMessage {
  body?: unknown;
}

function readRawBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    const maxBytes = 32 * 1024;

    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export default async function handler(
  req: VercelIncomingMessage,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  let parsedBody: StartProjectPayload = {};
  if (req.body && typeof req.body === 'object') {
    parsedBody = req.body as StartProjectPayload;
  } else if (typeof req.body === 'string') {
    try {
      parsedBody = JSON.parse(req.body) as StartProjectPayload;
    } catch {
      sendJson(res, 400, { ok: false, error: 'Invalid JSON request body.' });
      return;
    }
  } else {
    try {
      const raw = await readRawBody(req);
      parsedBody = raw ? (JSON.parse(raw) as StartProjectPayload) : {};
    } catch (err) {
      if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
        sendJson(res, 413, { ok: false, error: 'Request payload is too large.' });
        return;
      }
      sendJson(res, 400, { ok: false, error: 'Invalid JSON request body.' });
      return;
    }
  }

  const forwarded = req.headers['x-forwarded-for'];
  const forwardedIp = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
    ? forwarded.split(',')[0]
    : '';
  const clientIp = (forwardedIp || req.socket?.remoteAddress || 'unknown').trim();

  const result = await processStartProjectSubmission(parsedBody, clientIp);
  sendJson(res, result.status, result.body);
}
