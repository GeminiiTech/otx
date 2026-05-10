import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PaystackButton } from 'react-paystack';
import { useCart } from '../context/cartStore';
import CheckoutForm from '../components/CheckoutForm';
import SectionHeading from '../components/SectionHeading';
import { handlePlaceOrder } from '../backend/OrderLogic';
import { DELIVERY_FEE } from '../lib/constants';

const PAYSTACK_PUBLIC_KEY = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  address: '',
  phone: '',
  coupon: '',
};

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [processing, setProcessing] = useState(false);

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const total = subtotal + DELIVERY_FEE;
  const isFormValid = Boolean(
    formData.firstName && formData.lastName && formData.email && formData.phone && formData.address,
  );

  const userDetails = {
    name: `${formData.firstName} ${formData.lastName}`.trim(),
    firstName: formData.firstName,
    lastName: formData.lastName,
    email: formData.email,
    phone: formData.phone,
    address: formData.address,
  };

  const handleSuccess = async (response) => {
    setProcessing(true);
    const t = toast.loading('Placing order…');

    // Snapshot the cart now — handlePlaceOrder calls clearCart and the context items go to [].
    const orderSnapshot = {
      reference: response.reference,
      items: items.map((i) => ({
        id: i.product.id,
        name: i.product.name,
        image: i.product.images?.[0] ?? null,
        size: i.size,
        quantity: i.quantity,
        price: i.product.price,
      })),
      subtotal,
      deliveryFee: DELIVERY_FEE,
      total,
      customer: { name: userDetails.name, email: userDetails.email },
    };

    try {
      await handlePlaceOrder(items, userDetails, response.reference, clearCart, DELIVERY_FEE);
      toast.success('Payment successful', { id: t });
      navigate('/order/success', { state: { order: orderSnapshot } });
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Order failed', { id: t });
    } finally {
      setProcessing(false);
    }
  };

  const paystackProps = {
    email: formData.email,
    amount: total * 100, // Paystack expects kobo
    publicKey: PAYSTACK_PUBLIC_KEY,
    text: 'Place Order',
    onSuccess: handleSuccess,
    onClose: () => toast.error('Payment cancelled'),
    metadata: {
      custom_fields: [
        { display_name: 'Customer name', variable_name: 'customer_name', value: userDetails.name },
        { display_name: 'Phone', variable_name: 'phone', value: userDetails.phone },
      ],
    },
  };

  const showLiveButton = isFormValid && !processing && PAYSTACK_PUBLIC_KEY;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-12">
        <section>
          <SectionHeading soft="DELIVERY " strong="INFORMATION" align="left" />

          <div className="mt-8 space-y-6">
            <CheckoutForm formData={formData} onChange={setFormData} />

            <div className="pt-2 flex justify-center">
              {showLiveButton ? (
                <PaystackButton {...paystackProps} className="btn-primary min-w-48" />
              ) : (
                <button
                  type="button"
                  disabled
                  className="btn-primary min-w-48 opacity-50 cursor-not-allowed"
                >
                  {processing ? 'Processing…' : 'Place Order'}
                </button>
              )}
            </div>
          </div>
        </section>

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
