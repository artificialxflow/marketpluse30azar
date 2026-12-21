import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Heart,
  Package,
  Search,
  Truck,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useMarket } from '../context/MarketContext';
import { OrderStatus } from '../types/market';
import { formatCount, formatToman } from '../utils/format';

const STEPS: OrderStatus[] = ['در حال پردازش', 'ارسال‌شده', 'تحویل‌شده'];

export function TrackingView() {
  const { orders, wishlist, walletBalance, navigate, products, addToCart } = useMarket();
  const [lookupCode, setLookupCode] = useState('');

  const filteredOrders = useMemo(() => {
    const q = lookupCode.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.includes(q),
    );
  }, [orders, lookupCode]);

  const savedProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist],
  );

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-8 flex flex-col gap-6">
      {/* Header & Account Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 bg-surface-container-lowest rounded-[20px] border border-outline-variant p-6 flex flex-col justify-between gap-4">
          <div>
            <h1 className="text-[26px] font-bold text-primary">حساب کاربری و پیگیری سفارش</h1>
            <p className="text-[14px] text-on-surface-variant mt-1">
              وضعیت لحظه‌ای سفارش‌ها، اعتبار کیف پول و کالاهای ذخیره‌شده خود را مشاهده کنید.
            </p>
          </div>

          <div className="relative max-w-md">
            <Search
              className="w-4 h-4 text-on-surface-variant absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={lookupCode}
              onChange={(e) => setLookupCode(e.target.value)}
              placeholder="کد سفارش (مثلاً MP-1405-9124) یا نام گیرنده..."
              className="w-full rounded-[10px] border border-outline-variant bg-surface-container-low ps-10 pe-4 py-2.5 text-[13px] focus:outline-none focus:border-secondary focus:bg-surface-container-lowest"
            />
          </div>
        </div>

        <div className="lg:col-span-4 bg-gradient-to-bl from-primary to-primary-container text-on-primary rounded-[20px] p-6 flex flex-col justify-between gap-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-on-primary-container">کیف پول مارکت‌پلاس</span>
            <Wallet className="w-5 h-5 text-secondary-container" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[24px] font-extrabold tabular-nums">
              {formatToman(walletBalance)}
            </p>
            <p className="text-[12px] text-on-primary-container mt-1">
              {formatCount(orders.length)} سفارش ثبت‌شده • {formatCount(wishlist.length)} کالای
              ذخیره‌شده
            </p>
          </div>
        </div>
      </section>

      {/* Orders Timeline List */}
      <section className="flex flex-col gap-4">
        <h2 className="text-[20px] font-bold text-primary">سفارش‌های شما</h2>

        {filteredOrders.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-[16px] border border-outline-variant p-8 text-center text-[14px] text-on-surface-variant">
            سفارشی با کد یا نام واردشده یافت نشد.
          </div>
        ) : (
          filteredOrders.map((order) => {
            const activeStepIndex = STEPS.indexOf(order.status);
            const isCancelled = order.status === 'لغوشده';

            return (
              <article
                key={order.id}
                className="bg-surface-container-lowest rounded-[16px] border border-outline-variant p-6 flex flex-col gap-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline-variant">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-[14px] font-semibold text-primary tabular-nums">
                      {order.id}
                    </span>
                    <span className="text-[13px] text-on-surface-variant">
                      {order.customerName} · {order.date}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold ${
                      order.status === 'تحویل‌شده'
                        ? 'bg-success-container text-on-success-container'
                        : order.status === 'ارسال‌شده'
                          ? 'bg-info-container text-on-info-container'
                          : isCancelled
                            ? 'bg-error-container text-on-error-container'
                            : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    {isCancelled ? (
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                    ) : order.status === 'تحویل‌شده' ? (
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    ) : order.status === 'ارسال‌شده' ? (
                      <Truck className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Clock className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{order.status}</span>
                  </span>
                </div>

                {/* Progress Steps */}
                {!isCancelled && (
                  <div className="grid grid-cols-3 gap-2">
                    {STEPS.map((st, idx) => {
                      const done = idx <= activeStepIndex;
                      return (
                        <div key={st} className="flex flex-col gap-2">
                          <div
                            className={`h-2 rounded-full ${
                              done ? 'bg-secondary' : 'bg-surface-container-highest'
                            }`}
                          />
                          <span
                            className={`text-[12px] font-semibold ${
                              done ? 'text-primary' : 'text-on-surface-variant'
                            }`}
                          >
                            {st}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 text-[13px]">
                  <div className="flex flex-col gap-1">
                    <span className="text-on-surface-variant flex items-center gap-1.5">
                      <Package className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                      <span>
                        {order.items
                          .map((i) => `${i.name} (${formatCount(i.quantity)} عدد)`)
                          .join(' • ')}
                      </span>
                    </span>
                    <span className="text-[12px] text-outline">نشانی: {order.city}</span>
                  </div>
                  <span className="text-[16px] font-bold text-primary tabular-nums whitespace-nowrap">
                    {formatToman(order.total)}
                  </span>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Saved Items Quick Access */}
      {savedProducts.length > 0 && (
        <section className="bg-surface-container-lowest rounded-[16px] border border-outline-variant p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-error" fill="currentColor" aria-hidden="true" />
            <h2 className="text-[18px] font-bold text-primary">کالاهای ذخیره‌شده شما</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {savedProducts.map((prod) => (
              <div
                key={prod.id}
                className="p-3.5 rounded-[12px] border border-outline-variant bg-surface-container-low flex flex-col justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: prod.id })}
                  className="text-start text-[13px] font-semibold text-on-surface hover:text-primary cursor-pointer"
                >
                  {prod.shortName}
                </button>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-bold text-primary tabular-nums">
                    {formatToman(prod.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => addToCart(prod.id)}
                    className="px-3 py-1 rounded-[8px] bg-secondary text-on-secondary text-[11px] font-semibold cursor-pointer"
                  >
                    افزودن
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
