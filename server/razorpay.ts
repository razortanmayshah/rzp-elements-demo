import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * The merchant's server: `POST /api/orders` creates a ₹1 order with the
 * Orders API and returns `{ id }`; `POST /api/verify { razorpay_order_id,
 * razorpay_payment_id, razorpay_signature }` checks the payment's signature
 * and returns `{ verified }`. The key secret comes from the environment and
 * never reaches the page.
 */

export const ORDERS_API = 'https://api.razorpay.com/v1/orders';

type OrderInput = { amount: number; currency: string };

export type Credentials = { keyId?: string; keySecret?: string };

export type OrderReply = { status: number; body: unknown };

type Fetch = (url: string, init: RequestInit) => Promise<Response>;

/** The Orders API request, with Basic auth from the key id and secret. */
export function orderRequest(
  keyId: string,
  keySecret: string,
  input: OrderInput
): RequestInit {
  return {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  };
}

/** Answers one `POST /api/orders`. Never rejects. */
export function createOrder(
  { keyId, keySecret }: Credentials,
  send: Fetch = fetch
): Promise<OrderReply> {
  if (!keyId || !keySecret) {
    return Promise.resolve({
      status: 500,
      body: { error: 'RZP_KEY_ID and RZP_KEY_SECRET are not set' },
    });
  }
  // The amount is the server's, never the browser's: every demo order is ₹1.
  const input: OrderInput = { amount: 100, currency: 'INR' };
  return send(ORDERS_API, orderRequest(keyId, keySecret, input))
    .then((response) =>
      response
        .json()
        .then((order: { id?: unknown; error?: unknown }) =>
          response.ok && typeof order.id === 'string'
            ? { status: 200, body: { id: order.id } }
            : { status: 502, body: { error: order.error ?? response.status } }
        )
    )
    .catch((error: unknown) => ({
      status: 502,
      body: { error: String(error) },
    }));
}

/** HMAC-SHA256 of `order_id|payment_id` with the key secret, hex: what Razorpay signs a payment with. */
export function paymentSignature(
  orderId: string,
  paymentId: string,
  keySecret: string
): string {
  return createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

/** Answers one `POST /api/verify`. */
export function verifyPayment(
  raw: string,
  { keySecret }: Credentials
): OrderReply {
  if (!keySecret) {
    return {
      status: 500,
      body: { error: 'RZP_KEY_SECRET is not set' },
    };
  }
  let value: unknown;
  try {
    value = JSON.parse(raw || '{}');
  } catch {
    return { status: 400, body: { error: 'the body is not JSON' } };
  }
  const input = (value ?? {}) as Record<string, unknown>;
  const orderId = input.razorpay_order_id;
  const paymentId = input.razorpay_payment_id;
  const signature = input.razorpay_signature;
  if (
    typeof orderId !== 'string' ||
    typeof paymentId !== 'string' ||
    typeof signature !== 'string' ||
    !orderId ||
    !paymentId
  ) {
    return {
      status: 400,
      body: {
        error:
          'razorpay_order_id, razorpay_payment_id and razorpay_signature are required',
      },
    };
  }
  const expected = Buffer.from(paymentSignature(orderId, paymentId, keySecret));
  const given = Buffer.from(signature);
  const verified =
    expected.length === given.length && timingSafeEqual(expected, given);
  return { status: 200, body: { verified } };
}
