import { useMarket } from '../context/MarketContext';

export function StoreFooter() {
  const { navigate } = useMarket();

  return (
    <footer className="bg-primary text-on-primary pt-8 pb-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-primary-container">
        <div className="flex flex-col gap-2.5">
          <span className="text-[18px] font-bold text-on-primary">مارکت‌پلاس</span>
          <p className="text-[12px] leading-5 text-on-primary-container">
            فروشگاه آنلاین تخصصی کالاهای دیجیتال، خانگی و پلتفرم آموزش مهارت‌های کاربردی با تجربه
            خرید ساده و مطمئن.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-[14px] font-semibold text-on-primary mb-1">راهنمای خرید</h3>
          <button
            type="button"
            onClick={() => navigate('cart')}
            className="text-start text-[12px] text-on-primary-container hover:text-on-primary transition-colors cursor-pointer"
          >
            نحوه ثبت سفارش
          </button>
          <button
            type="button"
            onClick={() => navigate('tracking')}
            className="text-start text-[12px] text-on-primary-container hover:text-on-primary transition-colors cursor-pointer"
          >
            رویه ارسال و تحویل
          </button>
          <button
            type="button"
            onClick={() => navigate('tracking')}
            className="text-start text-[12px] text-on-primary-container hover:text-on-primary transition-colors cursor-pointer"
          >
            شرایط بازگشت کالا
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-[14px] font-semibold text-on-primary mb-1">بخش‌های پلتفرم</h3>
          <button
            type="button"
            onClick={() => navigate('learning')}
            className="text-start text-[12px] text-on-primary-container hover:text-on-primary transition-colors cursor-pointer"
          >
            آکادمی و دوره‌های آموزشی
          </button>
          <button
            type="button"
            onClick={() => navigate('tracking')}
            className="text-start text-[12px] text-on-primary-container hover:text-on-primary transition-colors cursor-pointer"
          >
            پنل کاربری مشتری
          </button>
          <button
            type="button"
            onClick={() => navigate('admin', { adminSection: 'dashboard' })}
            className="text-start text-[12px] text-on-primary-container hover:text-on-primary transition-colors cursor-pointer"
          >
            پنل مدیریت فروشگاه
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-[14px] font-semibold text-on-primary mb-1">تماس با ما</h3>
          <p className="text-[12px] text-on-primary-container">
            تهران، خیابان ولیعصر، برج فناوری، طبقه ۴
          </p>
          <p className="text-[12px] text-on-primary-container tabular-nums">
            تلفن: ۰۲۱-۹۱۰۰۴۵۰۰
          </p>
          <p className="text-[12px] text-on-primary-container">ایمیل: support@marketplus.ir</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 lg:px-6 pt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-on-primary-container">
        <span>© ۱۴۰۵ تمامی حقوق برای فروشگاه اینترنتی مارکت‌پلاس محفوظ است.</span>
        <span>نماد اعتماد الکترونیکی • پرداخت امن شاپرک</span>
      </div>
    </footer>
  );
}
