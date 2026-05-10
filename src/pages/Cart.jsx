import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useCart } from '../context/cartStore';
import SectionHeading from '../components/SectionHeading';
import { DELIVERY_FEE } from '../lib/constants';

export default function Cart() {
  const { items, updateQuantity, removeItem, subtotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <SectionHeading soft="YOUR " strong="CART" />
        <p className="mt-6 text-gray-500">Your cart is currently empty.</p>
        <div className="mt-8">
          <Link to="/shop" className="btn-primary">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  const total = subtotal + DELIVERY_FEE;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <SectionHeading soft="YOUR " strong="CART" align="left" />

      {/* Items */}
      <div className="mt-10 border-t border-gray-200 divide-y divide-gray-100">
        {items.map((item) => (
          <div
            key={`${item.product.id}-${item.size}`}
            className="flex flex-col sm:flex-row sm:items-center gap-4 py-6"
          >
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <img
                src={item.product.images?.[0] || 'https://via.placeholder.com/120'}
                alt={item.product.name}
                className="w-20 h-20 sm:w-24 sm:h-24 object-cover bg-gray-50 shrink-0"
              />
              <div className="min-w-0">
                <Link
                  to={`/shop/${item.product.slug}`}
                  className="text-sm sm:text-base font-semibold text-brand-ink hover:underline truncate block"
                >
                  {item.product.name}
                </Link>
                <div className="mt-2 flex items-center gap-3">
                  <span className="text-sm font-bold">₦{item.product.price.toLocaleString()}</span>
                  <span className="inline-flex items-center justify-center min-w-7 px-2 py-0.5 text-xs font-semibold border border-gray-300 bg-white">
                    {item.size}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-6">
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  if (!Number.isNaN(v) && v >= 1) {
                    updateQuantity(item.product.id, item.size, v);
                  }
                }}
                className="w-16 text-center px-2 py-2 border border-gray-200 focus:outline-none focus:border-brand-ink"
              />
              <button
                type="button"
                onClick={() => removeItem(item.product.id, item.size)}
                aria-label="Remove item"
                className="text-brand-accent hover:scale-110 transition-transform"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Cart total */}
      <div className="mt-12 grid lg:grid-cols-2 gap-10">
        <div />
        <div>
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

          <div className="mt-8 flex justify-end">
            <Link to="/checkout" className="btn-primary">PROCEED TO CHECKOUT</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
