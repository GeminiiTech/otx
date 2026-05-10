import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';

export default function OrderSuccess() {
  const location = useLocation();
  const reference = location.state?.reference || 'Unknown Reference';

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
      <div className="max-w-md w-full text-center animate-fade-up">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-brand-accent-soft">
          <CheckCircle2 className="h-10 w-10 text-brand-accent" />
        </div>
        <h2 className="mt-8 text-3xl font-extrabold tracking-tight">Thank you for your order!</h2>
        <p className="mt-3 text-sm text-gray-500">
          Your payment was successful and your order has been placed.
        </p>

        <div className="mt-8 border border-gray-100 px-6 py-5 text-left">
          <p className="text-xs uppercase tracking-wider text-gray-500">Order Reference</p>
          <p className="mt-2 text-base font-semibold break-all">{reference}</p>
        </div>

        <p className="mt-6 text-sm text-gray-500">
          A receipt has been sent to your email. We&apos;ll notify you when your order ships.
        </p>

        <div className="mt-10 flex items-center justify-center gap-3">
          <Link to="/shop" className="btn-primary">Continue Shopping</Link>
          <Link to="/" className="btn-ghost">Back Home</Link>
        </div>
      </div>
    </div>
  );
}
