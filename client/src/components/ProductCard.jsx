import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { FALLBACK_IMAGE, formatCurrency, resolveImageUrl } from '../utils/formatters';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const outOfStock = product.stock <= 0;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md">
      <Link to={`/products/${product._id}`} className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={resolveImageUrl(product.imageUrl)}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-medium text-slate-700 shadow-sm backdrop-blur">
          {product.category}
        </span>
        {outOfStock && (
          <span className="absolute right-3 top-3 rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm">
            Out of stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link
          to={`/products/${product._id}`}
          className="line-clamp-2 text-base font-semibold text-slate-900 hover:text-brand-600 transition-colors"
        >
          {product.name}
        </Link>
        <p className="mt-1 line-clamp-2 text-xs text-slate-500 flex-1">{product.description}</p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <div>
            <p className="text-lg font-bold text-slate-900">{formatCurrency(product.price)}</p>
            <p className={`text-xs ${outOfStock ? 'text-rose-600 font-medium' : 'text-slate-500'}`}>
              {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
            </p>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product, 1)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
              outOfStock
                ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                : 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm'
            }`}
          >
            <ShoppingCart className="h-4 w-4" />
            {outOfStock ? 'Unavailable' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
