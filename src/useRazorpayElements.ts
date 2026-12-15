/*
 * The merchant's hook for Razorpay Elements: load the script, create the
 * order on the merchant's server, configure the form, and pay.
 */
import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  loadRazorpayElements,
  type RazorpayElement,
  type RazorpayElementsInstance,
  type RazorpayElementsOptions,
  type RazorpayElementsPayment,
} from '@razorpay/razorpay-js/elements';

const KEY_ID = import.meta.env.VITE_RZP_KEY_ID as string;

export type CardLook = Pick<
  RazorpayElementsOptions,
  'theme' | 'components' | 'payment'
>;

export type Cart = { amount: number; currency: string };

export type FormStatus = 'loading' | 'ready' | 'unavailable';

export type PayStatus =
  | { paid: true; paymentId: string; verified: boolean }
  | { paid: false; message: string };

/** The merchant's server creates the order. */
function createOrder(cart: Cart): Promise<string> {
  return fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cart),
  })
    .then((response) => response.json())
    .then((order: { id?: string }) =>
      order.id ? order.id : Promise.reject(new Error('no order'))
    );
}

/** The merchant's server checks the payment's signature. */
function verifyPayment(payment: RazorpayElementsPayment): Promise<boolean> {
  return fetch('/api/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payment),
  })
    .then((response) => response.json())
    .then((reply: { verified?: boolean }) => reply.verified === true);
}

export function useRazorpayElements(
  tag: RefObject<RazorpayElement | null>,
  cart: Cart,
  look: CardLook
) {
  const elements = useRef<RazorpayElementsInstance | null>(null);
  const [status, setStatus] = useState<FormStatus>('loading');
  const [complete, setComplete] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    const element = tag.current;
    if (!element) {
      return undefined;
    }
    let active = true;
    const onReady = () => setStatus('ready');
    const onChange = (event: CustomEvent<{ complete: boolean }>) =>
      setComplete(event.detail.complete);
    const onLoadError = () => setStatus('unavailable');
    element.addEventListener('ready', onReady);
    element.addEventListener('change', onChange);
    element.addEventListener('loaderror', onLoadError);

    loadRazorpayElements()
      .then((instance) =>
        createOrder(cart).then((orderId) => {
          if (!active) {
            return;
          }
          instance.configure({
            ...look,
            key: KEY_ID,
            order_id: orderId,
            prefill: { contact: '9999999999', email: 'buyer@example.com' },
          });
          elements.current = instance;
        })
      )
      .catch(() => {
        // The script did not arrive, or the order was not created.
        if (active) {
          setStatus('unavailable');
        }
      });

    return () => {
      active = false;
      element.removeEventListener('ready', onReady);
      element.removeEventListener('change', onChange);
      element.removeEventListener('loaderror', onLoadError);
    };
  }, [tag, cart, look]);

  /** Call it first in the click handler: pay() runs before anything is awaited. */
  const pay = (): Promise<PayStatus> => {
    const instance = elements.current;
    if (!instance) {
      return Promise.resolve({
        paid: false,
        message: 'The payment form is not ready yet.',
      });
    }
    // First, before anything is awaited: the bank's window needs the click.
    const result = instance.pay();
    setPaying(true);
    return result
      .then((outcome): Promise<PayStatus> =>
        outcome.error
          ? Promise.resolve({
              paid: false,
              message: outcome.error.description,
            })
          : verifyPayment(outcome.payment).then((verified) => ({
              paid: true,
              paymentId: outcome.payment.razorpay_payment_id,
              verified,
            }))
      )
      .catch((): PayStatus => ({
        paid: false,
        message: 'The payment could not be completed.',
      }))
      .finally(() => setPaying(false));
  };

  return { status, complete, paying, pay };
}
