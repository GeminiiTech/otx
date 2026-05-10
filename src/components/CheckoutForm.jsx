import { useState } from 'react';

export default function CheckoutForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    phone: '',
    coupon: '',
  });
  const [showCoupon, setShowCoupon] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      name: `${formData.firstName} ${formData.lastName}`.trim(),
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      city: '',
      state: '',
      coupon: formData.coupon,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          type="text"
          name="firstName"
          required
          placeholder="First name"
          value={formData.firstName}
          onChange={handleChange}
          className="input-line"
        />
        <input
          type="text"
          name="lastName"
          required
          placeholder="Last name"
          value={formData.lastName}
          onChange={handleChange}
          className="input-line"
        />
      </div>

      <input
        type="email"
        name="email"
        required
        placeholder="Email address"
        value={formData.email}
        onChange={handleChange}
        className="input-line"
      />

      <input
        type="text"
        name="address"
        required
        placeholder="Address"
        value={formData.address}
        onChange={handleChange}
        className="input-line"
      />

      <input
        type="tel"
        name="phone"
        required
        placeholder="Phone number"
        value={formData.phone}
        onChange={handleChange}
        className="input-line"
      />

      <button
        type="button"
        onClick={() => setShowCoupon((s) => !s)}
        className="text-sm font-medium text-brand-ink hover:text-brand-accent transition-colors"
      >
        Have a coupon code?
      </button>

      {showCoupon && (
        <input
          type="text"
          name="coupon"
          placeholder="Coupon code"
          value={formData.coupon}
          onChange={handleChange}
          className="input-line animate-fade-up"
        />
      )}

      <div className="pt-4 flex justify-center">
        <button type="submit" disabled={loading} className="btn-primary min-w-48">
          {loading ? 'Processing…' : 'Place Order'}
        </button>
      </div>
    </form>
  );
}
