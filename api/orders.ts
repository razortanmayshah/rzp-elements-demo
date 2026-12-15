import type { IncomingMessage, ServerResponse } from 'node:http';
import { createOrder } from '../server/razorpay.js';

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
  createOrder({ keyId: process.env.VITE_RZP_KEY_ID, keySecret: process.env.RZP_KEY_SECRET })
    .then(({ status, body }) => reply(status, body))
    .catch(() => reply(500, { error: 'failed' }));
}
