import { Check, Clock, PackageCheck, Truck, XCircle } from 'lucide-react';
import { formatDateTime } from '../utils/formatters';

const STEPS = [
  { key: 'PLACED', label: 'Order Placed', icon: Clock },
  { key: 'CONFIRMED', label: 'Confirmed', icon: PackageCheck },
  { key: 'SHIPPED', label: 'Shipped', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', icon: Check },
];

export const STATUS_BADGE_STYLES = {
  PLACED: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-rose-100 text-rose-800',
};

export default function OrderTimeline({ status, statusHistory = [] }) {
  const historyMap = {};
  for (const entry of statusHistory) {
    historyMap[entry.status] = entry.timestamp;
  }

  if (status === 'CANCELLED') {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600 text-white">
            <XCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-rose-900">Order Cancelled</p>
            <p className="text-xs text-rose-700">
              {historyMap.CANCELLED ? `Cancelled on ${formatDateTime(historyMap.CANCELLED)}` : 'This order has been cancelled.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const currentIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
      {STEPS.map((step, index) => {
        const Icon = step.icon;
        const completed = index <= currentIdx;
        const timestamp = historyMap[step.key];

        return (
          <div
            key={step.key}
            className={`relative flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 rounded-xl border p-3.5 transition-colors ${
              completed
                ? 'border-brand-200 bg-brand-50/50'
                : 'border-slate-200 bg-slate-50/60 opacity-60'
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                completed ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-500'
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <p className={`text-sm font-semibold ${completed ? 'text-slate-900' : 'text-slate-500'}`}>
                {step.label}
              </p>
              <p className="text-xs text-slate-500">
                {timestamp ? formatDateTime(timestamp) : 'Pending'}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
