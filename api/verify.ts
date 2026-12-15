import type { IncomingMessage, ServerResponse } from 'node:http';
import { verifyPayment } from '../server/razorpay.js';

export default function handler(request: IncomingMessage, response: ServerResponse) {
  const reply = (status: number, body: unknown) => {
    response.statusCode = status;
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify(body));
  };
  if (request.method !== 'POST') {
    reply(405, { error: 'POST only' });
    return;
  }
  let raw = '';
  request.on('data', (chunk) => {
    raw += chunk;
  });
  request.on('end', () => {
    const { status, body } = verifyPayment(raw, { keySecret: process.env.RZP_KEY_SECRET });
    reply(status, body);
  });
}
