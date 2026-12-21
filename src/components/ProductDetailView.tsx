import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  Heart,
  Package,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import { useMarket } from '../context/MarketContext';
import { formatCount, formatToman, toPersianDigits } from '../utils/format';
import { ProductCard } from './ProductCard';
import { SafeImage } from './SafeImage';

const GALLERY_VIEWS = [
  { id: 'front', label: 'نمای روبه‌رو', imgClass: 'object-cover scale-100' },
  { id: 'side', label: 'نمای نزدیک', imgClass: 'object-cover scale-125 origin-center' },
  { id: 'detail', label: 'جزئیات بدنه', imgClass: 'object-cover scale-110 brightness-95' },
  { id: 'box', label: 'نمای زاویه‌دار', imgClass: 'object-cover scale-105 contrast-105' },
];

export function ProductDetailView() {
  const {
    products,
    selectedProductId,
    navigate,
    addToCart,
    wishlist,
    toggleWishlist,
    reviews,
    questions,
    submitReview,
    submitQuestion,
  } = useMarket();

  const product = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? products[0],
    [products, selectedProductId],
  );

  const [activeThumb, setActiveThumb] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product?.colors[0]?.name ?? '');
  const [selectedWarranty, setSelectedWarranty] = useState(product?.warranties[0] ?? '');
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'reviews' | 'qa'>('desc');

  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const [questionAuthor, setQuestionAuthor] = useState('');
  const [questionText, setQuestionText] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0]?.name ?? 'استاندارد');
      setSelectedWarranty(product.warranties[0] ?? 'گارانتی ۱۸ ماهه مارکت‌پلاس');
      setActiveThumb(0);
      setActiveTab('desc');
    }
  }, [product?.id]);

  if (!product) return null;

  const isSaved = wishlist.includes(product.id);
  const discountAmount = product.originalPrice ? product.originalPrice - product.price : 0;

  const approvedReviews = reviews.filter(
    (r) => r.productId === product.id && r.status === 'approved',
  );
  const productQuestions = questions.filter((q) => q.productId === product.id);
  const relatedProducts = products.filter((p) => p.id !== product.id).slice(0, 4);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    submitReview(product.id, reviewAuthor, reviewRating, reviewText);
    setReviewAuthor('');
    setReviewText('');
    setReviewRating(5);
  };

  const handleQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    submitQuestion(product.id, questionAuthor, questionText);
    setQuestionAuthor('');
    setQuestionText('');
  };

  const jumpToTab = (tab: 'reviews' | 'qa') => {
    setActiveTab(tab);
    document.getElementById('pdp-tabs')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-6">
      {/* Breadcrumb */}
      <nav
        aria-label="مسیر صفحه"
        className="flex flex-wrap items-center gap-1.5 text-[12px] text-on-surface-variant mb-6"
      >
        <button
          type="button"
          onClick={() => navigate('home')}
          className="hover:text-primary cursor-pointer"
        >
          فروشگاه
        </button>
        <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <button
          type="button"
          onClick={() => navigate('home', { category: product.categoryId })}
          className="hover:text-primary cursor-pointer"
        >
          {product.categoryName}
        </button>
        <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="text-on-surface font-semibold">{product.shortName}</span>
      </nav>

      {/* Main Product Card */}
      <section className="bg-surface-container-lowest rounded-[20px] border border-outline-variant shadow-md p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
        {/* Gallery */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="relative rounded-[20px] bg-surface-container-low border border-outline-variant shadow-sm overflow-hidden h-80 sm:h-96">
            <SafeImage
              src={product.image}
              alt={product.name}
              className={`w-full h-full transition-transform duration-300 ${GALLERY_VIEWS[activeThumb].imgClass}`}
            />
            {product.discountPercent && product.discountPercent > 0 && (
              <span className="absolute top-3 start-3 px-3.5 py-1 rounded-full bg-error text-on-error shadow-sm text-[12px] font-semibold tabular-nums">
                {toPersianDigits(product.discountPercent)}٪ تخفیف ویژه
              </span>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2">
            {GALLERY_VIEWS.map((view, idx) => (
              <button
                key={view.id}
                type="button"
                onClick={() => setActiveThumb(idx)}
                aria-label={view.label}
                className={`rounded-[12px] overflow-hidden h-20 bg-surface-container-low transition-all cursor-pointer ${
                  activeThumb === idx
                    ? 'border-2 border-secondary shadow-sm opacity-100'
                    : 'border border-outline-variant opacity-75 hover:opacity-100 hover:border-primary'
                }`}
              >
                <SafeImage
                  src={product.image}
                  alt={view.label}
                  className={`w-full h-full ${view.imgClass}`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Info & Purchase Controls */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-secondary">
                برند: {product.brand}
              </span>
              <span className="font-mono text-[12px] text-on-surface-variant bg-surface-container-low px-2.5 py-0.5 rounded-[6px] tabular-nums">
                {product.sku}
              </span>
            </div>

            <h1 className="text-[24px] lg:text-[28px] leading-[1.35] font-bold text-primary text-balance">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-[13px]">
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-warning fill-warning" aria-hidden="true" />
                <span className="font-semibold text-on-surface tabular-nums">
                  {toPersianDigits(product.rating.toFixed(1))}
                </span>
                <span className="text-on-surface-variant tabular-nums">
                  ({formatCount(product.reviewCount)} دیدگاه ثبت‌شده)
                </span>
              </div>
              <span className="text-outline-variant">|</span>
              <button
                type="button"
                onClick={() => jumpToTab('qa')}
                className="text-secondary hover:underline tabular-nums cursor-pointer"
              >
                {formatCount(product.qaCount)} پرسش و پاسخ
              </button>
            </div>

            {/* Price & Stock Box */}
            <div className="bg-gradient-to-l from-surface-container-low to-surface-container rounded-[16px] border border-outline-variant p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                {product.originalPrice && (
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] text-on-surface-variant line-through tabular-nums">
                      {formatToman(product.originalPrice)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container text-[11px] font-semibold tabular-nums">
                      {formatToman(discountAmount)} تخفیف
                    </span>
                  </div>
                )}
                <span className="text-[26px] font-bold text-primary tabular-nums">
                  {formatToman(product.price)}
                </span>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full shadow-sm text-[12px] font-semibold ${
                  product.stock > 5
                    ? 'bg-success-container text-on-success-container'
                    : product.stock > 0
                      ? 'bg-warning-container text-on-warning-container'
                      : 'bg-error-container text-on-error-container'
                }`}
              >
                <Package className="w-4 h-4" aria-hidden="true" />
                <span>
                  {product.stock > 5
                    ? 'موجود در انبار مارکت‌پلاس'
                    : product.stock > 0
                      ? `تنها ${formatCount(product.stock)} عدد باقی مانده`
                      : 'ناموجود'}
                </span>
              </span>
            </div>

            {/* Color Selector */}
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-semibold text-on-surface">
                انتخاب رنگ: <strong className="text-primary">{selectedColor}</strong>
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {product.colors.map((c) => {
                  const active = selectedColor === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] bg-surface-container-lowest text-on-surface text-[12px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-2 border-secondary'
                          : 'border border-outline-variant hover:border-primary'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border border-outline-variant ${c.swatchClass}`}
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Warranty Selector */}
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-semibold text-on-surface">انتخاب گارانتی:</span>
              <div className="flex flex-wrap items-center gap-2">
                {product.warranties.map((w) => {
                  const active = selectedWarranty === w;
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setSelectedWarranty(w)}
                      className={`px-3.5 py-2 rounded-[10px] bg-surface-container-lowest text-[12px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-2 border-secondary text-on-surface'
                          : 'border border-outline-variant text-on-surface-variant hover:border-primary'
                      }`}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Delivery & CTAs */}
          <div className="flex flex-col gap-4 pt-4 border-t border-outline-variant">
            <div className="flex items-center gap-2 text-[13px] text-on-surface-variant">
              <Truck className="w-5 h-5 text-secondary shrink-0" aria-hidden="true" />
              <span>
                زمان تقریبی ارسال: <strong className="text-on-surface">{product.deliveryText}</strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() =>
                  addToCart(product.id, {
                    color: selectedColor,
                    warranty: selectedWarranty,
                    qty: 1,
                  })
                }
                className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[10px] bg-secondary text-on-secondary hover:bg-primary-container transition-colors text-[14px] font-semibold disabled:opacity-40 cursor-pointer"
              >
                <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                <span>افزودن به سبد خرید</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[10px] border transition-colors text-[14px] font-semibold cursor-pointer ${
                  isSaved
                    ? 'border-error bg-error-container/60 text-error'
                    : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <Heart
                  className="w-5 h-5"
                  fill={isSaved ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span>{isSaved ? 'در علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Product Tabs */}
      <section
        id="pdp-tabs"
        className="bg-surface-container-lowest rounded-[20px] border border-outline-variant shadow-sm overflow-hidden mb-8"
      >
        <div
          role="tablist"
          aria-label="اطلاعات تکمیلی محصول"
          className="flex items-center gap-2 border-b border-outline-variant bg-surface-container-low/60 px-6 pt-4 overflow-x-auto no-scrollbar"
        >
          {[
            { id: 'desc' as const, label: 'توضیحات' },
            { id: 'specs' as const, label: 'مشخصات فنی' },
            {
              id: 'reviews' as const,
              label: `نظرات کاربران (${formatCount(Math.max(approvedReviews.length, product.reviewCount))})`,
            },
            {
              id: 'qa' as const,
              label: `پرسش و پاسخ (${formatCount(Math.max(productQuestions.length, product.qaCount))})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 pb-3 border-b-2 text-[14px] font-semibold whitespace-nowrap transition-colors tabular-nums cursor-pointer ${
                activeTab === tab.id
                  ? 'border-secondary text-primary'
                  : 'border-transparent text-on-surface-variant hover:text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'desc' && (
            <div className="flex flex-col gap-3 max-w-prose">
              <h2 className="text-[18px] font-bold text-primary">معرفی {product.shortName}</h2>
              {product.description.map((paragraph, index) => (
                <p key={index} className="text-[14px] leading-7 text-on-surface-variant">
                  {paragraph}
                </p>
              ))}
            </div>
          )}

          {activeTab === 'specs' && (
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
              {product.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex justify-between gap-4 py-3 border-b border-outline-variant"
                >
                  <dt className="text-[14px] text-on-surface-variant">{spec.label}</dt>
                  <dd className="text-[13px] font-semibold text-on-surface text-end tabular-nums">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 flex flex-col gap-3">
                {approvedReviews.length > 0 ? (
                  approvedReviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="p-4 rounded-[12px] bg-surface-container-low border border-outline-variant flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-semibold text-on-surface">
                            {rev.author}
                          </span>
                          <span className="text-[12px] text-on-surface-variant">{rev.date}</span>
                        </div>
                        <span className="text-[11px] font-semibold bg-success-container text-on-success-container px-2.5 py-0.5 rounded-full">
                          خریدار تاییدشده
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? 'text-warning fill-warning' : 'text-outline-variant'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <p className="text-[14px] leading-6 text-on-surface-variant">{rev.text}</p>
                    </article>
                  ))
                ) : (
                  <p className="text-[14px] text-on-surface-variant">
                    هنوز دیدگاه تأییدشده‌ای برای این محصول ثبت نشده است.
                  </p>
                )}
              </div>

              <form
                onSubmit={handleReviewSubmit}
                className="lg:col-span-5 bg-surface-container-low/60 rounded-[14px] border border-outline-variant p-4 flex flex-col gap-3 h-fit"
              >
                <h3 className="text-[15px] font-bold text-primary">ثبت دیدگاه جدید</h3>
                <input
                  type="text"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="نام و نام خانوادگی"
                  className="w-full rounded-[10px] border border-outline-variant bg-surface-container-lowest px-3 py-2 text-[13px] focus:outline-none focus:border-secondary"
                />
                <div className="flex items-center gap-2 text-[13px]">
                  <span className="text-on-surface-variant">امتیاز شما:</span>
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setReviewRating(num)}
                      className="cursor-pointer"
                      aria-label={`امتیاز ${toPersianDigits(num)} از ۵`}
                    >
                      <Star
                        className={`w-4 h-4 ${
                          num <= reviewRating ? 'text-warning fill-warning' : 'text-outline-variant'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  required
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="تجربه خود از کیفیت محصول و ارسال را بنویسید..."
                  className="w-full rounded-[10px] border border-outline-variant bg-surface-container-lowest px-3 py-2 text-[13px] focus:outline-none focus:border-secondary"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-[10px] bg-secondary text-on-secondary hover:bg-primary-container text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  ارسال دیدگاه (جهت بررسی)
                </button>
              </form>
            </div>
          )}

          {activeTab === 'qa' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 flex flex-col gap-3">
                {productQuestions.length > 0 ? (
                  productQuestions.map((qa) => (
                    <div
                      key={qa.id}
                      className="p-4 rounded-[12px] bg-surface-container-low border border-outline-variant flex flex-col gap-1.5"
                    >
                      <p className="text-[14px] font-semibold text-primary">
                        پرسش: {qa.question}
                      </p>
                      <p className="text-[13px] leading-6 text-on-surface-variant">{qa.answer}</p>
                      <span className="text-[11px] text-outline mt-1">
                        {qa.author} · {qa.date}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-[14px] text-on-surface-variant">
                    هنوز پرسشی برای این کالا ثبت نشده است.
                  </p>
                )}
              </div>

              <form
                onSubmit={handleQuestionSubmit}
                className="lg:col-span-5 bg-surface-container-low/60 rounded-[14px] border border-outline-variant p-4 flex flex-col gap-3 h-fit"
              >
                <h3 className="text-[15px] font-bold text-primary">پرسش جدید بپرسید</h3>
                <input
                  type="text"
                  value={questionAuthor}
                  onChange={(e) => setQuestionAuthor(e.target.value)}
                  placeholder="نام شما (اختیاری)"
                  className="w-full rounded-[10px] border border-outline-variant bg-surface-container-lowest px-3 py-2 text-[13px] focus:outline-none focus:border-secondary"
                />
                <textarea
                  rows={3}
                  required
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="سوال خود درباره مشخصات یا سازگاری کالا را بنویسید..."
                  className="w-full rounded-[10px] border border-outline-variant bg-surface-container-lowest px-3 py-2 text-[13px] focus:outline-none focus:border-secondary"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-[10px] bg-primary-container text-on-primary-container hover:bg-primary text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  ثبت پرسش
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      <section className="mb-8">
        <h2 className="text-[22px] font-bold text-primary mb-4">محصولات مرتبط</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {relatedProducts.map((rel) => (
            <ProductCard key={rel.id} product={rel} variant="compact" />
          ))}
        </div>
      </section>
    </main>
  );
}
