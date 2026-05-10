import { X, Plus, Minus } from 'lucide-react';
import { useCart } from '../context/cartStore';
import { Link } from 'react-router-dom';
import { DELIVERY_FEE } from '../lib/constants';

export default function CartDrawer({ isOpen, onClose }) {
  const { items, removeItem, updateQuantity, subtotal } = useCart();

  if (!isOpen) return null;

  const total = subtotal + (items.length > 0 ? DELIVERY_FEE : 0);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/50 transition-opacity" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md animate-fade-up">
          <div className="h-full flex flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h2 className="text-lg font-extrabold tracking-tight uppercase">Your Cart</h2>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-gray-500 hover:text-brand-ink"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <p className="text-center text-sm text-gray-500 my-12">Your cart is empty.</p>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {items.map((item) => (
                    <li key={`${item.product.id}-${item.size}`} className="py-4 flex gap-4">
                      <div className="w-20 h-20 bg-gray-50 overflow-hidden shrink-0">
                        <img
                          src={item.product.images?.[0] || 'https://via.placeholder.com/120'}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 flex flex-col">
                        <div className="flex justify-between gap-2">
                          <Link
                            to={`/shop/${item.product.slug}`}
                            onClick={onClose}
                            className="text-sm font-semibold text-brand-ink truncate"
                          >
                            {item.product.name}
                          </Link>
                          <p className="text-sm font-bold whitespace-nowrap">
                            ₦{(item.product.price * item.quantity).toLocaleString()}
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">Size: {item.size}</p>

                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="inline-flex items-center border border-gray-200">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.product.id, item.size, item.quantity - 1)}
                              className="px-2 py-1 text-gray-600 hover:text-brand-ink"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-3 text-sm font-semibold">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.product.id, item.size, item.quantity + 1)}
                              className="px-2 py-1 text-gray-600 hover:text-brand-ink"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.product.id, item.size)}
                            className="text-xs uppercase tracking-wider text-brand-accent hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-gray-100 px-6 py-5 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">SubTotal</span>
                  <span>₦{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Delivery</span>
                  <span>₦{DELIVERY_FEE.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-base font-bold border-t border-gray-100 pt-3">
                  <span>Total</span>
                  <span className="text-brand-accent">₦{total.toLocaleString()}</span>
                </div>

                <Link
                  to="/checkout"
                  onClick={onClose}
                  className="btn-primary w-full mt-3"
                >
                  Checkout
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  className="block w-full text-center text-xs text-gray-500 hover:text-brand-ink mt-2"
                >
                  Continue Shopping →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
