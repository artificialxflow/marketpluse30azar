import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Lock,
  Minus,
  Plus,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useMarket } from '../context/MarketContext';
import { formatCount, formatToman } from '../utils/format';
import { SafeImage } from './SafeImage';

export function CartCheckoutView() {
  const {
    cart,
    products,
    coupons,
    walletBalance,
    lastCreatedOrder,
    updateCartQty,
    removeCartItem,
    clearCart,
    placeOrder,
    navigate,
  } = useMarket();

  const [step, setStep] = useState<'checkout' | 'confirmation'>('checkout');
  const [name, setName] = useState('سارا محمدی');
  const [phone, setPhone] = useState('۰۹۱۲۳۴۵۶۷۸۹');
  const [city, setCity] = useState('تهران — تهران');
  const [zip, setZip] = useState('۱۴۳۹۸۴۵۱۲۱');
  const [address, setAddress] = useState(
    'خیابان ولیعصر، بالاتر از پارک ساعی، کوچه گلستان، پلاک ۱۸، واحد ۴',
  );
  const [shippingMethod, setShippingMethod] = useState<'express' | 'post'>('express');
  const [paymentMethod, setPaymentMethod] = useState<'shaparak' | 'wallet'>('shaparak');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);
  const [couponMessage, setCouponMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [formError, setFormError] = useState(false);

  const hydratedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return { ...item, product };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [cart, products]);

  const subtotal = useMemo(
    () => hydratedItems.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0),
    [hydratedItems],
  );

  const activeCoupon = useMemo(
    () => coupons.find((c) => c.code === appliedCouponCode && c.active) ?? null,
    [coupons, appliedCouponCode],
  );

  const discount = useMemo(() => {
    if (!activeCoupon || subtotal === 0) return 0;
    const raw = Math.round((subtotal * activeCoupon.discountPercent) / 100);
    return activeCoupon.maxAmount ? Math.min(raw, activeCoupon.maxAmount) : raw;
  }, [activeCoupon, subtotal]);

  const shippingCost =
    hydratedItems.length === 0 ? 0 : shippingMethod === 'post' ? 65_000 : 0;

  const finalTotal = Math.max(0, subtotal - discount + shippingCost);

  const handleApplyCoupon = () => {
    const normalized = couponInput.trim().toUpperCase();
    const matched = coupons.find((c) => c.code === normalized && c.active);
    if (matched) {
      setAppliedCouponCode(matched.code);
      setCouponMessage({
        text: `کد تخفیف ${formatCount(matched.discountPercent)} درصدی با موفقیت اعمال شد.`,
        ok: true,
      });
    } else {
      setAppliedCouponCode(null);
      setCouponMessage({
        text: 'کد تخفیف معتبر یا فعال نیست. کد نمونه: MARKET10',
        ok: false,
      });
    }
  };

  const handleSubmitOrder = () => {
    if (hydratedItems.length === 0) return;
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setFormError(true);
      return;
    }
    setFormError(false);
    placeOrder({
      customerName: name.trim(),
      phone: phone.trim(),
      city,
      zip: zip.trim(),
      address: address.trim(),
      subtotal,
      discount,
      shippingCost,
      total: finalTotal,
      paymentMethod,
      shippingMethod,
    });
    setStep('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-6">
      {/* Header & Step Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-[26px] lg:text-[28px] font-bold text-primary">
            سبد خرید و تسویه‌حساب
          </h1>
          <p className="text-[14px] text-on-surface-variant">
            اقلام سفارش خود را بررسی کرده و نشانی و روش پرداخت را انتخاب کنید.
          </p>
        </div>

        <ol className="flex items-center gap-2 bg-surface-container-lowest border border-outline-variant shadow-sm rounded-[14px] px-4 py-2.5">
          <li className="flex items-center gap-1.5 text-secondary">
            <span className="w-6 h-6 rounded-full bg-secondary text-on-secondary inline-flex items-center justify-center text-[12px] font-semibold tabular-nums">
              ۱
            </span>
            <span className="text-[12px] font-semibold whitespace-nowrap">سبد خرید و ارسال</span>
          </li>
          <ChevronLeft className="w-4 h-4 text-on-surface-variant shrink-0" aria-hidden="true" />
          <li
            className={`flex items-center gap-1.5 ${
              step === 'confirmation' ? 'text-secondary' : 'text-on-surface-variant'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-[12px] font-semibold tabular-nums ${
                step === 'confirmation'
                  ? 'bg-secondary text-on-secondary'
                  : 'bg-surface-container text-on-surface-variant'
              }`}
            >
              ۲
            </span>
            <span className="text-[12px] font-semibold whitespace-nowrap">تأیید سفارش</span>
          </li>
        </ol>
      </div>

      {step === 'checkout' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Column */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Cart Items List */}
            <section className="bg-surface-container-lowest rounded-[20px] border border-outline-variant shadow-sm p-6">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-outline-variant">
                <h2 className="text-[18px] font-bold text-primary">
                  اقلام سبد خرید (
                  <span className="tabular-nums">{formatCount(hydratedItems.length)}</span> کالا)
                </h2>
                {hydratedItems.length > 0 && (
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-[12px] font-semibold text-error hover:underline cursor-pointer"
                  >
                    حذف همه اقلام
                  </button>
                )}
              </div>

              {hydratedItems.length > 0 ? (
                <div className="flex flex-col divide-y divide-outline-variant">
                  {hydratedItems.map(({ product, quantity, selectedColor, selectedWarranty }) => (
                    <article
                      key={product.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <button
                          type="button"
                          onClick={() => navigate('product', { productId: product.id })}
                          className="w-20 h-20 rounded-[12px] overflow-hidden bg-surface-container-low border border-outline-variant shrink-0 cursor-pointer"
                        >
                          <SafeImage
                            src={product.image}
                            alt={product.shortName}
                            className="w-full h-full object-cover"
                          />
                        </button>
                        <div className="flex flex-col gap-1 min-w-0">
                          <button
                            type="button"
                            onClick={() => navigate('product', { productId: product.id })}
                            className="text-[15px] font-semibold text-on-surface hover:text-secondary text-start truncate cursor-pointer"
                          >
                            {product.shortName}
                          </button>
                          <span className="text-[12px] text-on-surface-variant">
                            رنگ: {selectedColor} • {selectedWarranty}
                          </span>
                          <span className="text-[12px] font-medium text-success">
                            موجود و آماده ارسال امروز
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        <div className="inline-flex items-center border border-outline-variant rounded-[10px] bg-surface-container-low">
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, 1)}
                            aria-label="افزایش تعداد"
                            className="w-9 h-9 inline-flex items-center justify-center text-on-surface hover:bg-surface-container rounded-s-[10px] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-[13px] font-semibold tabular-nums">
                            {formatCount(quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, -1)}
                            aria-label="کاهش تعداد"
                            className="w-9 h-9 inline-flex items-center justify-center text-on-surface hover:bg-surface-container rounded-e-[10px] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="text-[15px] font-bold text-primary tabular-nums whitespace-nowrap min-w-[116px] text-end">
                          {formatToman(product.price * quantity)}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeCartItem(product.id)}
                          aria-label={`حذف ${product.shortName} از سبد`}
                          className="w-9 h-9 rounded-[8px] inline-flex items-center justify-center text-on-surface-variant hover:text-error hover:bg-error-container transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="py-10 flex flex-col items-center text-center gap-3">
                  <span className="w-16 h-16 rounded-full bg-surface-container text-primary inline-flex items-center justify-center">
                    <ShoppingBag className="w-7 h-7" aria-hidden="true" />
                  </span>
                  <h3 className="text-[18px] font-semibold text-primary">
                    سبد خرید شما در حال حاضر خالی است
                  </h3>
                  <p className="text-[14px] text-on-surface-variant max-w-md">
                    می‌توانید برای مشاهده محصولات پرفروش و پیشنهادهای ویژه امروز به صفحه اصلی
                    فروشگاه برگردید.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('home')}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[10px] bg-secondary text-on-secondary hover:bg-primary-container text-[14px] font-semibold cursor-pointer"
                  >
                    مشاهده محصولات فروشگاه
                  </button>
                </div>
              )}
            </section>

            {/* Recipient Form */}
            <section className="bg-surface-container-lowest rounded-[20px] border border-outline-variant p-6">
              <h2 className="text-[18px] font-bold text-primary mb-4 pb-3 border-b border-outline-variant">
                اطلاعات گیرنده و نشانی تحویل
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-on-surface">
                    نام و نام خانوادگی گیرنده
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثلاً: سارا محمدی"
                    className="w-full rounded-[10px] border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-[14px] text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary-container/40 focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-on-surface">شماره موبایل</span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                    className="w-full rounded-[10px] border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-[14px] text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary-container/40 focus:outline-none tabular-nums"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-on-surface">استان و شهر</span>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-[10px] border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-[14px] text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary-container/40 focus:outline-none"
                  >
                    <option>تهران — تهران</option>
                    <option>اصفهان — اصفهان</option>
                    <option>فارس — شیراز</option>
                    <option>خراسان رضوی — مشهد</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-on-surface">کد پستی ۱۰ رقمی</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    placeholder="مثلاً: ۱۴۳۹۸۴۵۱۲۱"
                    className="w-full rounded-[10px] border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-[14px] text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary-container/40 focus:outline-none tabular-nums"
                  />
                </label>

                <label className="md:col-span-2 flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-on-surface">نشانی دقیق پستی</span>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-[10px] border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-[14px] text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary-container/40 focus:outline-none"
                  />
                </label>
              </div>

              {formError && (
                <p role="alert" className="mt-3 text-[12px] text-error flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>لطفاً نام گیرنده، شماره موبایل و نشانی دقیق را تکمیل کنید.</span>
                </p>
              )}
            </section>

            {/* Shipping & Payment Methods */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-surface-container-lowest rounded-[20px] border border-outline-variant p-6 flex flex-col gap-3">
                <h2 className="text-[18px] font-bold text-primary">انتخاب روش ارسال</h2>

                <label
                  className={`flex items-start gap-3 p-4 rounded-[12px] cursor-pointer transition-colors ${
                    shippingMethod === 'express'
                      ? 'border-2 border-secondary bg-surface-container-low'
                      : 'border border-outline-variant bg-surface-container-lowest hover:border-primary'
                  }`}
                >
                  <input
                    type="radio"
                    name="shipping"
                    checked={shippingMethod === 'express'}
                    onChange={() => setShippingMethod('express')}
                    className="mt-1 accent-secondary"
                  />
                  <div className="flex-1 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-on-surface">
                        ارسال اکسپرس مارکت‌پلاس
                      </span>
                      <span className="text-[11px] font-semibold bg-success-container text-on-success-container px-2.5 py-0.5 rounded-full">
                        رایگان
                      </span>
                    </div>
                    <span className="text-[12px] text-on-surface-variant">
                      تحویل امروز (بازه ۱۵ تا ۲۱) در تهران
                    </span>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-4 rounded-[12px] cursor-pointer transition-colors ${
                    shippingMethod === 'post'
                      ? 'border-2 border-secondary bg-surface-container-low'
                      : 'border border-outline-variant bg-surface-container-lowest hover:border-primary'
                  }`}
                >
                  <input
                    type="radio"
                    name="shipping"
                    checked={shippingMethod === 'post'}
                    onChange={() => setShippingMethod('post')}
                    className="mt-1 accent-secondary"
                  />
                  <div className="flex-1 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-on-surface">
                        پست پیشتاز سراسری
                      </span>
                      <span className="text-[12px] font-semibold text-primary tabular-nums">
                        ۶۵,۰۰۰ تومان
                      </span>
                    </div>
                    <span className="text-[12px] text-on-surface-variant">
                      تحویل ۲ تا ۴ روز کاری به سراسر کشور
                    </span>
                  </div>
                </label>
              </div>

              <div className="bg-surface-container-lowest rounded-[20px] border border-outline-variant p-6 flex flex-col gap-3">
                <h2 className="text-[18px] font-bold text-primary">انتخاب روش پرداخت</h2>

                <label
                  className={`flex items-start gap-3 p-4 rounded-[12px] cursor-pointer transition-colors ${
                    paymentMethod === 'shaparak'
                      ? 'border-2 border-secondary bg-surface-container-low'
                      : 'border border-outline-variant bg-surface-container-lowest hover:border-primary'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'shaparak'}
                    onChange={() => setPaymentMethod('shaparak')}
                    className="mt-1 accent-secondary"
                  />
                  <div className="flex-1 flex flex-col gap-1">
                    <span className="text-[14px] font-semibold text-on-surface">
                      پرداخت اینترنتی امن (شاپرک)
                    </span>
                    <span className="text-[12px] text-on-surface-variant">
                      با کلیه کارت‌های عضو شبکه شتاب
                    </span>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-4 rounded-[12px] cursor-pointer transition-colors ${
                    paymentMethod === 'wallet'
                      ? 'border-2 border-secondary bg-surface-container-low'
                      : 'border border-outline-variant bg-surface-container-lowest hover:border-primary'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'wallet'}
                    onChange={() => setPaymentMethod('wallet')}
                    className="mt-1 accent-secondary"
                  />
                  <div className="flex-1 flex flex-col gap-1">
                    <span className="text-[14px] font-semibold text-on-surface">
                      کیف پول و اعتبار مارکت‌پلاس
                    </span>
                    <span className="text-[12px] text-on-surface-variant tabular-nums">
                      موجودی فعلی: {formatToman(walletBalance)}
                    </span>
                  </div>
                </label>
              </div>
            </section>
          </div>

          {/* Sticky Summary Sidebar */}
          <aside className="lg:col-span-4 bg-surface-container-lowest rounded-[20px] border border-outline-variant shadow-md p-6 flex flex-col gap-4 lg:sticky lg:top-28">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <h2 className="text-[18px] font-bold text-primary">خلاصه سفارش</h2>
              <span className="w-8 h-8 rounded-[10px] bg-surface-container text-primary inline-flex items-center justify-center">
                <ReceiptText className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>

            {/* Coupon Box */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="coupon-input" className="text-[12px] font-semibold text-on-surface">
                کد تخفیف دارید؟
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="coupon-input"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="مثلاً: MARKET10"
                  className="flex-1 min-w-0 rounded-[10px] border border-outline-variant bg-surface-container-low px-3.5 py-2 text-[14px] text-on-surface placeholder:text-on-surface-variant focus:bg-surface-container-lowest focus:border-secondary focus:ring-2 focus:ring-secondary-container/40 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded-[10px] bg-primary-container text-on-primary-container hover:bg-primary text-[12px] font-semibold transition-colors shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
                >
                  اعمال
                </button>
              </div>
              {couponMessage && (
                <span className={`text-[12px] ${couponMessage.ok ? 'text-success' : 'text-error'}`}>
                  {couponMessage.text}
                </span>
              )}
            </div>

            <dl className="flex flex-col gap-2.5 py-4 border-y border-outline-variant text-[14px]">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-on-surface-variant">جمع قیمت کالاها</dt>
                <dd className="font-semibold text-on-surface tabular-nums whitespace-nowrap">
                  {formatToman(subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-on-surface-variant">تخفیف کد هدیه</dt>
                <dd className="font-semibold text-success tabular-nums whitespace-nowrap">
                  {discount > 0 ? `-${formatToman(discount)}` : '۰ تومان'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-on-surface-variant">هزینه ارسال</dt>
                <dd className="font-semibold text-success tabular-nums whitespace-nowrap">
                  {shippingCost === 0 ? 'رایگان' : formatToman(shippingCost)}
                </dd>
              </div>
            </dl>

            <div className="flex items-center justify-between gap-2 bg-surface-container-low rounded-[14px] p-4">
              <span className="text-[15px] font-semibold text-primary whitespace-nowrap">
                مبلغ قابل پرداخت
              </span>
              <span className="text-[18px] font-bold text-primary tabular-nums whitespace-nowrap">
                {formatToman(finalTotal)}
              </span>
            </div>

            <button
              type="button"
              disabled={hydratedItems.length === 0}
              onClick={handleSubmitOrder}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[10px] bg-secondary text-on-secondary hover:bg-primary-container shadow-sm transition-colors text-[14px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>پرداخت و ثبت نهایی سفارش</span>
            </button>

            <div className="flex items-center gap-1.5 text-[12px] text-on-surface-variant justify-center">
              <ShieldCheck className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
              <span>تضمین امنیت پرداخت و ۷ روز مهلت بازگشت</span>
            </div>
          </aside>
        </div>
      ) : (
        /* Order Confirmation State */
        <section className="max-w-2xl mx-auto bg-surface-container-lowest rounded-[20px] border border-outline-variant p-8 text-center flex flex-col items-center gap-5">
          <span className="w-16 h-16 rounded-full bg-success-container text-on-success-container inline-flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </span>

          <h2 className="text-[26px] font-bold text-primary">سفارش شما با موفقیت ثبت شد!</h2>
          <p className="text-[14px] text-on-surface-variant max-w-md">
            سفارش شما در صف پردازش انبار مارکت‌پلاس قرار گرفت و پیامک جزئیات برای شما ارسال شد.
          </p>

          <div className="w-full bg-surface-container-low rounded-[16px] border border-outline-variant p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-start">
            <div>
              <span className="text-[12px] text-on-surface-variant block">شماره سفارش</span>
              <span className="font-mono text-[14px] font-semibold text-primary tabular-nums">
                {lastCreatedOrder?.id ?? 'MP-1405-9124'}
              </span>
            </div>
            <div>
              <span className="text-[12px] text-on-surface-variant block">مبلغ پرداخت‌شده</span>
              <span className="text-[14px] font-semibold text-on-surface tabular-nums">
                {formatToman(lastCreatedOrder?.total ?? finalTotal)}
              </span>
            </div>
            <div>
              <span className="text-[12px] text-on-surface-variant block">زمان تحویل تخمینی</span>
              <span className="text-[14px] font-semibold text-secondary">
                {lastCreatedOrder?.shippingMethod === 'post'
                  ? '۲ تا ۴ روز کاری'
                  : 'امروز، بازه ۱۵ تا ۲۱'}
              </span>
            </div>
          </div>

          <div className="w-full text-start bg-surface-container-lowest border border-outline-variant rounded-[14px] p-4 flex flex-col gap-1.5">
            <span className="text-[14px] font-semibold text-primary">مراحل بعدی:</span>
            <span className="text-[12px] text-on-surface-variant">
              ۱. بسته‌بندی و کنترل کیفیت کالا در انبار مرکزی
            </span>
            <span className="text-[12px] text-on-surface-variant">
              ۲. تحویل به پیک اکسپرس و ارسال کد رهگیری پیامکی
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('tracking')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[10px] bg-secondary text-on-secondary hover:bg-primary-container text-[14px] font-semibold cursor-pointer"
            >
              پیگیری وضعیت سفارش
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[10px] border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low text-[14px] font-semibold cursor-pointer"
            >
              بازگشت به فروشگاه
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
