import { supabase } from '../lib/supabaseClient';
import emailjs from '@emailjs/browser';
import { toast } from 'sonner';

// Process OTX cart `items` (array of {product, size, quantity}) into a structured order.
export const processOrderDetails = (items, userDetails, trns_id, deliveryFee = 0) => {
  const orderItems = items.map((item) => ({
    productId: item.product.id,
    name: item.product.name,
    size: item.size,
    quantity: item.quantity,
    price: item.product.price,
    image: item.product.images?.[0] ?? null,
  }));

  const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalAmount = subtotal + Number(deliveryFee || 0);

  return {
    customer: {
      firstName: userDetails.firstName ?? '',
      lastName: userDetails.lastName ?? '',
      name: userDetails.name ?? `${userDetails.firstName ?? ''} ${userDetails.lastName ?? ''}`.trim(),
      email: userDetails.email,
      phone: userDetails.phone,
      address: userDetails.address,
    },
    items: orderItems,
    subtotal,
    deliveryFee: Number(deliveryFee || 0),
    totalAmount,
    // Default 'paid' (= "Payment Successful") since the Paystack callback gates this code.
    // Admin moves it to 'delivered' once the order is fulfilled.
    status: 'paid',
    trns_id,
    timestamp: new Date().toISOString(),
  };
};

// Sends the receipt email via EmailJS. Falls back to a console log if env vars
// aren't set, so dev still works without EmailJS configured.
export const sendOrderEmail = async (orderDetails) => {
  const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
    console.log('[EmailJS not configured] Would send receipt to', orderDetails.customer.email, orderDetails);
    return;
  }

  const templateParams = {
    customer_name: orderDetails.customer.name,
    customer_email: orderDetails.customer.email,
    customer_phone: orderDetails.customer.phone,
    customer_address: orderDetails.customer.address,
    trns_id: orderDetails.trns_id,
    order_summary: orderDetails.items
      .map(
        (item) =>
          `<tr>
            <td style="padding: 8px; border: 1px solid #ddd;">${item.name}</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${item.size}</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${item.quantity}</td>
            <td style="padding: 8px; border: 1px solid #ddd;">₦${item.price.toLocaleString()}</td>
            <td style="padding: 8px; border: 1px solid #ddd;">₦${(item.price * item.quantity).toLocaleString()}</td>
          </tr>`
      )
      .join(''),
    subtotal: `₦${orderDetails.subtotal.toLocaleString()}`,
    delivery_fee: `₦${orderDetails.deliveryFee.toLocaleString()}`,
    total_amount: `₦${orderDetails.totalAmount.toLocaleString()}`,
  };

  try {
    await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
    toast.success('Order confirmation email sent!');
  } catch (error) {
    console.error('Failed to send email:', error);
  }
};

// Saves an order to Supabase. Maps our processed shape to the existing schema
// (reference, customer_name, email, phone, address, items, total, status).
export const saveOrderToSupabase = async (orderDetails) => {
  try {
    const payload = {
      reference: orderDetails.trns_id,
      customer_name: orderDetails.customer.name,
      email: orderDetails.customer.email,
      phone: orderDetails.customer.phone,
      address: orderDetails.customer.address,
      items: orderDetails.items,
      total: orderDetails.totalAmount,
      status: orderDetails.status,
    };

    const { data, error } = await supabase
      .from('orders')
      .insert([payload])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error saving order:', error);
    throw error;
  }
};

// Full order placement: process → save → email → clear cart.
export const placeOrder = async (items, userDetails, trns_id, setCartItems, deliveryFee = 0) => {
  try {
    const orderDetails = processOrderDetails(items, userDetails, trns_id, deliveryFee);

    await saveOrderToSupabase(orderDetails);
    await sendOrderEmail(orderDetails);

    if (typeof setCartItems === 'function') {
      setCartItems();
    }

    return orderDetails.trns_id;
  } catch (error) {
    console.error('Failed to place order:', error);
    throw error;
  }
};

export const handlePlaceOrder = async (items, userDetails, trns_id, setCartItems, deliveryFee = 0) => {
  return placeOrder(items, userDetails, trns_id, setCartItems, deliveryFee);
};
