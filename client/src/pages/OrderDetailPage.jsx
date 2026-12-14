import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, XCircle } from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import OrderTimeline, { STATUS_BADGE_STYLES } from '../components/OrderTimeline';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function OrderDetailPage() {
  const { id } = useParams();
  const { addToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.get(`/orders/${id}`);
        if (active) setOrder(res.data.data.order);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load order'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const res = await api.put(`/orders/${id}/cancel`);
      setOrder(res.data.data.order);
      addToast('Order cancelled successfully', 'info');
    } catch (err) {
      addToast(getErrorMessage(err, 'Could not cancel order'), 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-80 animate-pulse rounded-3xl bg-white border border-slate-200" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-rose-600 font-semibold">{error || 'Order not found'}</p>
        <Link to="/orders" className="mt-4 inline-block text-sm font-medium text-brand-600 hover:underline">
          Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/orders"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Orders
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Order #{order._id.slice(-8).toUpperCase()}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Order Tracking &amp; Details</h1>
            <p className="mt-1 text-sm text-slate-500">Placed on {formatDateTime(order.createdAt)}</p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                STATUS_BADGE_STYLES[order.status] || 'bg-slate-100 text-slate-700'
              }`}
            >
              {order.status}
            </span>

            {order.status === 'PLACED' && (
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelOrder}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
              >
                <XCircle className="h-4 w-4" />
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}
          </div>
        </div>

        {/* Status Timeline */}
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
            Tracking Timeline
          </h2>
          <OrderTimeline status={order.status} statusHistory={order.statusHistory} />
        </div>

        {/* Items & Shipping */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Shipping Address
            </h3>
            <div className="mt-2 space-y-0.5 text-sm text-slate-700">
              <p className="font-semibold text-slate-900">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.street}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
              <p className="pt-1 text-slate-500">Phone: {order.shippingAddress.phone}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Payment Summary
            </h3>
            <div className="mt-2 space-y-1.5 text-sm text-slate-700">
              <div className="flex justify-between">
                <span>Payment Method</span>
                <span className="font-semibold">
                  {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online Payment'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Payment Status</span>
                <span className="font-semibold">{order.paymentStatus}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Total Amount</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
            Items Ordered
          </h2>
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    {formatCurrency(item.price)} × {item.quantity}
                  </p>
                </div>
                <p className="font-bold text-slate-900">
                  {formatCurrency(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
