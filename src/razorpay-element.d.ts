import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type { RazorpayElement } from '@razorpay/razorpay-js/elements';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'razorpay-element': DetailedHTMLProps<
        HTMLAttributes<RazorpayElement>,
        RazorpayElement
      > & { type?: string };
    }
  }
}
