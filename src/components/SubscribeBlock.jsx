import { useState } from 'react';

export default function SubscribeBlock() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
    setEmail('');
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
      <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Subscribe now and get 10% off</h3>
      <p className="mt-3 text-sm text-gray-500">
        Stay updated with our latest releases and exclusive offers. Join our community today!
      </p>

      <form onSubmit={submit} className="mt-8 flex flex-col sm:flex-row gap-2 max-w-xl mx-auto">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your Email"
          className="input-line flex-1"
        />
        <button type="submit" className="btn-primary shadow-none!">
          {submitted ? 'Subscribed!' : 'Subscribe'}
        </button>
      </form>
    </div>
  );
}
