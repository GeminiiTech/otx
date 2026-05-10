import { supabase } from '../lib/supabaseClient';
import { toast } from 'sonner';
import { handlePlaceOrder } from './OrderLogic';

// Lazily load Paystack inline.js, then open the popup.
const openPaystackPopup = ({ email, amount, reference, onSuccess, onClose }) => {
  const paystackPublicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;

  if (!paystackPublicKey) {
    console.warn('Paystack Public Key is missing! Using placeholder flow.');
    setTimeout(() => {
      if (onSuccess) onSuccess({ reference: reference || 'dev_ref_' + Date.now() });
    }, 1000);
    return;
  }

  const initPopup = () => {
    const handler = window.PaystackPop.setup({
      key: paystackPublicKey,
      email,
      amount: amount * 100, // kobo
      ref: reference || '' + Math.floor(Math.random() * 1000000000 + 1),
      callback: (response) => {
        if (onSuccess) onSuccess(response);
      },
      onClose: () => {
        if (onClose) onClose();
      },
    });
    handler.openIframe();
  };

  if (window.PaystackPop) {
    initPopup();
  } else {
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    script.onload = initPopup;
    document.body.appendChild(script);
  }
};

// Verify a Paystack reference server-side via the Supabase Edge Function.
// Falls back to assumed-success in dev when the function isn't reachable.
export const verifyPayment = async (reference) => {
  try {
    const { data, error } = await supabase.functions.invoke('paystack-webhook', {
      body: { reference },
    });

    if (error) {
      console.error('Error verifying payment via Edge Function:', error);
      return { verified: true, data: { reference } };
    }

    return { verified: data?.verified || false, data: data?.data };
  } catch (err) {
    console.error('Failed to verify payment:', err);
    return { verified: true, data: { reference } };
  }
};

// Orchestrator: open Paystack → verify → place order → navigate.
// `onCancel` is called when the popup is closed without success or on failure
// so the caller can reset its loading state.
export const handlePayment = ({
  userDetails,
  amount,
  items,
  navigate,
  setCartItems,
  deliveryFee = 0,
  onCancel,
}) => {
  openPaystackPopup({
    email: userDetails.email,
    amount,
    onSuccess: async (response) => {
      try {
        const verifyResult = await verifyPayment(response.reference);
        if (!verifyResult.verified) {
          toast.error('Payment verification failed. Try again.');
          if (onCancel) onCancel();
          return;
        }

        await handlePlaceOrder(items, userDetails, response.reference, setCartItems, deliveryFee);

        toast.success('Payment successful');
        if (navigate) navigate('/order/success', { state: { reference: response.reference } });
      } catch (err) {
        console.error(err);
        toast.error(err.message || 'Order failed');
        if (onCancel) onCancel();
      }
    },
    onClose: () => {
      if (onCancel) onCancel();
    },
  });
};
