import { ShoppingCart, Star } from 'lucide-react';
import { Product } from '../types/market';
import { useMarket } from '../context/MarketContext';
import { formatCount, formatPriceNumber, formatToman, toPersianDigits } from '../utils/format';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  variant?: 'offer' | 'catalog' | 'compact';
}

export function ProductCard({ product, variant = 'catalog' }: ProductCardProps) {
  const { navigate, addToCart } = useMarket();

  const openProduct = () => {
    navigate('product', { productId: product.id });
  };

  if (variant === 'offer') {
    return (
      <article className="bg-surface-container-lowest text-on-surface rounded-[16px] shadow-sm hover:shadow-md p-4 flex flex-col justify-between gap-4 transition-shadow duration-150">
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={openProduct}
            className="relative rounded-[12px] bg-surface-container-low overflow-hidden h-48 w-full text-start cursor-pointer group"
          >
            <SafeImage
              src={product.image}
              alt={product.shortName}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            />
            {product.discountPercent && product.discountPercent > 0 && (
              <span className="absolute top-2.5 start-2.5 px-2.5 py-0.5 rounded-full bg-error text-on-error shadow-sm text-[11px] font-semibold tabular-nums">
                {toPersianDigits(product.discountPercent)}٪ تخفیف
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={openProduct}
            className="text-[14px] font-semibold text-on-surface hover:text-primary text-start leading-6 line-clamp-2 cursor-pointer"
          >
            {product.shortName}
          </button>

          <div className="flex items-center gap-1 text-[12px] text-on-surface-variant">
            <Star className="w-3.5 h-3.5 text-warning fill-warning shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {toPersianDigits(product.rating.toFixed(1))} ({formatCount(product.reviewCount)} نظر)
            </span>
          </div>
        </div>

        <footer className="flex items-center justify-between pt-3 border-t border-outline-variant gap-2">
          <div className="flex flex-col min-w-0">
            {product.originalPrice && (
              <span className="text-[12px] text-on-surface-variant line-through tabular-nums">
                {formatPriceNumber(product.originalPrice)}
              </span>
            )}
            <span className="text-[15px] font-bold text-primary tabular-nums whitespace-nowrap">
              {formatToman(product.price)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => addToCart(product.id)}
            disabled={product.stock <= 0}
            aria-label={`افزودن ${product.shortName} به سبد خرید`}
            className="inline-flex items-center justify-center w-10 h-10 rounded-[10px] bg-secondary text-on-secondary hover:bg-primary-container shadow-sm transition-colors disabled:opacity-40 cursor-pointer shrink-0"
          >
            <ShoppingCart className="w-4 h-4" aria-hidden="true" />
          </button>
        </footer>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className="bg-surface-container-lowest rounded-[16px] border border-outline-variant shadow-sm hover:shadow-md p-4 flex flex-col justify-between gap-4 transition-shadow duration-150">
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={openProduct}
            className="rounded-[12px] bg-surface-container-low overflow-hidden h-44 w-full cursor-pointer group"
          >
            <SafeImage
              src={product.image}
              alt={product.shortName}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            />
          </button>
          <button
            type="button"
            onClick={openProduct}
            className="text-[14px] font-semibold text-on-surface hover:text-primary text-start line-clamp-2 cursor-pointer"
          >
            {product.shortName}
          </button>
        </div>

        <footer className="flex items-center justify-between pt-3 border-t border-outline-variant gap-2">
          <span className="text-[14px] font-bold text-primary tabular-nums whitespace-nowrap">
            {formatToman(product.price)}
          </span>
          <button
            type="button"
            onClick={() => addToCart(product.id)}
            disabled={product.stock <= 0}
            className="px-3 py-1.5 rounded-[8px] bg-secondary text-on-secondary hover:bg-primary-container text-[12px] font-semibold shadow-sm transition-colors whitespace-nowrap disabled:opacity-40 cursor-pointer shrink-0"
          >
            افزودن
          </button>
        </footer>
      </article>
    );
  }

  const badgeToneClass =
    product.badgeTone === 'success'
      ? 'bg-success-container text-on-success-container'
      : product.badgeTone === 'info'
        ? 'bg-info-container text-on-info-container'
        : product.badgeTone === 'secondary'
          ? 'bg-secondary-container text-on-secondary-container'
          : 'bg-error-container text-on-error-container';

  return (
    <article className="bg-surface-container-lowest rounded-[16px] border border-outline-variant shadow-sm hover:shadow-md hover:border-secondary p-4 flex flex-col justify-between gap-4 transition-all duration-150">
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={openProduct}
          className="relative rounded-[10px] bg-surface-container-low overflow-hidden h-48 w-full cursor-pointer group"
        >
          <SafeImage
            src={product.image}
            alt={product.shortName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
          {product.badge && (
            <span
              className={`absolute top-2.5 start-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${badgeToneClass}`}
            >
              {product.badge}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={openProduct}
          className="text-[14px] font-semibold text-on-surface hover:text-primary text-start leading-6 line-clamp-2 cursor-pointer"
        >
          {product.shortName}
        </button>

        <p className="text-[12px] text-on-surface-variant line-clamp-1">{product.shortDesc}</p>
      </div>

      <footer className="flex items-center justify-between pt-3 border-t border-outline-variant gap-2">
        <span className="text-[15px] font-bold text-primary tabular-nums whitespace-nowrap">
          {formatToman(product.price)}
        </span>
        <button
          type="button"
          onClick={() => addToCart(product.id)}
          disabled={product.stock <= 0}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] bg-secondary text-on-secondary hover:bg-primary-container transition-colors whitespace-nowrap disabled:opacity-40 cursor-pointer shrink-0"
        >
          <ShoppingCart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="text-[12px] font-semibold">افزودن</span>
        </button>
      </footer>
    </article>
  );
}
