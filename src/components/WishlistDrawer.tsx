import { Heart, ShoppingCart, Trash2, X } from 'lucide-react';
import { useMarket } from '../context/MarketContext';
import { formatToman } from '../utils/format';
import { SafeImage } from './SafeImage';

export function WishlistDrawer() {
  const {
    wishlistOpen,
    setWishlistOpen,
    wishlist,
    products,
    toggleWishlist,
    addToCart,
    navigate,
  } = useMarket();

  if (!wishlistOpen) return null;

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-on-surface/40"
        onClick={() => setWishlistOpen(false)}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="لیست علاقه‌مندی‌ها"
        className="relative z-10 w-full max-w-md bg-surface-container-lowest h-full shadow-xl border-s border-outline-variant flex flex-col"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-error" fill="currentColor" aria-hidden="true" />
            <h2 className="text-[16px] font-bold text-primary">علاقه‌مندی‌های شما</h2>
          </div>
          <button
            type="button"
            onClick={() => setWishlistOpen(false)}
            aria-label="بستن"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-12">
              <span className="w-14 h-14 rounded-full bg-surface-container text-primary inline-flex items-center justify-center">
                <Heart className="w-6 h-6" aria-hidden="true" />
              </span>
              <p className="text-[15px] font-semibold text-on-surface">
                هنوز کالایی ذخیره نکرده‌اید
              </p>
              <p className="text-[13px] text-on-surface-variant max-w-xs">
                با زدن دکمه قلب روی هر محصول، می‌توانید آن را اینجا برای مقایسه یا خرید بعدی نگه دارید.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {savedProducts.map((prod) => (
                <li
                  key={prod.id}
                  className="p-3 rounded-[12px] border border-outline-variant bg-surface-container-low/60 flex items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setWishlistOpen(false);
                      navigate('product', { productId: prod.id });
                    }}
                    className="w-16 h-16 rounded-[8px] overflow-hidden shrink-0 bg-surface-container cursor-pointer"
                  >
                    <SafeImage
                      src={prod.image}
                      alt={prod.shortName}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setWishlistOpen(false);
                        navigate('product', { productId: prod.id });
                      }}
                      className="text-[13px] font-semibold text-on-surface hover:text-primary text-start line-clamp-1 cursor-pointer"
                    >
                      {prod.shortName}
                    </button>
                    <p className="text-[13px] font-bold text-primary tabular-nums mt-0.5">
                      {formatToman(prod.price)}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => addToCart(prod.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-secondary text-on-secondary hover:bg-primary-container text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>افزودن به سبد</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(prod.id)}
                        aria-label="حذف از علاقه‌مندی‌ها"
                        className="inline-flex items-center justify-center w-7 h-7 rounded-[6px] text-on-surface-variant hover:text-error hover:bg-error-container transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
