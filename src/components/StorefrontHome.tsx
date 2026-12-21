import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  ChevronLeft,
  Coffee,
  GraduationCap,
  Headphones,
  Headset,
  Keyboard,
  Laptop,
  RotateCcw,
  ShieldCheck,
  Tag,
  Truck,
  Watch,
  Zap,
} from 'lucide-react';
import {
  HERO_BANNER_IMAGE,
  INITIAL_CATEGORIES,
  STORE_TESTIMONIALS,
} from '../data/initialData';
import { useMarket } from '../context/MarketContext';
import { CategoryItem } from '../types/market';
import { formatCount, toPersianDigits } from '../utils/format';
import { ProductCard } from './ProductCard';
import { SafeImage } from './SafeImage';

function CategoryIcon({ icon }: { icon: CategoryItem['icon'] }) {
  switch (icon) {
    case 'headphones':
      return <Headphones className="w-6 h-6" aria-hidden="true" />;
    case 'laptop':
      return <Laptop className="w-6 h-6" aria-hidden="true" />;
    case 'watch':
      return <Watch className="w-6 h-6" aria-hidden="true" />;
    case 'keyboard':
      return <Keyboard className="w-6 h-6" aria-hidden="true" />;
    case 'coffee':
      return <Coffee className="w-6 h-6" aria-hidden="true" />;
    case 'school':
      return <GraduationCap className="w-6 h-6" aria-hidden="true" />;
  }
}

export function StorefrontHome() {
  const {
    products,
    navigate,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
  } = useMarket();

  const [catalogTab, setCatalogTab] = useState<'bestsellers' | 'newest'>('bestsellers');
  const [remainingSeconds, setRemainingSeconds] = useState(4 * 3600 + 28 * 60 + 15);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 4 * 3600 + 28 * 60 + 15));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const formattedTimer = useMemo(() => {
    const h = String(Math.floor(remainingSeconds / 3600)).padStart(2, '0');
    const m = String(Math.floor((remainingSeconds % 3600) / 60)).padStart(2, '0');
    const s = String(remainingSeconds % 60).padStart(2, '0');
    return toPersianDigits(`${h}:${m}:${s}`);
  }, [remainingSeconds]);

  const offerProducts = useMemo(() => {
    return products.filter((p) => p.featuredOffer || (p.discountPercent ?? 0) > 0).slice(0, 4);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = [...products];

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.categoryId === selectedCategory);
    }

    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.shortDesc.toLowerCase().includes(q),
      );
    }

    if (catalogTab === 'newest') {
      list.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)) || b.rating - a.rating);
    } else {
      list.sort((a, b) => b.soldCount - a.soldCount);
    }

    return list;
  }, [products, selectedCategory, searchQuery, catalogTab]);

  const activeCategoryName = useMemo(() => {
    if (selectedCategory === 'all') return null;
    return INITIAL_CATEGORIES.find((c) => c.id === selectedCategory)?.name ?? null;
  }, [selectedCategory]);

  const handleCategoryClick = (cat: CategoryItem) => {
    if (cat.isLearning) {
      navigate('learning');
      return;
    }
    setSelectedCategory(cat.id);
    document.getElementById('bestsellers')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col">
      {/* Hero Banner */}
      <section className="max-w-7xl w-full mx-auto px-4 lg:px-6 pt-6 pb-4">
        <div className="bg-gradient-to-bl from-surface-container-lowest via-surface-container-low to-surface-container rounded-[20px] border border-outline-variant shadow-md overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-6 lg:p-10 flex flex-col justify-center items-start gap-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold shadow-sm">
              <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>جشنواره فناوری و مهارت پاییزه</span>
            </span>

            <h1 className="text-[28px] lg:text-[40px] leading-[1.3] font-extrabold text-primary text-balance">
              خرید مطمئن تجهیزات دیجیتال و یادگیری مهارت‌های روز
            </h1>

            <p className="text-[15px] lg:text-[16px] leading-7 text-on-surface-variant max-w-prose">
              جدیدترین هدفون‌ها، لپ‌تاپ‌ها و لوازم هوشمند را با ضمانت اصالت و ارسال سریع تهیه کنید و
              هم‌زمان از دوره‌های آموزشی تخصصی بهره‌مند شوید.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('bestsellers')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] bg-secondary text-on-secondary hover:bg-primary-container shadow-sm transition-colors text-[14px] font-semibold whitespace-nowrap cursor-pointer"
              >
                <span>مشاهده محصولات</span>
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigate('learning')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container shadow-sm transition-colors text-[14px] font-semibold whitespace-nowrap cursor-pointer"
              >
                <span>کاوش در آموزش‌ها</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 p-4 lg:p-6 flex items-stretch">
            <div className="w-full min-h-[260px] lg:min-h-[360px] rounded-[16px] overflow-hidden shadow-sm border border-outline-variant bg-surface-container-lowest">
              <SafeImage
                src={HERO_BANNER_IMAGE}
                alt="محصولات دیجیتال برگزیده مارکت‌پلاس شامل هدفون، ساعت هوشمند و لپ‌تاپ"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section id="categories" className="max-w-7xl w-full mx-auto px-4 lg:px-6 py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[22px] font-bold text-primary">دسته‌بندی‌های محبوب</h2>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
              document.getElementById('bestsellers')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="text-[14px] font-semibold text-secondary hover:text-primary inline-flex items-center gap-1 cursor-pointer"
          >
            <span>مشاهده همه</span>
            <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-stretch">
          {INITIAL_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className={`rounded-[16px] border p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 flex flex-col items-center text-center gap-2 transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-surface-container border-secondary'
                    : 'bg-surface-container-lowest border-outline-variant hover:border-secondary'
                }`}
              >
                <span
                  className={`w-12 h-12 rounded-[14px] inline-flex items-center justify-center ${
                    cat.isLearning
                      ? 'bg-secondary-container text-on-secondary-container'
                      : 'bg-surface-container text-primary'
                  }`}
                >
                  <CategoryIcon icon={cat.icon} />
                </span>
                <span className="text-[14px] font-semibold text-on-surface whitespace-nowrap">
                  {cat.name}
                </span>
                <span className="text-[12px] text-on-surface-variant tabular-nums">
                  {formatCount(cat.baseCount)} {cat.unitLabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Special Offers Banner */}
      <section id="offers" className="max-w-7xl w-full mx-auto px-4 lg:px-6 py-6">
        <div className="bg-gradient-to-l from-primary to-primary-container text-on-primary-container rounded-[20px] shadow-lg p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-[12px] bg-primary text-secondary-container inline-flex items-center justify-center shadow-sm shrink-0">
                <Tag className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-[22px] font-bold text-on-primary">پیشنهادهای ویژه امروز</h2>
                <p className="text-[12px] text-on-primary-container">
                  تخفیف‌های محدود با ضمانت بهترین قیمت
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 bg-primary px-4 py-2 rounded-[12px] shadow-sm">
              <span className="text-[12px] font-medium text-on-primary-container">پایان پیشنهاد:</span>
              <span className="font-mono text-[16px] font-semibold text-on-primary tabular-nums">
                {formattedTimer}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            {offerProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="offer" />
            ))}
          </div>
        </div>
      </section>

      {/* Bestsellers & New Products */}
      <section id="bestsellers" className="max-w-7xl w-full mx-auto px-4 lg:px-6 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-[22px] font-bold text-primary">
              {activeCategoryName ? `محصولات دسته ${activeCategoryName}` : 'محصولات پرفروش و جدید'}
            </h2>
            {(activeCategoryName || searchQuery.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="text-[12px] font-semibold text-secondary hover:text-primary underline cursor-pointer"
              >
                حذف فیلتر
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCatalogTab('bestsellers')}
              className={`px-4 py-1.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                catalogTab === 'bestsellers'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              پرفروش‌ترین‌ها
            </button>
            <button
              type="button"
              onClick={() => setCatalogTab('newest')}
              className={`px-4 py-1.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                catalogTab === 'newest'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              جدیدترین‌ها
            </button>
          </div>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="catalog" />
            ))}
          </div>
        ) : (
          <div className="bg-surface-container-lowest rounded-[16px] border border-outline-variant p-10 text-center flex flex-col items-center gap-3">
            <p className="text-[16px] font-semibold text-primary">
              محصولی مطابق با فیلتر انتخابی پیدا نشد
            </p>
            <p className="text-[13px] text-on-surface-variant">
              می‌توانید فیلتر دسته‌بندی یا عبارت جست‌وجو را پاک کنید تا همه کالاها نمایش داده شوند.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="px-5 py-2 rounded-[10px] bg-secondary text-on-secondary hover:bg-primary-container text-[13px] font-semibold cursor-pointer"
            >
              نمایش همه محصولات
            </button>
          </div>
        )}
      </section>

      {/* Trust Features Strip */}
      <section className="max-w-7xl w-full mx-auto px-4 lg:px-6 py-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 bg-surface-container-lowest rounded-[20px] border border-outline-variant p-6">
          <div className="flex items-center gap-3.5">
            <span className="w-12 h-12 rounded-[10px] bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-[14px] font-semibold text-on-surface">ارسال سریع و به‌موقع</h3>
              <p className="text-[12px] text-on-surface-variant">تحویل اکسپرس در تهران و شهرستان‌ها</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <span className="w-12 h-12 rounded-[10px] bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-[14px] font-semibold text-on-surface">پرداخت امن بانکی</h3>
              <p className="text-[12px] text-on-surface-variant">درگاه‌های رسمی و رمزنگاری استاندارد</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <span className="w-12 h-12 rounded-[10px] bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
              <RotateCcw className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-[14px] font-semibold text-on-surface">ضمانت ۷ روزه بازگشت</h3>
              <p className="text-[12px] text-on-surface-variant">بازگشت وجه بدون قیدوشرط در صورت مغایرت</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <span className="w-12 h-12 rounded-[10px] bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
              <Headset className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-[14px] font-semibold text-on-surface">پشتیبانی پاسخ‌گو</h3>
              <p className="text-[12px] text-on-surface-variant">همراهی تلفنی و آنلاین در تمام روزهای هفته</p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="max-w-7xl w-full mx-auto px-4 lg:px-6 pt-4 pb-12">
        <h2 className="text-[22px] font-bold text-primary mb-4">تجربه خریداران مارکت‌پلاس</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {STORE_TESTIMONIALS.map((item) => (
            <article
              key={item.id}
              className="bg-surface-container-lowest rounded-[12px] border border-outline-variant p-6 flex flex-col justify-between gap-5"
            >
              <p className="text-[14px] leading-6 text-on-surface-variant">{item.quote}</p>
              <footer className="flex items-center justify-between pt-3 border-t border-outline-variant gap-2">
                <div>
                  <p className="text-[14px] font-semibold text-on-surface">{item.author}</p>
                  <p className="text-[12px] text-on-surface-variant">{item.role}</p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-[11px] font-semibold shrink-0">
                  <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>خریدار</span>
                </span>
              </footer>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
