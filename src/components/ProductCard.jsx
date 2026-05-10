import { Link } from 'react-router-dom';

export default function ProductCard({ product }) {
  const secondImage = product.images?.[1];

  return (
    <Link to={`/shop/${product.slug}`} className="group block">
      <div className="relative aspect-4/5 w-full overflow-hidden bg-gray-50">
        <img
          src={product.images?.[0] || 'https://via.placeholder.com/600x750?text=No+Image'}
          alt={product.name}
          className="absolute inset-0 h-full w-full object-cover object-center transition-all duration-500 group-hover:scale-105"
        />
        {secondImage && (
          <img
            src={secondImage}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}
        {product.is_new && (
          <span className="absolute top-3 left-3 px-2 py-1 text-[10px] font-bold uppercase tracking-wider bg-brand-accent text-white">
            New
          </span>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-brand-ink truncate">{product.name}</h3>
          {product.category && (
            <p className="mt-0.5 text-xs text-gray-400 uppercase tracking-wide">{product.category}</p>
          )}
        </div>
        <p className="text-sm font-bold whitespace-nowrap">₦{product.price.toLocaleString()}</p>
      </div>
    </Link>
  );
}
