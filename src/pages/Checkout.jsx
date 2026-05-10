import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useCart } from '../context/cartStore';
import CheckoutForm from '../components/CheckoutForm';
import SectionHeading from '../components/SectionHeading';
import { handlePayment } from '../backend/PaymentLogic';
import { DELIVERY_FEE } from '../lib/constants';

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const total = subtotal + DELIVERY_FEE;

  const handleCheckoutSubmit = (formData) => {
    setLoading(true);
    setError(null);

    handlePayment({
      userDetails: {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
      },
      amount: total,
      items,
      navigate,
      setCartItems: clearCart,
      deliveryFee: DELIVERY_FEE,
      onCancel: () => setLoading(false),
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-12">
        {/* Delivery information */}
        <section>
          <SectionHeading soft="DELIVERY " strong="INFORMATION" align="left" />

          {error && (
            <div className="mt-6 border border-brand-accent bg-brand-accent-soft text-brand-accent text-sm px-4 py-3">
              {error}
            </div>
          )}

          <div className="mt-8">
            <CheckoutForm onSubmit={handleCheckoutSubmit} loading={loading} />
          </div>
        </section>

        {/* Cart total */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <SectionHeading soft="CART " strong="TOTAL" align="left" />

          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between border-b border-gray-100 pb-3">
              <dt className="text-gray-600">SubTotal</dt>
              <dd className="font-medium">₦ {subtotal.toLocaleString()}.00</dd>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-3">
              <dt className="text-gray-600">Delivery Fee</dt>
              <dd className="font-medium">₦ {DELIVERY_FEE.toLocaleString()}.00</dd>
            </div>
            <div className="flex justify-between pt-2">
              <dt className="font-bold">Total</dt>
              <dd className="font-bold">
                ₦ <span className="text-brand-accent">{total.toLocaleString()}</span>
              </dd>
            </div>
          </dl>

          <div className="mt-8 border-t border-gray-100 pt-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">In your order</h3>
            <ul className="mt-3 space-y-3 text-sm">
              {items.map((item) => (
                <li key={`${item.product.id}-${item.size}`} className="flex justify-between gap-4">
                  <span className="truncate">
                    {item.product.name} <span className="text-gray-400">× {item.quantity}</span>
                  </span>
                  <span className="font-medium whitespace-nowrap">
                    ₦{(item.product.price * item.quantity).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
