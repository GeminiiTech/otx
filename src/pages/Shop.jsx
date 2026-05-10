import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import SectionHeading from '../components/SectionHeading';
import { useProducts } from '../hooks/useProducts';

export default function Shop() {
  const { products, loading } = useProducts();
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').toLowerCase();

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [sortOption, setSortOption] = useState('relevant');
  const [filtersOpen, setFiltersOpen] = useState(true);

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]
  );

  const toggleCategory = (cat) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const filteredAndSorted = useMemo(() => {
    let result = products;
    if (selectedCategories.length > 0) {
      result = result.filter((p) => selectedCategories.includes(p.category));
    }
    if (query) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          (p.category || '').toLowerCase().includes(query)
      );
    }
    if (sortOption === 'price-low') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortOption === 'price-high') {
      result = [...result].sort((a, b) => b.price - a.price);
    }
    return result;
  }, [products, selectedCategories, sortOption, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-8 lg:gap-12">
        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            className="flex items-center gap-2 font-bold tracking-wide uppercase text-sm"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            <ChevronDown
              className={`h-4 w-4 transition-transform ${filtersOpen ? '' : '-rotate-90'}`}
            />
          </button>

          {filtersOpen && (
            <div className="mt-5 border border-gray-200 p-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700">Categories</h4>
              <ul className="mt-3 space-y-2">
                {categories.length === 0 ? (
                  <li className="text-xs text-gray-400">No categories</li>
                ) : (
                  categories.map((cat) => (
                    <li key={cat}>
                      <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer hover:text-brand-ink">
                        <input
                          type="checkbox"
                          checked={selectedCategories.includes(cat)}
                          onChange={() => toggleCategory(cat)}
                          className="accent-brand-ink"
                        />
                        {cat}
                      </label>
                    </li>
                  ))
                )}
              </ul>
            </div>
          )}
        </aside>

        {/* Results */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <SectionHeading soft="ALL " strong="COLLECTIONS" align="left" />
            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="text-xs uppercase text-gray-500 tracking-wider">
                Sort by:
              </label>
              <div className="relative">
                <select
                  id="sort"
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="appearance-none pr-8 pl-3 py-2 border border-gray-200 text-sm bg-white focus:outline-none focus:border-brand-ink"
                >
                  <option value="relevant">Relevant</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              </div>
            </div>
          </div>

          {query && (
            <p className="mt-3 text-sm text-gray-500">
              Showing results for <span className="font-semibold text-brand-ink">“{query}”</span>
            </p>
          )}

          {loading ? (
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-4/5 skeleton" />
                  <div className="h-3 w-3/4 skeleton" />
                  <div className="h-3 w-1/3 skeleton" />
                </div>
              ))}
            </div>
          ) : filteredAndSorted.length === 0 ? (
            <div className="mt-16 text-center text-gray-500">No products match your filters.</div>
          ) : (
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              {filteredAndSorted.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
