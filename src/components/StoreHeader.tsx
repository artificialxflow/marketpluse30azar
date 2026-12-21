import React, { useMemo, useState } from 'react';
import {
  GraduationCap,
  Heart,
  Menu,
  Search,
  ShoppingCart,
  Store,
  Truck,
  User,
} from 'lucide-react';
import { useMarket } from '../context/MarketContext';
import { formatCount, formatToman } from '../utils/format';
import { SafeImage } from './SafeImage';

export function StoreHeader() {
  const {
    view,
    navigate,
    products,
    cartCount,
    wishlist,
    searchQuery,
    setSearchQuery,
    setWishlistOpen,
    setSelectedCategory,
  } = useMarket();

  const [searchFocused, setSearchFocused] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [products, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    setSelectedCategory('all');
    navigate('home');
    setTimeout(() => {
      document.getElementById('bestsellers')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const scrollToSection = (id: string, category?: string) => {
    if (category) {
      setSelectedCategory(category);
    }
    if (view !== 'home') {
      navigate('home');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-primary text-on-primary py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[12px] font-medium">
          <div className="flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>ارسال رایگان برای سفارش‌های بالای ۲,۰۰۰,۰۰۰ تومان در سراسر کشور</span>
          </div>
          <div className="hidden sm:flex items-center gap-4">
            <span className="tabular-nums">پشتیبانی: ۰۲۱-۹۱۰۰۴۵۰۰</span>
            <span>۷ روز ضمانت بازگشت کالا</span>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Logo */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
              navigate('home');
            }}
            className="flex items-center gap-2.5 text-start focus-visible:outline-2 focus-visible:outline-secondary rounded-[10px] cursor-pointer shrink-0"
          >
            <span className="w-10 h-10 rounded-[10px] bg-primary-container text-on-primary-container inline-flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="text-[18px] font-bold text-primary leading-tight whitespace-nowrap">
                مارکت‌پلاس
              </span>
              <span className="text-[11px] font-medium text-on-surface-variant leading-tight whitespace-nowrap">
                خرید هوشمند و آموزش
              </span>
            </span>
          </button>

          {/* Search Form */}
          <form
            onSubmit={handleSearchSubmit}
            className="order-3 lg:order-2 w-full lg:w-auto lg:flex-1 max-w-xl relative"
            role="search"
          >
            <label className="relative flex items-center w-full">
              <span className="sr-only">جست‌وجوی محصولات و دوره‌ها</span>
              <Search
                className="w-4 h-4 absolute start-3.5 text-on-surface-variant pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                placeholder="جست‌وجو در میان محصولات، برندها یا دوره‌های آموزشی..."
                className="w-full rounded-[10px] border border-outline-variant bg-surface-container-low ps-10 pe-4 py-2.5 text-[14px] text-on-surface placeholder:text-on-surface-variant focus:bg-surface-container-lowest focus:border-secondary focus:ring-2 focus:ring-secondary-container/40 focus:outline-none transition-colors"
              />
            </label>

            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute top-full mt-1.5 inset-x-0 bg-surface-container-lowest border border-outline-variant rounded-[12px] shadow-lg overflow-hidden z-40">
                {searchResults.length > 0 ? (
                  <ul className="divide-y divide-outline-variant">
                    {searchResults.map((prod) => (
                      <li key={prod.id}>
                        <button
                          type="button"
                          onMouseDown={() => {
                            setSearchFocused(false);
                            navigate('product', { productId: prod.id });
                          }}
                          className="w-full flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-surface-container-low transition-colors text-start cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <SafeImage
                              src={prod.image}
                              alt={prod.shortName}
                              className="w-10 h-10 rounded-[6px] object-cover shrink-0 bg-surface-container-low"
                            />
                            <div className="min-w-0">
                              <p className="text-[13px] font-semibold text-on-surface truncate">
                                {prod.shortName}
                              </p>
                              <p className="text-[12px] text-on-surface-variant">
                                {prod.categoryName} · {prod.brand}
                              </p>
                            </div>
                          </div>
                          <span className="text-[13px] font-semibold text-primary tabular-nums whitespace-nowrap shrink-0">
                            {formatToman(prod.price)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-4 py-5 text-center text-[13px] text-on-surface-variant">
                    محصولی با عبارت «{searchQuery}» یافت نشد.
                  </div>
                )}
              </div>
            )}
          </form>

          {/* User Actions */}
          <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('tracking')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <User className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-[12px] font-semibold hidden sm:inline">
                ورود / حساب کاربری
              </span>
            </button>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label={`علاقه‌مندی‌ها، ${formatCount(wishlist.length)} کالا`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-[10px] border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:text-error hover:bg-error-container/60 transition-colors shrink-0 cursor-pointer"
            >
              <Heart
                className="w-5 h-5"
                fill={wishlist.length > 0 ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -start-1 min-w-4 h-4 px-1 rounded-full bg-error text-on-error text-[10px] font-bold inline-flex items-center justify-center tabular-nums">
                  {formatCount(wishlist.length)}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('cart')}
              aria-label={`سبد خرید، ${formatCount(cartCount)} کالا`}
              className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] bg-secondary text-on-secondary hover:bg-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-[12px] font-semibold hidden sm:inline">سبد خرید</span>
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-primary text-on-primary text-[11px] font-semibold tabular-nums">
                {formatCount(cartCount)}
              </span>
            </button>
          </div>
        </div>

        {/* Secondary Category Navigation */}
        <nav
          aria-label="دسته‌بندی محصولات و بخش‌ها"
          className="bg-surface-container-low border-t border-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-4 lg:px-6 py-2 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
            <ul className="flex items-center gap-6 whitespace-nowrap shrink-0">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('categories', 'all')}
                  className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary hover:text-secondary transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Menu className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>دسته‌بندی کالاها</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('bestsellers', 'all')}
                  className={`text-[14px] transition-colors whitespace-nowrap cursor-pointer ${
                    view === 'home'
                      ? 'text-primary font-semibold'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  کالای دیجیتال
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('bestsellers', 'home')}
                  className="text-[14px] text-on-surface-variant hover:text-primary transition-colors whitespace-nowrap cursor-pointer"
                >
                  لوازم خانگی
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('offers')}
                  className="text-[12px] text-secondary font-semibold hover:text-primary transition-colors whitespace-nowrap cursor-pointer"
                >
                  پیشنهادهای ویژه
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('learning')}
                  className={`inline-flex items-center gap-1.5 text-[14px] transition-colors whitespace-nowrap cursor-pointer ${
                    view === 'learning'
                      ? 'text-primary font-semibold'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  <GraduationCap className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                  <span>بخش آموزش (Learning)</span>
                </button>
              </li>
            </ul>

            <div className="flex items-center gap-5 whitespace-nowrap shrink-0">
              <button
                type="button"
                onClick={() => navigate('tracking')}
                className={`text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  view === 'tracking'
                    ? 'text-primary underline underline-offset-4'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                پیگیری سفارش
              </button>
              <button
                type="button"
                onClick={() => navigate('admin', { adminSection: 'dashboard' })}
                className="text-[12px] font-semibold text-primary hover:text-secondary transition-colors whitespace-nowrap cursor-pointer"
              >
                پنل مدیریت
              </button>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
