import { useState } from 'react';

export default function CheckoutForm({ formData, onChange }) {
  const [showCoupon, setShowCoupon] = useState(false);

  const set = (key) => (e) => onChange({ ...formData, [key]: e.target.value });

  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          type="text"
          name="firstName"
          required
          placeholder="First name"
          value={formData.firstName}
          onChange={set('firstName')}
          className="input-line"
        />
        <input
          type="text"
          name="lastName"
          required
          placeholder="Last name"
          value={formData.lastName}
          onChange={set('lastName')}
          className="input-line"
        />
      </div>

      <input
        type="email"
        name="email"
        required
        placeholder="Email address"
        value={formData.email}
        onChange={set('email')}
        className="input-line"
      />

      <input
        type="text"
        name="address"
        required
        placeholder="Address"
        value={formData.address}
        onChange={set('address')}
        className="input-line"
      />

      <input
        type="tel"
        name="phone"
        required
        placeholder="Phone number"
        value={formData.phone}
        onChange={set('phone')}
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
          onChange={set('coupon')}
          className="input-line animate-fade-up"
        />
      )}
    </form>
  );
}
