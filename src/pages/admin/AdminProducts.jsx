import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, LogOut, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/authStore';
import { getProducts, deleteProduct } from '../../backend/AdminLogic';

export default function AdminProducts() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getProducts();
        if (!cancelled) setProducts(data);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const handleDelete = async (product) => {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setDeletingId(product.id);
    await deleteProduct(product.id);
    setProducts((prev) => prev.filter((p) => p.id !== product.id));
    setDeletingId(null);
  };

  return (
    <div className="min-h-screen bg-brand-bg">
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight uppercase">
              OTX <span className="text-brand-accent">Admin</span>
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">{user?.email}</p>
          </div>
          <button onClick={handleSignOut} className="btn-ghost text-xs px-4 py-2 inline-flex items-center gap-2">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight uppercase">Products</h2>
            <p className="text-sm text-gray-500 mt-1">{products.length} item{products.length === 1 ? '' : 's'}</p>
          </div>
          <Link to="/admin/new" className="btn-primary inline-flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add Product
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-20 w-full" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-gray-200">
            <p className="text-sm text-gray-500">No products yet.</p>
            <Link to="/admin/new" className="btn-primary mt-6 inline-flex items-center gap-2">
              <Plus className="h-4 w-4" /> Add your first product
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-gray-100">
            <ul className="divide-y divide-gray-100">
              {products.map((p) => (
                <li key={p.id} className="flex items-center gap-4 p-4 sm:p-5">
                  <div className="w-16 h-16 bg-gray-50 flex-shrink-0 overflow-hidden">
                    {p.images?.[0] ? (
                      <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold truncate">{p.name}</p>
                      {p.is_active ? (
                        <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-brand-accent">
                          <Eye className="h-3 w-3" /> Live
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-gray-400">
                          <EyeOff className="h-3 w-3" /> Hidden
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      {p.category || 'Uncategorized'} · ₦{Number(p.price).toLocaleString()} · stock {p.stock_count ?? 0}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <Link
                      to={`/admin/edit/${p.id}`}
                      className="p-2 text-gray-500 hover:text-brand-ink transition-colors"
                      aria-label={`Edit ${p.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => handleDelete(p)}
                      disabled={deletingId === p.id}
                      className="p-2 text-gray-500 hover:text-red-600 transition-colors disabled:opacity-40"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}
