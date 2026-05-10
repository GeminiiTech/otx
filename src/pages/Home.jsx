import { Link } from 'react-router-dom';
import { RefreshCw, BadgeCheck, Headphones, ArrowRight } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import SectionHeading from '../components/SectionHeading';
import { useProducts } from '../hooks/useProducts';

export default function Home() {
  const { products, loading } = useProducts();
  const featured = products.slice(0, 8);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-ink text-white">
        <div className="absolute inset-0 opacity-30">
          <img
            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1920&q=80"
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/50 to-transparent" />
        </div>

        {/* Decorative red splash */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-accent/30 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-gray-300 animate-fade-up">— Shop At</p>
          <h1 className="mt-4 font-display font-extrabold tracking-tight text-5xl sm:text-6xl lg:text-7xl leading-[0.95] animate-fade-up">
            OTX <span className="text-brand-accent">wears</span>
          </h1>
          <p className="mt-6 max-w-xl text-base sm:text-lg text-gray-200 animate-fade-up">
            Authentic streetwear and urban fashion crafted for self-expression. Premium fabrics. Distinctive design.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4 animate-fade-up">
            <Link to="/shop" className="btn-primary bg-white! text-brand-ink! hover:bg-gray-100!">
              Shop Now <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <Link to="/about" className="text-sm font-semibold uppercase tracking-wider text-gray-200 hover:text-white">
              Our Story →
            </Link>
          </div>
        </div>
      </section>

      {/* New Collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto">
          <SectionHeading soft="NEW " strong="COLLECTIONS" />
          <p className="mt-4 text-sm sm:text-base text-gray-500">
            Discover our latest arrivals featuring trendy designs and premium quality. Each piece is carefully curated to keep you stylish and comfortable.
          </p>
        </div>

        {loading ? (
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <div className="aspect-4/5 skeleton" />
                <div className="h-3 w-3/4 skeleton" />
                <div className="h-3 w-1/3 skeleton" />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link to="/shop" className="btn-ghost">
            View All Collections
          </Link>
        </div>
      </section>

      {/* Feature highlights */}
      <section className="bg-gray-50 py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-6 text-center">
          {[
            { icon: RefreshCw, title: 'Easy Exchange Policy', desc: 'We offer hassle-free exchange policy' },
            { icon: BadgeCheck, title: '7 Days Return Policy', desc: 'We provide 7 days free return policy' },
            { icon: Headphones, title: 'Best Customer Support', desc: 'We provide 24/7 customer support' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col items-center px-4">
              <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-white shadow-sm">
                <Icon className="h-6 w-6 text-brand-ink" />
              </span>
              <h4 className="mt-4 text-sm font-bold uppercase tracking-wide">{title}</h4>
              <p className="mt-2 text-sm text-gray-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
