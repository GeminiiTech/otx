import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Copy, Check } from 'lucide-react';

export default function OrderSuccess() {
  const location = useLocation();
  const order = location.state?.order;
  const [copied, setCopied] = useState(false);

  // Fallback if the user refreshes — navigation state is gone.
  if (!order) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-md w-full text-center animate-fade-up">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-brand-accent-soft">
            <CheckCircle2 className="h-10 w-10 text-brand-accent" />
          </div>
          <h2 className="mt-8 text-3xl font-extrabold tracking-tight">Order placed</h2>
          <p className="mt-3 text-sm text-gray-500">
            Thanks! A receipt has been sent to your email.
          </p>
          <div className="mt-10 flex items-center justify-center gap-3">
            <Link to="/shop" className="btn-primary">Continue Shopping</Link>
            <Link to="/" className="btn-ghost">Back Home</Link>
          </div>
        </div>
      </div>
    );
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(order.reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore — clipboard may be blocked in some browsers
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 animate-fade-up">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-brand-accent-soft">
          <CheckCircle2 className="h-10 w-10 text-brand-accent" />
        </div>
        <h1 className="mt-8 text-3xl font-extrabold tracking-tight">Thank you for your order!</h1>
        <p className="mt-3 text-sm text-gray-500">
          Your payment was successful and your order has been placed.
        </p>
      </div>

      <div className="mt-10 bg-white border border-gray-100 rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Order ID</p>
          <p className="mt-1.5 text-base font-semibold font-mono break-all">{order.reference}</p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider border border-gray-200 hover:border-brand-ink rounded-lg transition-colors flex-shrink-0"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" /> Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" /> Copy
            </>
          )}
        </button>
      </div>

      <div className="mt-6 bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-gray-100">
          <h2 className="text-xs uppercase tracking-wider font-bold text-gray-500">
            Items in your order
          </h2>
        </div>
        <ul className="divide-y divide-gray-100">
          {order.items.map((it, idx) => (
            <li key={`${it.id}-${it.size}-${idx}`} className="flex items-center gap-4 p-4 sm:p-5">
              <div className="w-16 h-16 bg-gray-50 rounded-lg flex-shrink-0 overflow-hidden">
                {it.image ? (
                  <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
                ) : null}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{it.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Size {it.size} · Qty {it.quantity}
                </p>
              </div>
              <p className="text-sm font-medium whitespace-nowrap">
                ₦{(it.price * it.quantity).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>

        <dl className="px-5 sm:px-6 py-5 border-t border-gray-100 space-y-2 text-sm bg-gray-50/50">
          <div className="flex justify-between">
            <dt className="text-gray-600">Subtotal</dt>
            <dd className="font-medium">₦{order.subtotal.toLocaleString()}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-600">Delivery</dt>
            <dd className="font-medium">₦{order.deliveryFee.toLocaleString()}</dd>
          </div>
          <div className="flex justify-between pt-2 mt-2 border-t border-gray-200">
            <dt className="font-bold">Total</dt>
            <dd className="font-bold text-brand-accent">₦{order.total.toLocaleString()}</dd>
          </div>
        </dl>
      </div>

      <p className="mt-6 text-center text-sm text-gray-500">
        A receipt has been sent to{' '}
        <span className="font-medium text-gray-700">{order.customer.email}</span>. We&apos;ll
        notify you when your order ships.
      </p>

      <div className="mt-10 flex items-center justify-center gap-3">
        <Link to="/shop" className="btn-primary">Continue Shopping</Link>
        <Link to="/" className="btn-ghost">Back Home</Link>
      </div>
    </div>
  );
}
