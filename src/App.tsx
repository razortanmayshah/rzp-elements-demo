/*
 * A merchant's booking page in React: the trip, the payment methods and the
 * fare. "Credit / Debit card" opens CardModal, which pays with Razorpay Elements.
 * CardModal mounts with the page, hidden, so the form is drawn before it opens.
 * Below 600px the card form shows inline instead; CardModal keeps its place in
 * the tree so the one <razorpay-element> is never remounted.
 */
import { useEffect, useState } from 'react';
import { CardModal } from './CardModal';
import { IntegrationCode } from './IntegrationCode';
import type {
  Cart,
  PayStatus,
} from './useRazorpayElements';

const FARE = [
  { label: 'Base fare (1 adult)', amount: 1 },
  { label: 'Taxes & fees', amount: 0 },
  { label: 'Convenience fee', amount: 0 },
];
const TOTAL = FARE.reduce((sum, line) => sum + line.amount, 0);
const CART: Cart = { amount: TOTAL * 100, currency: 'INR' };

const METHODS = [
  { id: 'upi', label: 'UPI', hint: 'Pay with any UPI app' },
  {
    id: 'card',
    label: 'Credit / Debit card',
    hint: 'Visa, Mastercard, RuPay and more',
  },
  { id: 'netbanking', label: 'Netbanking', hint: 'All major banks' },
  { id: 'wallets', label: 'Wallets', hint: 'Popular wallets' },
];

const rupees = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

const TRIP = {
  from: { code: 'BOM', city: 'Mumbai', time: '06:10' },
  to: { code: 'DEL', city: 'Delhi', time: '08:25' },
  duration: '2h 15m · Non-stop',
  details: 'Wed, 12 Dec • QP 1131 • 1 Adult · Saver',
};

const MOBILE_QUERY = '(max-width: 599px)';

function useMobile() {
  const [mobile, setMobile] = useState(
    () => window.matchMedia(MOBILE_QUERY).matches
  );
  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY);
    const onChange = () => setMobile(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return mobile;
}

function MobileTrip() {
  return (
    <section className="m-card m-trip">
      <div className="m-route">
        <div>
          <strong>{TRIP.from.code}</strong>
          <span>
            {TRIP.from.time} · {TRIP.from.city}
          </span>
        </div>
        <div className="m-flight">
          <span className="m-path" aria-hidden="true">
            <span className="m-plane">{'\u2708\uFE0E'}</span>
          </span>
          <span className="m-duration">{TRIP.duration}</span>
        </div>
        <div className="m-to">
          <strong>{TRIP.to.code}</strong>
          <span>
            {TRIP.to.time} · {TRIP.to.city}
          </span>
        </div>
      </div>
      <p className="m-details">{TRIP.details}</p>
      <div className="m-total">
        <span>
          Total fare <strong>{rupees(TOTAL)}</strong>
        </span>
        <a href="#fare-details" onClick={(event) => event.preventDefault()}>
          Fare details
        </a>
      </div>
    </section>
  );
}

function Result({ result, onBack }: { result: PayStatus; onBack: () => void }) {
  const ok = result.paid && result.verified;
  return (
    <main className="result">
      <div className={`result-card ${ok ? 'ok' : 'failed'}`} role="status">
        <h1>{ok ? 'Booking confirmed' : 'Payment failed'}</h1>
        {result.paid ? (
          <p>
            Payment {result.paymentId}{' '}
            {result.verified
              ? 'was verified by the server.'
              : 'went through, but its signature did not verify.'}
          </p>
        ) : (
          <p>{result.message}</p>
        )}
        <button type="button" className="secondary" onClick={onBack}>
          Back to booking
        </button>
      </div>
    </main>
  );
}

export function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [result, setResult] = useState<PayStatus | null>(null);
  const mobile = useMobile();

  const closeModal = () => setModalOpen(false);

  if (result) {
    return <Result result={result} onBack={() => setResult(null)} />;
  }

  return (
    <>
      {mobile ? (
        <header className="m-topbar">
          <button type="button" className="m-back" aria-label="Back">
            ‹
          </button>
          <h1>Review &amp; pay</h1>
        </header>
      ) : (
        <header className="topbar">Flight booking</header>
      )}
      {mobile ? (
        <main className="m-page">
          <MobileTrip />
        </main>
      ) : (
        <main className="booking">
          <section className="column">
            <div className="panel">
              <h2>Trip summary</h2>
              <div className="trip">
                <div>
                  <strong>{TRIP.from.code}</strong>
                  <span>{TRIP.from.city}</span>
                  <span>{TRIP.from.time}</span>
                </div>
                <div className="trip-line">{TRIP.duration}</div>
                <div>
                  <strong>{TRIP.to.code}</strong>
                  <span>{TRIP.to.city}</span>
                  <span>{TRIP.to.time}</span>
                </div>
              </div>
              <p className="muted">{TRIP.details}</p>
            </div>
            <div className="panel">
              <h2>Payment methods</h2>
              <ul className="methods">
                {METHODS.map((method) => {
                  const enabled = method.id === 'card';
                  return (
                    <li key={method.id}>
                      <button
                        type="button"
                        className="method"
                        disabled={!enabled}
                        onClick={() => setModalOpen(true)}
                      >
                        <span>
                          <strong>{method.label}</strong>
                          <span className="muted">
                            {enabled
                              ? method.hint
                              : 'Not available in this demo'}
                          </span>
                        </span>
                        <span aria-hidden="true">›</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <IntegrationCode />
          </section>
          <aside className="panel fare">
            <h2>Fare summary</h2>
            <dl>
              {FARE.map((line) => (
                <div key={line.label}>
                  <dt>{line.label}</dt>
                  <dd>{rupees(line.amount)}</dd>
                </div>
              ))}
              <div className="total">
                <dt>Total amount</dt>
                <dd>{rupees(TOTAL)}</dd>
              </div>
            </dl>
          </aside>
        </main>
      )}
      <CardModal
        inline={mobile}
        open={modalOpen}
        cart={CART}
        onClose={closeModal}
        onResult={(payStatus) => {
          setModalOpen(false);
          setResult(payStatus);
        }}
      />
    </>
  );
}
