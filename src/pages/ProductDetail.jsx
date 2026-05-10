import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Truck, ShieldCheck, RefreshCcw, ChevronRight } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../context/cartStore';

export default function ProductDetail() {
  const { slug } = useParams();
  const { products, loading } = useProducts();
  const { addItem } = useCart();

  const product = useMemo(() => products.find((p) => p.slug === slug), [products, slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 grid lg:grid-cols-2 gap-10">
        <div className="aspect-square skeleton" />
        <div className="space-y-4">
          <div className="h-8 w-2/3 skeleton" />
          <div className="h-6 w-1/3 skeleton" />
          <div className="h-24 w-full skeleton" />
          <div className="h-12 w-full skeleton" />
        </div>
      </div>
    );
  }

  if (!product) {
    return <div className="text-center py-24 text-gray-500">Product not found.</div>;
  }

  return <ProductDetailView key={slug} product={product} addItem={addItem} />;
}

function ProductDetailView({ product, addItem }) {
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || '');
  const [mainImage, setMainImage] = useState(product.images?.[0] || '');
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    if (!selectedSize) return alert('Please select a size');
    addItem(product, selectedSize, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Breadcrumb */}
      <nav className="text-xs uppercase tracking-wider text-gray-400 flex items-center gap-1">
        <Link to="/" className="hover:text-brand-ink">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link to="/shop" className="hover:text-brand-ink">Collections</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-brand-ink truncate">{product.name}</span>
      </nav>

      <div className="mt-6 grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
        {/* Image gallery */}
        <div className="grid grid-cols-[80px_1fr] gap-3">
          <div className="hidden sm:flex flex-col gap-3">
            {product.images?.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setMainImage(img)}
                className={`aspect-square overflow-hidden bg-gray-50 border ${
                  mainImage === img ? 'border-brand-ink' : 'border-transparent'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <div className="aspect-square overflow-hidden bg-gray-50 sm:col-auto col-span-2">
            <img
              src={mainImage || 'https://via.placeholder.com/600'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Info */}
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{product.name}</h1>
          <p className="mt-3 text-2xl font-bold">₦{product.price.toLocaleString()}</p>

          {product.description && (
            <div
              className="mt-6 text-sm text-gray-600 leading-relaxed space-y-3"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          )}

          <div className="mt-6">
            {product.stock_count > 0 ? (
              <p className="text-xs uppercase tracking-wider font-semibold text-green-600">In Stock</p>
            ) : (
              <p className="text-xs uppercase tracking-wider font-semibold text-brand-accent">Out of Stock</p>
            )}
          </div>

          {/* Sizes */}
          {product.sizes?.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">Select Size</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 text-sm font-semibold border transition-colors ${
                      selectedSize === size
                        ? 'bg-brand-ink text-white border-brand-ink'
                        : 'bg-white text-brand-ink border-gray-200 hover:border-brand-ink'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock_count === 0}
              className="btn-primary flex-1 min-w-50"
            >
              {added ? 'Added!' : 'Add to Cart'}
            </button>
            <Link to="/cart" className="btn-ghost">View Cart</Link>
          </div>

          {/* Trust strip */}
          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-gray-100 pt-6 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4" /> Free shipping over ₦100k
            </div>
            <div className="flex items-center gap-2">
              <RefreshCcw className="h-4 w-4" /> 7-day returns
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" /> Secure checkout
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
