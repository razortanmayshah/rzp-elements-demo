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

/** The card form's look: grey filled fields with a label floating inside. */
const CARD_LOOK: CardLook = {
  theme: {
    font: { size: 16, weight: 400, color: TEXT_DARK, line_height: 24 },
    color: { background: FIELD_GREY, fill: ORANGE },
    border: { color: FIELD_GREY, width: 1, radius: 8 },
    size: { height: 56, float_height: 56 },
    spacing: { padding: { x: 16, y: 8 } },
    parts: {
      label: { font: { size: 12, color: '#4A4A4A' } },
      placeholder: { font: { color: '#8A8A8A' } },
      message: {
        font: { size: 14, color: ERROR_RED },
        spacing: { gap: 6 },
        icon: { size: 14 },
      },
      icon: { color: '#8A8A8A', size: 20 },
      control: {
        size: 20,
        color: { background: '#FFFFFF', fill: ORANGE },
        border: { color: ORANGE, width: 1.5, radius: 4 },
      },
    },
    states: {
      focus: { border: { color: ORANGE } },
      error: { border: { color: ERROR_RED } },
      checked: { color: { fill: ORANGE } },
    },
  },
  components: {
    textField: {
      layout: {
        variant: 'boxed',
        placement: { label: 'floating', icon: 'right', message: 'below' },
        message_icon: true,
      },
    },
    checkbox: {
      theme: { parts: { label: { font: { size: 16, color: TEXT_DARK } } } },
    },
    form: { layout: { gap: { row: 16, column: 16 } } },
  },
  payment: {
    card: {
      fields: {
        number: {
          props: {
            label: 'Card Number',
            placeholder: '',
            icon: 'network',
          },
        },
        expiry: { props: { label: 'Expiry Date (MM/YY)', placeholder: '' } },
        cvv: { props: { label: 'CVV', placeholder: '', icon: 'info' } },
        name: { props: { label: 'Name on Card', placeholder: '' } },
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
