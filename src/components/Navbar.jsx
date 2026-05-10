import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, Search } from 'lucide-react';
import { useCart } from '../context/cartStore';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const { items } = useCart();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/shop', label: 'Collections' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  const linkClass = ({ isActive }) =>
    `relative text-sm font-semibold tracking-wide uppercase transition-colors ${
      isActive ? 'text-brand-ink' : 'text-gray-500 hover:text-brand-ink'
    }`;

  const onSearchSubmit = (e) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    setQuery('');
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <nav
      className={`sticky top-0 z-50 backdrop-blur-md transition-all duration-300 ${
        scrolled ? 'bg-white/90 shadow-[0_1px_0_rgba(0,0,0,0.06)]' : 'bg-white'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <span className="relative inline-flex items-center justify-center w-9 h-9 bg-brand-ink text-white font-extrabold text-lg rounded-md transition-transform group-hover:rotate-[-4deg]">
              O
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-brand-accent" />
            </span>
            <span className="font-display font-extrabold text-xl tracking-tight">
              OTX<span className="text-[color:var(--color-brand-accent)]">.</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
                {({ isActive }) => (
                  <>
                    {item.label}
                    <span
                      className={`absolute -bottom-1 left-0 h-0.5 bg-brand-accent transition-all duration-300 ${
                        isActive ? 'w-full' : 'w-0'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Right cluster */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen((s) => !s)}
              className="p-2 text-gray-600 hover:text-brand-ink transition-colors"
            >
              <Search className="h-5 w-5" />
            </button>

            <Link
              to="/cart"
              className="relative p-2 text-gray-600 hover:text-brand-ink transition-colors"
              aria-label="View cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold leading-none text-white bg-brand-accent rounded-full ring-2 ring-white">
                  {itemCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              aria-label="Toggle menu"
              onClick={() => setIsOpen((o) => !o)}
              className="md:hidden p-2 text-gray-600 hover:text-brand-ink"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Search bar */}
        {searchOpen && (
          <form
            onSubmit={onSearchSubmit}
            className="pb-4 animate-fade-up"
          >
            <div className="flex items-center border border-gray-200 focus-within:border-[color:var(--color-brand-ink)]">
              <Search className="ml-3 h-4 w-4 text-gray-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products…"
                className="flex-1 px-3 py-3 text-sm focus:outline-none"
              />
              <button type="submit" className="px-4 py-3 text-xs font-bold uppercase tracking-wider bg-brand-ink text-white">
                Go
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden border-t border-gray-100 animate-fade-up">
          <div className="px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `block px-2 py-3 text-sm font-semibold uppercase tracking-wide border-l-2 ${
                    isActive
                      ? 'border-brand-accent text-brand-ink'
                      : 'border-transparent text-gray-500 hover:text-brand-ink'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
