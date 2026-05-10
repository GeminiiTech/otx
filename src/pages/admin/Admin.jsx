import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus, Pencil, Trash2, LogOut, Eye, EyeOff,
  ShoppingBag, Clock,
  ChevronDown, ChevronRight, Mail, Phone, MapPin,
  TrendingUp, Box,
} from 'lucide-react';
import { useAuth } from '../../context/authStore';
import {
  getProducts, getOrders,
  deleteProduct, updateOrderStatus,
} from '../../backend/AdminLogic';

const TABS = [
  { key: 'products', label: 'Products', icon: Box },
  { key: 'orders', label: 'Orders', icon: ShoppingBag },
];

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'paid', label: 'Payment Successful' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'canceled', label: 'Canceled' },
];

const STATUS_META = {
  pending: { label: 'Pending', dot: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50' },
  paid: { label: 'Payment Successful', dot: 'bg-blue-500', text: 'text-blue-700', bg: 'bg-blue-50' },
  delivered: { label: 'Delivered', dot: 'bg-emerald-500', text: 'text-emerald-700', bg: 'bg-emerald-50' },
  canceled: { label: 'Canceled', dot: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50' },
};

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  });
}

function StatCard({ label, value, icon: Icon, accent }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">{label}</p>
        <div className={`p-2 rounded-lg ${accent}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">{value}</p>
    </div>
  );
}

function StatusPill({ status }) {
  const meta = STATUS_META[status] ?? { label: status || 'Unknown', dot: 'bg-gray-400', text: 'text-gray-700', bg: 'bg-gray-100' };
  return (
    <span className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full ${meta.bg} ${meta.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

export default function Admin() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') === 'orders' ? 'orders' : 'products';

  const setTab = (next) => {
    const sp = new URLSearchParams(searchParams);
    if (next === 'products') sp.delete('tab');
    else sp.set('tab', next);
    setSearchParams(sp, { replace: true });
  };

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [orderFilter, setOrderFilter] = useState('all');
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [p, o] = await Promise.all([getProducts(), getOrders()]);
        if (cancelled) return;
        setProducts(p);
        setOrders(o);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const stats = useMemo(() => ({
    products: products.length,
    orders: orders.length,
    pending: orders.filter((o) => o.status === 'pending').length,
    // Both 'paid' and 'delivered' represent received money.
    revenue: orders
      .filter((o) => o.status === 'paid' || o.status === 'delivered')
      .reduce((sum, o) => sum + Number(o.total || 0), 0),
  }), [products, orders]);

  const orderCounts = useMemo(() => {
    const c = { all: orders.length, pending: 0, paid: 0, delivered: 0, canceled: 0 };
    for (const o of orders) {
      if (c[o.status] !== undefined) c[o.status] += 1;
    }
    return c;
  }, [orders]);

  const visibleOrders = useMemo(
    () => (orderFilter === 'all' ? orders : orders.filter((o) => o.status === orderFilter)),
    [orders, orderFilter]
  );

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const handleDeleteProduct = async (product) => {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setDeletingId(product.id);
    await deleteProduct(product.id);
    setProducts((prev) => prev.filter((p) => p.id !== product.id));
    setDeletingId(null);
  };

  const handleStatusChange = async (order, nextStatus) => {
    if (nextStatus === order.status) return;
    setUpdatingOrderId(order.id);
    await updateOrderStatus(order.id, nextStatus);
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o)));
    setUpdatingOrderId(null);
  };

  return (
    <div className="min-h-screen bg-brand-bg">
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-10">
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

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard label="Products" value={stats.products} icon={Box} accent="bg-blue-50 text-blue-600" />
          <StatCard label="Orders" value={stats.orders} icon={ShoppingBag} accent="bg-purple-50 text-purple-600" />
          <StatCard label="Pending" value={stats.pending} icon={Clock} accent="bg-amber-50 text-amber-600" />
          <StatCard
            label="Revenue"
            value={`₦${stats.revenue.toLocaleString()}`}
            icon={TrendingUp}
            accent="bg-emerald-50 text-emerald-600"
          />
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-1.5 inline-flex gap-1 shadow-sm">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl inline-flex items-center gap-2 transition-all ${
                  active
                    ? 'bg-brand-ink text-white shadow-sm'
                    : 'text-gray-500 hover:text-brand-ink'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        <div key={tab} className="animate-fade-up">
          {tab === 'products' ? (
            <ProductsView
              products={products}
              loading={loading}
              deletingId={deletingId}
              onDelete={handleDeleteProduct}
            />
          ) : (
            <OrdersView
              orders={visibleOrders}
              counts={orderCounts}
              loading={loading}
              filter={orderFilter}
              onFilterChange={setOrderFilter}
              expandedId={expandedOrderId}
              onExpand={setExpandedOrderId}
              updatingId={updatingOrderId}
              onStatusChange={handleStatusChange}
            />
          )}
        </div>
      </main>
    </div>
  );
}

function ProductsView({ products, loading, deletingId, onDelete }) {
  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Products</h2>
          <p className="text-sm text-gray-500 mt-1">
            {products.length} item{products.length === 1 ? '' : 's'} in catalog
          </p>
        </div>
        <Link to="/admin/new" className="btn-primary inline-flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add Product
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-24 w-full rounded-2xl" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white border border-dashed border-gray-200 rounded-2xl">
          <Box className="h-10 w-10 text-gray-300 mx-auto mb-3" strokeWidth={1.5} />
          <p className="text-sm text-gray-500">No products yet.</p>
          <Link to="/admin/new" className="btn-primary mt-6 inline-flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add your first product
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {products.map((p) => (
            <li
              key={p.id}
              className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-5 flex items-center gap-4 hover:shadow-md hover:border-gray-200 transition-all"
            >
              <div className="w-16 h-16 bg-gray-50 rounded-xl flex-shrink-0 overflow-hidden">
                {p.images?.[0] ? (
                  <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                ) : null}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold truncate">{p.name}</p>
                  {p.is_active ? (
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-brand-accent bg-brand-accent-soft px-2 py-0.5 rounded-full">
                      <Eye className="h-3 w-3" /> Live
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                      <EyeOff className="h-3 w-3" /> Hidden
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1 truncate">
                  {p.category || 'Uncategorized'} · ₦{Number(p.price).toLocaleString()} · stock {p.stock_count ?? 0}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Link
                  to={`/admin/edit/${p.id}`}
                  className="p-2 text-gray-500 hover:text-brand-ink rounded-lg hover:bg-gray-50 transition-colors"
                  aria-label={`Edit ${p.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </Link>
                <button
                  onClick={() => onDelete(p)}
                  disabled={deletingId === p.id}
                  className="p-2 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-40"
                  aria-label={`Delete ${p.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OrdersView({ orders, counts, loading, filter, onFilterChange, expandedId, onExpand, updatingId, onStatusChange }) {
  const activeLabel = STATUS_FILTERS.find((f) => f.key === filter)?.label.toLowerCase();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">Orders</h2>
        <p className="text-sm text-gray-500 mt-1">
          {counts.all} order{counts.all === 1 ? '' : 's'} total
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              onClick={() => onFilterChange(f.key)}
              className={`px-4 py-2 text-xs uppercase tracking-wider font-bold rounded-full border transition-all ${
                active
                  ? 'bg-brand-ink text-white border-brand-ink'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-brand-ink hover:text-brand-ink'
              }`}
            >
              {f.label}
              <span className={`ml-1.5 ${active ? 'text-white/70' : 'text-gray-400'}`}>
                {counts[f.key] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-24 w-full rounded-2xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-white border border-dashed border-gray-200 rounded-2xl">
          <ShoppingBag className="h-10 w-10 text-gray-300 mx-auto mb-3" strokeWidth={1.5} />
          <p className="text-sm text-gray-500">
            {filter === 'all' ? 'No orders yet.' : `No ${activeLabel} orders.`}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => {
            const isOpen = expandedId === o.id;
            const itemCount = Array.isArray(o.items) ? o.items.reduce((n, i) => n + (i.quantity || 0), 0) : 0;
            return (
              <li
                key={o.id}
                className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:border-gray-200 hover:shadow-md transition-all"
              >
                <button
                  type="button"
                  onClick={() => onExpand(isOpen ? null : o.id)}
                  className="w-full text-left p-4 sm:p-5 flex items-center gap-4 hover:bg-gray-50/60 transition-colors"
                >
                  <div className="text-gray-400">
                    {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold truncate">{o.customer_name}</p>
                      <StatusPill status={o.status} />
                    </div>
                    <p className="text-xs text-gray-500 mt-1 truncate font-mono">{o.reference}</p>
                  </div>
                  <div className="hidden sm:block text-xs text-gray-500 text-right whitespace-nowrap">
                    {formatDate(o.created_at)}
                  </div>
                  <div className="text-right">
                    <p className="font-semibold whitespace-nowrap">₦{Number(o.total).toLocaleString()}</p>
                    <p className="text-xs text-gray-500">{itemCount} item{itemCount === 1 ? '' : 's'}</p>
                  </div>
                </button>

                {isOpen && (
                  <div className="bg-gray-50/60 border-t border-gray-100 px-4 sm:px-5 py-5 space-y-5 animate-fade-up">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div className="flex items-start gap-2">
                        <Mail className="h-3.5 w-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700 break-all">{o.email}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Phone className="h-3.5 w-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{o.phone || '—'}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="h-3.5 w-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{o.address}</span>
                      </div>
                    </div>

                    {Array.isArray(o.items) && o.items.length > 0 && (
                      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                        <ul className="divide-y divide-gray-100">
                          {o.items.map((it, idx) => (
                            <li key={`${o.id}-${idx}`} className="flex items-center gap-3 p-3">
                              <div className="w-12 h-12 bg-gray-50 rounded-lg flex-shrink-0 overflow-hidden">
                                {it.image ? (
                                  <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
                                ) : null}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium truncate text-sm">{it.name}</p>
                                <p className="text-xs text-gray-500">Size {it.size} · Qty {it.quantity}</p>
                              </div>
                              <p className="text-xs text-gray-700 whitespace-nowrap">
                                ₦{Number(it.price).toLocaleString()}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="text-xs uppercase tracking-wider font-bold text-gray-500">Set status</span>
                        <select
                          value={o.status || 'pending'}
                          disabled={updatingId === o.id}
                          onChange={(e) => onStatusChange(o, e.target.value)}
                          className="text-xs border border-gray-200 px-3 py-1.5 rounded-lg bg-white focus:outline-none focus:border-brand-ink focus:ring-1 focus:ring-brand-ink disabled:opacity-50 transition-colors"
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Payment Successful</option>
                          <option value="delivered">Delivered</option>
                          <option value="canceled">Canceled</option>
                        </select>
                      </div>
                      <p className="text-xs text-gray-500 sm:hidden">{formatDate(o.created_at)}</p>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
