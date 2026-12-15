# Razorpay Elements demo: flight booking

A merchant demo page that takes a card payment with Razorpay Elements from the npm package [`@razorpay/razorpay-js`](https://www.npmjs.com/package/@razorpay/razorpay-js) (`@razorpay/razorpay-js/elements`). Vite + React + TypeScript, with two server functions:

- `POST /api/orders` creates a ₹1 order.
- `POST /api/verify` checks the payment signature.

## Run locally

```sh
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:18420
```

Environment variables (see `.env.example`):

| Name | Used by |
|---|---|
| `VITE_RZP_KEY_ID` | The key id: the page configures Razorpay Elements with it, and `api/orders` creates orders with it |
| `RZP_KEY_SECRET` | `api/*` (server only) |

## Deploy to Vercel

Import the repo in Vercel (framework preset: Vite), set the three environment variables above, and deploy. `api/orders.ts` and `api/verify.ts` run as Vercel Node functions.
