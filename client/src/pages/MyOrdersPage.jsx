import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import { STATUS_BADGE_STYLES } from '../components/OrderTimeline';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadOrders() {
      setLoading(true);
      try {
        const res = await api.get('/orders/my');
        if (active) setOrders(res.data.data.orders);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load orders'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 space-y-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="h-28 animate-pulse rounded-2xl bg-white border border-slate-200" />
        ))}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">My Orders</h1>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <Package className="mx-auto mb-3 h-10 w-10 text-slate-400" />
          <h2 className="text-lg font-semibold text-slate-900">No orders yet</h2>
          <p className="mt-1 text-sm text-slate-500">Once you place an order, you can track it here.</p>
          <Link
            to="/"
            className="mt-5 inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              to={`/orders/${order._id}`}
              className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-brand-300 hover:shadow-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Order #{order._id.slice(-8).toUpperCase()}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">{formatDateTime(order.createdAt)}</p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      STATUS_BADGE_STYLES[order.status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-lg font-bold text-slate-900">
                    {formatCurrency(order.totalAmount)}
                  </span>
                  <ChevronRight className="h-5 w-5 text-slate-400" />
                </div>
              </div>

              <div className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-600">
                {order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
