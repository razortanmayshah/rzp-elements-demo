import { useEffect, useRef } from 'react';
import type { RazorpayElement } from '@razorpay/razorpay-js/elements';
import {
  useRazorpayElements,
  type Cart,
  type CardLook,
  type PayStatus,
} from './useRazorpayElements';

const ORANGE = '#F47920';
const FIELD_GREY = '#F4F4F4';
const TEXT_DARK = '#1F1F1F';
const ERROR_RED = '#C53030';

/**
 * The card form's look: Razorpay's Standard template, with only what this
 * merchant changes on top (their colours, corners, and a label floating
 * inside the field). Everything not set here stays Standard.
 */
const CARD_LOOK: CardLook = {
  theme: {
    template: 'Standard',
    color: { background: FIELD_GREY, fill: ORANGE },
    border: { color: FIELD_GREY, radius: 8 },
    font: { color: TEXT_DARK },
    parts: {
      message: { font: { color: ERROR_RED } },
      control: { border: { color: ORANGE } },
    },
    states: {
      focus: { border: { color: ORANGE } },
      error: { border: { color: ERROR_RED } },
    },
  },
  components: {
    textField: { layout: { placement: { label: 'floating' } } },
  },
  payment: {
    card: {
      fields: {
        number: { props: { placeholder: '' } },
        expiry: { props: { placeholder: '' } },
        cvv: { props: { placeholder: '' } },
        name: { props: { placeholder: '' } },
        save_card: { props: { label: 'Save this card as per RBI guidelines' } },
      },
    },
  },
};

type Props = {
  inline: boolean;
  open: boolean;
  cart: Cart;
  onClose: () => void;
  onResult: (result: PayStatus) => void;
};

export function CardModal({ inline, open, cart, onClose, onResult }: Props) {
  const tag = useRef<RazorpayElement>(null);
  const { status, complete, paying, pay } = useRazorpayElements(
    tag,
    cart,
    CARD_LOOK
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (open && !inline && event.key === 'Escape' && !paying) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, inline, onClose, paying]);

  const onPay = () => {
    pay()
      .then(onResult)
      .catch(() => onResult({ paid: false, message: 'Payment failed' }));
  };

  return (
    <div
      className="overlay"
      data-open={open}
      data-inline={inline}
      aria-hidden={!inline && !open}
    >
      <div
        className="modal"
        role={inline ? 'region' : 'dialog'}
        aria-modal={inline ? undefined : true}
        aria-labelledby="card-modal-title"
      >
        <header className="modal-header">
          <h2 id="card-modal-title">
            {inline ? 'Pay with card' : 'Enter your card details'}
          </h2>
          {!inline && (
            <button
              type="button"
              className="close"
              aria-label="Close"
              onClick={onClose}
              disabled={paying}
            >
              ×
            </button>
          )}
        </header>
        {!inline && (
          <p className="notice">
            Please ensure your card is enabled for online transaction.{' '}
            <a href="#know-more" onClick={(event) => event.preventDefault()}>
              Know more
            </a>
          </p>
        )}
        {status === 'unavailable' ? (
          <p className="unavailable" role="alert">
            Card payments are unavailable right now. Please try another method.
          </p>
        ) : (
          <>
            <razorpay-element type="payment" ref={tag} />
            <button
              type="button"
              className="pay"
              disabled={!complete || paying || status !== 'ready'}
              onClick={onPay}
            >
              {paying ? 'Processing…' : 'Add card & Pay'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
