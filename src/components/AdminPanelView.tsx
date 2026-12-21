import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Boxes,
  CheckCircle2,
  ChevronLeft,
  Clock,
  CreditCard,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  Truck,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import {
  CHART_DATA,
  HEADPHONES_IMAGE,
  INITIAL_BRANDS,
  INITIAL_CATEGORIES,
  KEYBOARD_IMAGE,
  LAPTOP_IMAGE,
  SMARTWATCH_IMAGE,
  ESPRESSO_IMAGE,
} from '../data/initialData';
import { useMarket } from '../context/MarketContext';
import { AdminSection, OrderStatus, Product } from '../types/market';
import { formatCount, formatMillion, formatToman, toPersianDigits } from '../utils/format';
import { SafeImage } from './SafeImage';

const SECTION_TITLES: Record<AdminSection, string> = {
  dashboard: 'داشبورد مدیریت',
  products: 'مدیریت محصولات',
  orders: 'مدیریت سفارش‌ها',
  customers: 'مدیریت مشتریان',
  categories: 'دسته‌بندی‌ها و برندها',
  discounts: 'کدهای تخفیف و کمپین‌ها',
  reviews: 'مدیریت نظرات و پرسش‌ها',
};

const IMAGE_PRESETS = [
  { label: 'هدفون', url: HEADPHONES_IMAGE },
  { label: 'لپ‌تاپ', url: LAPTOP_IMAGE },
  { label: 'ساعت هوشمند', url: SMARTWATCH_IMAGE },
  { label: 'کیبورد', url: KEYBOARD_IMAGE },
  { label: 'اسپرسوساز', url: ESPRESSO_IMAGE },
];

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  if (status === 'تحویل‌شده') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-container text-on-success-container text-[11px] font-semibold whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>تحویل‌شده</span>
      </span>
    );
  }
  if (status === 'ارسال‌شده') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-info-container text-on-info-container text-[11px] font-semibold whitespace-nowrap">
        <Truck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>ارسال‌شده</span>
      </span>
    );
  }
  if (status === 'لغوشده') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-error-container text-on-error-container text-[11px] font-semibold whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>لغوشده</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container text-[11px] font-semibold whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>در حال پردازش</span>
    </span>
  );
}

export function AdminPanelView() {
  const {
    adminSection,
    setAdminSection,
    navigate,
    products,
    orders,
    coupons,
    reviews,
    activities,
    showToast,
    updateOrderStatus,
    addProduct,
    updateProduct,
    deleteProduct,
    addCoupon,
    toggleCoupon,
    deleteCoupon,
    moderateReview,
  } = useMarket();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [chartPeriod, setChartPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [globalSearch, setGlobalSearch] = useState('');

  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState('all');

  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formBrand, setFormBrand] = useState('');
  const [formCatId, setFormCatId] = useState('audio');
  const [formPrice, setFormPrice] = useState('0');
  const [formDiscount, setFormDiscount] = useState('0');
  const [formStock, setFormStock] = useState('10');
  const [formImage, setFormImage] = useState(HEADPHONES_IMAGE);

  const [couponCode, setCouponCode] = useState('');
  const [couponPercent, setCouponPercent] = useState('15');
  const [couponDesc, setCouponDesc] = useState('');

  const lowStockProducts = useMemo(() => products.filter((p) => p.stock <= 5), [products]);
  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'در حال پردازش').length,
    [orders],
  );
  const pendingReviews = useMemo(() => reviews.filter((r) => r.status === 'pending'), [reviews]);

  const activeOrdersRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'لغوشده')
        .reduce((sum, o) => sum + o.total, 0),
    [orders],
  );

  const customersList = useMemo(() => {
    const map = new Map<
      string,
      { name: string; phone: string; orderCount: number; totalSpent: number; city: string }
    >();
    orders.forEach((order) => {
      const existing = map.get(order.phone);
      if (existing) {
        existing.orderCount += 1;
        existing.totalSpent += order.status === 'لغوشده' ? 0 : order.total;
      } else {
        map.set(order.phone, {
          name: order.customerName,
          phone: order.phone,
          orderCount: 1,
          totalSpent: order.status === 'لغوشده' ? 0 : order.total,
          city: order.city,
        });
      }
    });
    return Array.from(map.values());
  }, [orders]);

  const filteredProducts = useMemo(() => {
    const q = (productSearch || globalSearch).trim().toLowerCase();
    return products.filter((p) => {
      const catMatch = productCatFilter === 'all' || p.categoryId === productCatFilter;
      const qMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [products, productSearch, productCatFilter, globalSearch]);

  const filteredOrders = useMemo(() => {
    const q = (orderSearch || globalSearch).trim().toLowerCase();
    return orders.filter((o) => {
      const statusMatch = orderStatusFilter === 'all' || o.status === orderStatusFilter;
      const qMatch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q);
      return statusMatch && qMatch;
    });
  }, [orders, orderSearch, orderStatusFilter, globalSearch]);

  const openAddProductModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormSku(`MP-NEW-${Math.floor(100 + Math.random() * 899)}`);
    setFormBrand('سونی (Sony)');
    setFormCatId('audio');
    setFormPrice('8500000');
    setFormDiscount('0');
    setFormStock('12');
    setFormImage(HEADPHONES_IMAGE);
    setProductModalOpen(true);
  };

  const openEditProductModal = (prod: Product) => {
    setEditingProduct(prod);
    setFormName(prod.shortName);
    setFormSku(prod.sku);
    setFormBrand(prod.brand);
    setFormCatId(prod.categoryId);
    setFormPrice(String(prod.price));
    setFormDiscount(String(prod.discountPercent ?? 0));
    setFormStock(String(prod.stock));
    setFormImage(prod.image);
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(0, Number(formPrice) || 0);
    const numericDiscount = Math.min(90, Math.max(0, Number(formDiscount) || 0));
    const numericStock = Math.max(0, Number(formStock) || 0);
    const catName =
      INITIAL_CATEGORIES.find((c) => c.id === formCatId)?.name ?? 'کالای دیجیتال';

    if (!formName.trim()) return;

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: formName.trim(),
        shortName: formName.trim(),
        sku: formSku.trim() || editingProduct.sku,
        brand: formBrand.trim() || editingProduct.brand,
        categoryId: formCatId,
        categoryName: catName,
        price: numericPrice,
        discountPercent: numericDiscount > 0 ? numericDiscount : undefined,
        originalPrice:
          numericDiscount > 0
            ? Math.round(numericPrice / (1 - numericDiscount / 100))
            : undefined,
        stock: numericStock,
        image: formImage,
      });
    } else {
      addProduct({
        sku: formSku.trim() || `MP-NEW-${Date.now().toString().slice(-3)}`,
        name: formName.trim(),
        shortName: formName.trim(),
        brand: formBrand.trim() || 'مارکت‌پلاس',
        categoryId: formCatId,
        categoryName: catName,
        price: numericPrice,
        discountPercent: numericDiscount > 0 ? numericDiscount : undefined,
        originalPrice:
          numericDiscount > 0
            ? Math.round(numericPrice / (1 - numericDiscount / 100))
            : undefined,
        stock: numericStock,
        image: formImage,
        badge: numericDiscount > 0 ? 'پیشنهاد ویژه' : 'جدید',
        badgeTone: numericDiscount > 0 ? 'error' : 'secondary',
        shortDesc: `${catName} • ${formBrand.trim() || 'عرضه مستقیم'}`,
        description: [
          `${formName.trim()} با ضمانت اصالت کالا و گارانتی معتبر مارکت‌پلاس ارائه می‌شود.`,
        ],
        colors: [{ name: 'مشکی مات', swatchClass: 'bg-on-surface' }],
        warranties: ['گارانتی ۱۸ ماهه مارکت‌پلاس'],
        specs: [
          { label: 'برند', value: formBrand.trim() || 'مارکت‌پلاس' },
          { label: 'دسته‌بندی', value: catName },
        ],
        isNew: true,
        featuredOffer: numericDiscount > 0,
        deliveryText: 'تحویل ۱ تا ۲ روز کاری در تهران و شهرستان‌ها',
      });
    }
    setProductModalOpen(false);
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = addCoupon({
      code: couponCode,
      discountPercent: Math.min(80, Math.max(1, Number(couponPercent) || 10)),
      description:
        couponDesc.trim() ||
        `${toPersianDigits(Number(couponPercent) || 10)}٪ تخفیف ویژه روی سبد خرید`,
      active: true,
    });
    if (ok) {
      setCouponCode('');
      setCouponPercent('15');
      setCouponDesc('');
    }
  };

  const navItems: Array<{
    id: AdminSection;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    badgeClass?: string;
  }> = [
    {
      id: 'dashboard',
      label: 'داشبورد مدیریت',
      icon: <LayoutDashboard className="w-5 h-5" aria-hidden="true" />,
    },
    {
      id: 'products',
      label: 'مدیریت محصولات',
      icon: <Boxes className="w-5 h-5" aria-hidden="true" />,
      badge: products.length,
      badgeClass: 'bg-surface-container text-on-surface-variant',
    },
    {
      id: 'orders',
      label: 'مدیریت سفارش‌ها',
      icon: <ShoppingBag className="w-5 h-5" aria-hidden="true" />,
      badge: pendingOrdersCount,
      badgeClass: 'bg-secondary text-on-secondary',
    },
    {
      id: 'customers',
      label: 'مدیریت مشتریان',
      icon: <Users className="w-5 h-5" aria-hidden="true" />,
    },
    {
      id: 'categories',
      label: 'دسته‌بندی و برندها',
      icon: <FolderTree className="w-5 h-5" aria-hidden="true" />,
    },
    {
      id: 'discounts',
      label: 'تخفیف‌ها و کمپین‌ها',
      icon: <Tag className="w-5 h-5" aria-hidden="true" />,
    },
    {
      id: 'reviews',
      label: 'نظرات و پرسش‌ها',
      icon: <MessageSquare className="w-5 h-5" aria-hidden="true" />,
      badge: pendingReviews.length,
      badgeClass: 'bg-warning-container text-on-warning-container',
    },
  ];

  const activeChart = CHART_DATA[chartPeriod];

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col lg:flex-row">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-on-surface/40 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 right-0 z-40 w-72 bg-surface-container-lowest border-l border-outline-variant flex flex-col justify-between min-h-screen lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col gap-4 p-4 overflow-y-auto">
          {/* Brand Header */}
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-outline-variant">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-2.5 text-start cursor-pointer"
            >
              <span className="w-10 h-10 rounded-[12px] bg-primary text-on-primary inline-flex items-center justify-center shrink-0">
                <Store className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="text-[16px] font-bold text-primary leading-tight">مارکت‌پلاس</span>
                <span className="text-[11px] font-medium text-on-surface-variant">
                  پنل مدیر اصلی
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="بستن منو"
              className="lg:hidden w-9 h-9 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav Links */}
          <nav aria-label="منوی مدیریت" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = adminSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAdminSection(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[10px] transition-colors text-start cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-[14px] font-semibold">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums ${
                        active ? 'bg-on-primary/20 text-on-primary' : item.badgeClass
                      }`}
                    >
                      {formatCount(item.badge)}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-outline-variant flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-on-surface hover:border-primary transition-colors text-[12px] font-semibold cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span>مشاهده فروشگاه</span>
          </button>

          <div className="flex items-center gap-2.5 p-2.5 rounded-[10px] bg-surface-container">
            <span className="w-9 h-9 rounded-full bg-primary text-on-primary inline-flex items-center justify-center shrink-0 text-[12px] font-bold">
              س‌م
            </span>
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] font-semibold text-on-surface truncate">
                سارا محمدی
              </span>
              <span className="text-[11px] text-on-surface-variant">مدیر ارشد سیستم</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Admin Header */}
        <header className="bg-surface-container-lowest border-b border-outline-variant px-4 lg:px-8 py-3 sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="باز کردن منوی مدیریت"
              className="lg:hidden w-10 h-10 rounded-[10px] border border-outline-variant bg-surface-container-lowest text-on-surface inline-flex items-center justify-center hover:bg-surface-container-low cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex flex-col">
              <h1 className="text-[18px] font-bold text-on-surface">
                {SECTION_TITLES[adminSection]}
              </h1>
              <span className="text-[12px] text-on-surface-variant">
                دوشنبه ۳۰ آذر ۱۴۰۵ • گزارش لحظه‌ای مارکت‌پلاس
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-1 justify-end max-w-xl">
            <div className="relative hidden sm:block flex-1 max-w-xs">
              <Search
                className="w-4 h-4 text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="جست‌وجوی سفارش، کالا یا مشتری..."
                aria-label="جست‌وجوی سریع در پنل"
                className="w-full pr-9 pl-3 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px] text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>

            <button
              type="button"
              aria-label="اعلان‌های سیستم"
              onClick={() =>
                showToast(
                  `${formatCount(pendingOrdersCount)} سفارش در انتظار پردازش، ${formatCount(lowStockProducts.length)} کالای کم‌موجود و ${formatCount(pendingReviews.length)} دیدگاه جدید ثبت شده است.`,
                  'info',
                )
              }
              className="relative w-10 h-10 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:text-primary hover:bg-surface-container-low inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <Bell className="w-5 h-5" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 rounded-full bg-error absolute top-1.5 left-1.5"
              />
            </button>

            <button
              type="button"
              onClick={openAddProductModal}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[10px] bg-secondary text-on-secondary hover:bg-primary-container text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>افزودن محصول</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto flex flex-col gap-6">
          {/* DASHBOARD */}
          {adminSection === 'dashboard' && (
            <div className="flex flex-col gap-6">
              {/* KPI Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch">
                <article className="bg-surface-container-lowest rounded-[12px] border border-outline-variant p-4 shadow-sm flex flex-col justify-between gap-3">
                  <header className="flex items-center justify-between gap-2">
                    <h2 className="text-[13px] font-semibold text-on-surface-variant">
                      فروش فعال
                    </h2>
                    <span className="w-9 h-9 rounded-[10px] bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
                      <CreditCard className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </header>
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[16px] font-bold text-on-surface tabular-nums">
                      {formatMillion(activeOrdersRevenue)}
                    </p>
                    <span className="text-[11px] font-semibold bg-success-container text-on-success-container px-2 py-0.5 rounded-full tabular-nums">
                      +۱۸٪
                    </span>
                  </div>
                </article>

                <article className="bg-surface-container-lowest rounded-[12px] border border-outline-variant p-4 shadow-sm flex flex-col justify-between gap-3">
                  <header className="flex items-center justify-between gap-2">
                    <h2 className="text-[13px] font-semibold text-on-surface-variant">
                      کل سفارش‌ها
                    </h2>
                    <span className="w-9 h-9 rounded-[10px] bg-surface-container text-primary inline-flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </header>
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[16px] font-bold text-on-surface tabular-nums">
                      {formatCount(30 + orders.length)} سفارش
                    </p>
                    <span className="text-[11px] font-semibold bg-success-container text-on-success-container px-2 py-0.5 rounded-full tabular-nums">
                      +۱۲٪
                    </span>
                  </div>
                </article>

                <article className="bg-surface-container-lowest rounded-[12px] border border-outline-variant p-4 shadow-sm flex flex-col justify-between gap-3">
                  <header className="flex items-center justify-between gap-2">
                    <h2 className="text-[13px] font-semibold text-on-surface-variant">
                      درآمد ماه جاری
                    </h2>
                    <span className="w-9 h-9 rounded-[10px] bg-tertiary-container text-on-tertiary-container inline-flex items-center justify-center shrink-0">
                      <Wallet className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </header>
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[16px] font-bold text-on-surface tabular-nums">
                      ۱,۲۴۵ میلیون
                    </p>
                    <span className="text-[11px] font-semibold bg-success-container text-on-success-container px-2 py-0.5 rounded-full tabular-nums">
                      +۲۴٪
                    </span>
                  </div>
                </article>

                <article className="bg-surface-container-lowest rounded-[12px] border border-outline-variant p-4 shadow-sm flex flex-col justify-between gap-3">
                  <header className="flex items-center justify-between gap-2">
                    <h2 className="text-[13px] font-semibold text-on-surface-variant">
                      مشتریان فعال
                    </h2>
                    <span className="w-9 h-9 rounded-[10px] bg-info-container text-on-info-container inline-flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </header>
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[16px] font-bold text-on-surface tabular-nums">
                      {formatCount(2836 + customersList.length)} نفر
                    </p>
                    <span className="text-[11px] font-semibold bg-success-container text-on-success-container px-2 py-0.5 rounded-full tabular-nums">
                      +۹٪
                    </span>
                  </div>
                </article>

                <article className="bg-surface-container-lowest rounded-[12px] border border-outline-variant p-4 shadow-sm flex flex-col justify-between gap-3">
                  <header className="flex items-center justify-between gap-2">
                    <h2 className="text-[13px] font-semibold text-on-surface-variant">
                      کم‌موجود در انبار
                    </h2>
                    <span className="w-9 h-9 rounded-[10px] bg-warning-container text-on-warning-container inline-flex items-center justify-center shrink-0">
                      <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </header>
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[16px] font-bold text-on-surface tabular-nums">
                      {formatCount(lowStockProducts.length)} کالا
                    </p>
                    <button
                      type="button"
                      onClick={() => setAdminSection('products')}
                      className="rounded-full bg-warning-container text-on-warning-container px-2.5 py-0.5 text-[11px] font-semibold hover:opacity-90 cursor-pointer"
                    >
                      بررسی
                    </button>
                  </div>
                </article>
              </div>

              {/* Sales Chart + Alerts */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
                <section className="xl:col-span-2 bg-surface-container-lowest rounded-[16px] border border-outline-variant shadow-sm p-6 flex flex-col justify-between gap-6">
                  <header className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-0.5">
                      <h2 className="text-[18px] font-bold text-on-surface">روند فروش فروشگاه</h2>
                      <p className="text-[12px] text-on-surface-variant">
                        {activeChart.subtitle}
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 p-1 rounded-[10px] bg-surface-container-low border border-outline-variant">
                      <button
                        type="button"
                        onClick={() => setChartPeriod('weekly')}
                        className={`px-3 py-1.5 rounded-[7px] text-[12px] font-semibold transition-colors cursor-pointer ${
                          chartPeriod === 'weekly'
                            ? 'bg-primary text-on-primary shadow-sm'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        هفتگی
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartPeriod('monthly')}
                        className={`px-3 py-1.5 rounded-[7px] text-[12px] font-semibold transition-colors cursor-pointer ${
                          chartPeriod === 'monthly'
                            ? 'bg-primary text-on-primary shadow-sm'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        ماهانه
                      </button>
                    </div>
                  </header>

                  <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-56 pt-4 border-b border-outline-variant pb-3">
                    {activeChart.bars.map((bar) => (
                      <div
                        key={bar.label}
                        className="flex flex-col items-center justify-end gap-2 h-full group"
                      >
                        <span className="text-[11px] font-medium text-on-surface-variant tabular-nums">
                          {bar.amount}
                        </span>
                        <div
                          className={`w-full max-w-12 rounded-t-[8px] shadow-sm transition-all duration-300 group-hover:brightness-95 ${
                            bar.peak
                              ? 'bg-gradient-to-t from-secondary to-secondary-container'
                              : 'bg-gradient-to-t from-primary to-primary-container'
                          }`}
                          style={{ height: `${bar.value}%` }}
                        />
                        <span className="text-[11px] sm:text-[12px] text-on-surface-variant whitespace-nowrap">
                          {bar.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <footer className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-4 text-[12px] text-on-surface-variant">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-[4px] bg-primary" />
                        <span>فروش کالا</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-[4px] bg-secondary-container" />
                        <span>اوج فروش</span>
                      </span>
                    </div>
                    <span className="text-[12px] font-semibold text-success tabular-nums">
                      {activeChart.growth}
                    </span>
                  </footer>
                </section>

                {/* Alerts & Activity */}
                <section className="bg-surface-container-lowest rounded-[16px] border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
                  <header className="flex items-center justify-between">
                    <h2 className="text-[18px] font-bold text-on-surface">هشدارها و فعالیت‌ها</h2>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container text-[11px] font-semibold">
                      {formatCount(lowStockProducts.length + pendingReviews.length)} مورد
                    </span>
                  </header>

                  <div className="flex flex-col gap-2.5">
                    {lowStockProducts.slice(0, 1).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setAdminSection('products')}
                        className="text-start p-3 rounded-[10px] bg-warning-container text-on-warning-container flex items-start gap-2.5 hover:opacity-95 cursor-pointer"
                      >
                        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[13px] font-semibold">
                            کاهش موجودی {p.shortName}
                          </span>
                          <span className="text-[12px]">
                            تنها {formatCount(p.stock)} عدد در انبار مرکزی باقی مانده است.
                          </span>
                        </div>
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => setAdminSection('reviews')}
                      className="text-start p-3 rounded-[10px] bg-info-container text-on-info-container flex items-start gap-2.5 hover:opacity-95 cursor-pointer"
                    >
                      <MessageSquare className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[13px] font-semibold">
                          {formatCount(pendingReviews.length)} دیدگاه در انتظار تأیید
                        </span>
                        <span className="text-[12px]">
                          برای بررسی و انتشار نظرات جدید مشتریان کلیک کنید.
                        </span>
                      </div>
                    </button>
                  </div>

                  <div className="border-t border-outline-variant pt-3 flex flex-col gap-2.5">
                    <h3 className="text-[12px] font-semibold text-on-surface-variant">
                      آخرین رویدادها
                    </h3>
                    <ul className="flex flex-col gap-2.5">
                      {activities.slice(0, 4).map((act) => (
                        <li
                          key={act.id}
                          className="flex items-start justify-between gap-2 text-[12px]"
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <span
                              className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                                act.tone === 'success'
                                  ? 'bg-success'
                                  : act.tone === 'tertiary'
                                    ? 'bg-tertiary'
                                    : 'bg-primary'
                              }`}
                            />
                            <span className="text-on-surface leading-5">
                              {act.text}{' '}
                              {act.codeRef && (
                                <span className="font-mono text-[11px] text-primary">
                                  {act.codeRef}
                                </span>
                              )}
                            </span>
                          </div>
                          <span className="text-on-surface-variant shrink-0">{act.timeAgo}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              </div>

              {/* Recent Orders + Best-Selling Products */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
                <section className="xl:col-span-2 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[18px] font-bold text-on-surface">سفارش‌های اخیر</h2>
                    <button
                      type="button"
                      onClick={() => setAdminSection('orders')}
                      className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary hover:text-primary-container cursor-pointer"
                    >
                      <span>مشاهده همه سفارش‌ها</span>
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="bg-surface-container-lowest rounded-[12px] border border-outline-variant overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-start border-collapse">
                        <thead className="bg-surface-container-low border-b border-outline-variant">
                          <tr>
                            <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                              شماره سفارش
                            </th>
                            <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                              مشتری
                            </th>
                            <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                              تاریخ
                            </th>
                            <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                              مبلغ کل
                            </th>
                            <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                              وضعیت
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant">
                          {orders.slice(0, 5).map((order) => (
                            <tr
                              key={order.id}
                              onClick={() => setAdminSection('orders')}
                              className="hover:bg-surface-container-low transition-colors cursor-pointer"
                            >
                              <td className="px-4 py-3.5 font-mono text-[12px] text-primary tabular-nums whitespace-nowrap">
                                {order.id}
                              </td>
                              <td className="px-4 py-3.5 text-[14px] text-on-surface whitespace-nowrap">
                                {order.customerName}
                              </td>
                              <td className="px-4 py-3.5 text-[12px] text-on-surface-variant tabular-nums whitespace-nowrap">
                                {order.date}
                              </td>
                              <td className="px-4 py-3.5 text-[14px] text-on-surface tabular-nums whitespace-nowrap">
                                {formatToman(order.total)}
                              </td>
                              <td className="px-4 py-3.5">
                                <OrderStatusBadge status={order.status} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>

                {/* Best-selling products */}
                <section className="bg-surface-container-lowest rounded-[12px] border border-outline-variant p-5 flex flex-col gap-3">
                  <header className="flex items-center justify-between">
                    <h2 className="text-[18px] font-bold text-on-surface">محصولات پرفروش</h2>
                    <span className="text-[12px] font-medium text-on-surface-variant">این ماه</span>
                  </header>

                  <div className="flex flex-col gap-2.5">
                    {[...products]
                      .sort((a, b) => b.soldCount - a.soldCount)
                      .slice(0, 4)
                      .map((prod) => (
                        <div
                          key={prod.id}
                          className="flex items-center justify-between gap-2.5 p-2.5 rounded-[10px] bg-surface-container-low"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <SafeImage
                              src={prod.image}
                              alt={prod.shortName}
                              className="w-12 h-12 rounded-[8px] object-cover shrink-0"
                            />
                            <div className="flex flex-col min-w-0">
                              <span className="text-[13px] font-semibold text-on-surface truncate">
                                {prod.shortName}
                              </span>
                              <span className="text-[12px] text-on-surface-variant tabular-nums">
                                {formatCount(prod.soldCount)} فروش موفق
                              </span>
                            </div>
                          </div>
                          <span className="text-[12px] font-semibold text-primary tabular-nums whitespace-nowrap shrink-0">
                            {formatCount(
                              prod.monthlyRevenueMillion ||
                                Math.round((prod.soldCount * prod.price) / 1_000_000),
                            )}{' '}
                            میلیون
                          </span>
                        </div>
                      ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* PRODUCTS MANAGEMENT */}
          {adminSection === 'products' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-lowest p-4 rounded-[12px] border border-outline-variant">
                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="جست‌وجوی نام محصول یا کد..."
                    className="px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <select
                    aria-label="فیلتر دسته‌بندی"
                    value={productCatFilter}
                    onChange={(e) => setProductCatFilter(e.target.value)}
                    className="px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    <option value="all">همه دسته‌بندی‌ها</option>
                    {INITIAL_CATEGORIES.filter((c) => !c.isLearning).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={openAddProductModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-secondary text-on-secondary hover:bg-primary-container text-[13px] font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>ثبت محصول جدید</span>
                </button>
              </div>

              <div className="bg-surface-container-lowest rounded-[12px] border border-outline-variant overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-start border-collapse">
                    <thead className="bg-surface-container-low border-b border-outline-variant">
                      <tr>
                        <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                          محصول
                        </th>
                        <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                          دسته‌بندی
                        </th>
                        <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                          قیمت فروش
                        </th>
                        <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                          تخفیف
                        </th>
                        <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                          موجودی
                        </th>
                        <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                          عملیات
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {filteredProducts.map((prod) => (
                        <tr key={prod.id} className="hover:bg-surface-container-low">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3 min-w-[200px]">
                              <SafeImage
                                src={prod.image}
                                alt={prod.shortName}
                                className="w-10 h-10 rounded-[8px] object-cover shrink-0"
                              />
                              <div className="flex flex-col">
                                <span className="text-[13px] font-semibold text-on-surface">
                                  {prod.shortName}
                                </span>
                                <span className="font-mono text-[11px] text-on-surface-variant">
                                  {prod.sku}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[13px] text-on-surface-variant whitespace-nowrap">
                            {prod.categoryName}
                          </td>
                          <td className="px-4 py-3 text-[13px] text-on-surface tabular-nums whitespace-nowrap">
                            {formatToman(prod.price)}
                          </td>
                          <td className="px-4 py-3">
                            {prod.discountPercent ? (
                              <span className="text-[11px] font-semibold bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-full tabular-nums">
                                {toPersianDigits(prod.discountPercent)}٪
                              </span>
                            ) : (
                              <span className="text-[12px] text-on-surface-variant">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full tabular-nums whitespace-nowrap ${
                                prod.stock <= 5
                                  ? 'bg-warning-container text-on-warning-container'
                                  : 'bg-success-container text-on-success-container'
                              }`}
                            >
                              {formatCount(prod.stock)} عدد
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditProductModal(prod)}
                                aria-label={`ویرایش ${prod.shortName}`}
                                className="p-1.5 rounded-[8px] hover:bg-surface-container text-primary cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteProduct(prod.id)}
                                aria-label={`حذف ${prod.shortName}`}
                                className="p-1.5 rounded-[8px] hover:bg-error-container text-error cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ORDERS MANAGEMENT */}
          {adminSection === 'orders' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-lowest p-4 rounded-[12px] border border-outline-variant">
                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="جست‌وجو با کد سفارش یا نام مشتری..."
                    className="px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <select
                    aria-label="فیلتر وضعیت سفارش"
                    value={orderStatusFilter}
                    onChange={(e) =>
                      setOrderStatusFilter(e.target.value as 'all' | OrderStatus)
                    }
                    className="px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    <option value="all">همه وضعیت‌ها</option>
                    <option value="در حال پردازش">در حال پردازش</option>
                    <option value="ارسال‌شده">ارسال‌شده</option>
                    <option value="تحویل‌شده">تحویل‌شده</option>
                    <option value="لغوشده">لغوشده</option>
                  </select>
                </div>
                <span className="text-[12px] text-on-surface-variant tabular-nums">
                  {formatCount(pendingOrdersCount)} سفارش در انتظار پردازش
                </span>
              </div>

              <div className="bg-surface-container-lowest rounded-[12px] border border-outline-variant overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-start border-collapse">
                    <thead className="bg-surface-container-low border-b border-outline-variant">
                      <tr>
                        <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                          کد سفارش
                        </th>
                        <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                          مشتری
                        </th>
                        <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                          تاریخ
                        </th>
                        <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                          مبلغ کل
                        </th>
                        <th className="px-4 py-3 text-start text-[12px] font-semibold text-on-surface-variant">
                          تغییر وضعیت
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-surface-container-low">
                          <td className="px-4 py-3.5 font-mono text-[12px] text-primary tabular-nums whitespace-nowrap">
                            {order.id}
                          </td>
                          <td className="px-4 py-3.5 text-[13px] text-on-surface whitespace-nowrap">
                            {order.customerName} ({order.city.split('—')[0].trim()})
                          </td>
                          <td className="px-4 py-3.5 text-[12px] text-on-surface-variant tabular-nums whitespace-nowrap">
                            {order.date}
                          </td>
                          <td className="px-4 py-3.5 text-[13px] text-on-surface tabular-nums whitespace-nowrap">
                            {formatToman(order.total)}
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              value={order.status}
                              onChange={(e) =>
                                updateOrderStatus(order.id, e.target.value as OrderStatus)
                              }
                              aria-label={`وضعیت سفارش ${order.id}`}
                              className="px-3 py-1.5 rounded-[8px] border border-outline-variant bg-surface-container-low text-[12px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
                            >
                              <option value="در حال پردازش">در حال پردازش</option>
                              <option value="ارسال‌شده">ارسال‌شده</option>
                              <option value="تحویل‌شده">تحویل‌شده</option>
                              <option value="لغوشده">لغوشده</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* CUSTOMERS */}
          {adminSection === 'customers' && (
            <div className="bg-surface-container-lowest rounded-[16px] border border-outline-variant p-6 flex flex-col gap-4">
              <h2 className="text-[18px] font-bold text-on-surface">فهرست مشتریان</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {customersList.map((cust) => (
                  <div
                    key={cust.phone}
                    className="p-4 rounded-[12px] border border-outline-variant bg-surface-container-low flex flex-col gap-1.5"
                  >
                    <span className="text-[15px] font-semibold text-on-surface">{cust.name}</span>
                    <span className="text-[12px] text-on-surface-variant tabular-nums">
                      {cust.phone} • {formatCount(cust.orderCount)} سفارش
                    </span>
                    <span className="text-[12px] text-primary font-semibold tabular-nums">
                      مجموع خرید: {formatToman(cust.totalSpent)}
                    </span>
                    <span className="text-[11px] font-semibold text-success mt-1">
                      حساب فعال{cust.orderCount > 1 ? ' • مشتری ویژه' : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CATEGORIES & BRANDS */}
          {adminSection === 'categories' && (
            <div className="flex flex-col gap-5">
              <div className="bg-surface-container-lowest rounded-[16px] border border-outline-variant p-6 flex flex-col gap-4">
                <h2 className="text-[18px] font-bold text-on-surface">دسته‌بندی‌های فعال</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {INITIAL_CATEGORIES.filter((c) => !c.isLearning).map((cat) => {
                    const liveCount = products.filter((p) => p.categoryId === cat.id).length;
                    return (
                      <div
                        key={cat.id}
                        className="p-4 rounded-[12px] border border-outline-variant bg-surface-container-low flex items-center justify-between gap-2"
                      >
                        <span className="text-[14px] font-semibold text-on-surface">
                          {cat.name}
                        </span>
                        <span className="text-[11px] font-semibold bg-surface-container px-2.5 py-0.5 rounded-full tabular-nums">
                          {formatCount(liveCount)} کالا
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-[16px] border border-outline-variant p-6 flex flex-col gap-4">
                <h2 className="text-[18px] font-bold text-on-surface">برندهای همکار</h2>
                <div className="flex flex-wrap gap-2.5">
                  {INITIAL_BRANDS.map((brand) => (
                    <span
                      key={brand}
                      className="px-4 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px] font-semibold text-on-surface"
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* DISCOUNTS */}
          {adminSection === 'discounts' && (
            <div className="flex flex-col gap-5">
              <form
                onSubmit={handleCreateCoupon}
                className="bg-surface-container-lowest rounded-[16px] border border-outline-variant p-6 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
              >
                <div className="md:col-span-3 flex flex-col gap-1">
                  <label className="text-[12px] font-semibold text-on-surface">کد تخفیف</label>
                  <input
                    type="text"
                    required
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="مثلاً: YALDA15"
                    className="px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px] uppercase"
                  />
                </div>
                <div className="md:col-span-2 flex flex-col gap-1">
                  <label className="text-[12px] font-semibold text-on-surface">درصد تخفیف</label>
                  <input
                    type="number"
                    min={1}
                    max={80}
                    required
                    value={couponPercent}
                    onChange={(e) => setCouponPercent(e.target.value)}
                    className="px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px] tabular-nums"
                  />
                </div>
                <div className="md:col-span-5 flex flex-col gap-1">
                  <label className="text-[12px] font-semibold text-on-surface">توضیح کوتاه</label>
                  <input
                    type="text"
                    value={couponDesc}
                    onChange={(e) => setCouponDesc(e.target.value)}
                    placeholder="مثلاً: ۱۵٪ تخفیف جشنواره زمستانه"
                    className="px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px]"
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-2 rounded-[10px] bg-secondary text-on-secondary hover:bg-primary-container text-[13px] font-semibold cursor-pointer"
                  >
                    ایجاد کد
                  </button>
                </div>
              </form>

              <div className="bg-surface-container-lowest rounded-[16px] border border-outline-variant p-6 flex flex-col gap-4">
                <h2 className="text-[18px] font-bold text-on-surface">
                  کدهای تخفیف و کمپین‌های ثبت‌شده
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {coupons.map((c) => (
                    <div
                      key={c.code}
                      className="p-4 rounded-[12px] border border-outline-variant bg-surface-container-low flex items-center justify-between gap-3"
                    >
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-[13px] font-semibold text-primary">
                          {c.code}
                        </span>
                        <span className="text-[12px] text-on-surface-variant">{c.description}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleCoupon(c.code)}
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-full cursor-pointer ${
                            c.active
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-surface-container-highest text-on-surface-variant'
                          }`}
                        >
                          {c.active ? 'فعال' : 'غیرفعال'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCoupon(c.code)}
                          aria-label={`حذف کد ${c.code}`}
                          className="p-1.5 rounded-[8px] text-on-surface-variant hover:text-error hover:bg-error-container cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* REVIEWS MODERATION */}
          {adminSection === 'reviews' && (
            <div className="bg-surface-container-lowest rounded-[16px] border border-outline-variant p-6 flex flex-col gap-4">
              <h2 className="text-[18px] font-bold text-on-surface">
                نظرات و پرسش‌های کاربران
              </h2>
              <div className="flex flex-col gap-3">
                {reviews.map((rev) => {
                  const prodName =
                    products.find((p) => p.id === rev.productId)?.shortName ?? 'محصول';
                  return (
                    <div
                      key={rev.id}
                      className="p-4 rounded-[12px] border border-outline-variant bg-surface-container-low flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="flex flex-col gap-1 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[14px] font-semibold text-on-surface">
                            {rev.author} — {prodName}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                              rev.status === 'approved'
                                ? 'bg-success-container text-on-success-container'
                                : rev.status === 'rejected'
                                  ? 'bg-error-container text-on-error-container'
                                  : 'bg-warning-container text-on-warning-container'
                            }`}
                          >
                            {rev.status === 'approved'
                              ? 'منتشرشده'
                              : rev.status === 'rejected'
                                ? 'ردشده'
                                : 'در انتظار تأیید'}
                          </span>
                        </div>
                        <span className="text-[13px] text-on-surface-variant">{rev.text}</span>
                      </div>

                      {rev.status === 'pending' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => moderateReview(rev.id, 'approved')}
                            className="px-3.5 py-1.5 rounded-[8px] bg-success-container text-on-success-container text-[12px] font-semibold hover:opacity-90 cursor-pointer"
                          >
                            تأیید و انتشار
                          </button>
                          <button
                            type="button"
                            onClick={() => moderateReview(rev.id, 'rejected')}
                            className="px-3.5 py-1.5 rounded-[8px] bg-error-container text-on-error-container text-[12px] font-semibold hover:opacity-90 cursor-pointer"
                          >
                            رد دیدگاه
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-on-surface/45"
            onClick={() => setProductModalOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSaveProduct}
            className="relative z-10 w-full max-w-lg bg-surface-container-lowest rounded-[20px] border border-outline-variant shadow-xl p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <h2 className="text-[18px] font-bold text-primary">
                {editingProduct ? 'ویرایش محصول' : 'افزودن محصول جدید'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="بستن فرم"
                className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-on-surface">نام محصول</span>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-on-surface">کد کالا (SKU)</span>
                <input
                  type="text"
                  value={formSku}
                  onChange={(e) => setFormSku(e.target.value)}
                  className="px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px] font-mono"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-on-surface">برند</span>
                <input
                  type="text"
                  value={formBrand}
                  onChange={(e) => setFormBrand(e.target.value)}
                  className="px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-on-surface">دسته‌بندی</span>
                <select
                  value={formCatId}
                  onChange={(e) => setFormCatId(e.target.value)}
                  className="px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px]"
                >
                  {INITIAL_CATEGORIES.filter((c) => !c.isLearning).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-on-surface">
                  قیمت فروش (تومان)
                </span>
                <input
                  type="number"
                  min={0}
                  required
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  className="px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px] tabular-nums"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-on-surface">درصد تخفیف</span>
                <input
                  type="number"
                  min={0}
                  max={90}
                  value={formDiscount}
                  onChange={(e) => setFormDiscount(e.target.value)}
                  className="px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px] tabular-nums"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-on-surface">موجودی انبار</span>
                <input
                  type="number"
                  min={0}
                  required
                  value={formStock}
                  onChange={(e) => setFormStock(e.target.value)}
                  className="px-3.5 py-2 rounded-[10px] border border-outline-variant bg-surface-container-low text-[13px] tabular-nums"
                />
              </label>

              <div className="sm:col-span-2 flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">تصویر محصول</span>
                <div className="flex flex-wrap gap-2">
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setFormImage(preset.url)}
                      className={`px-3 py-1.5 rounded-[8px] text-[12px] font-medium border cursor-pointer ${
                        formImage === preset.url
                          ? 'border-2 border-secondary bg-surface-container text-primary'
                          : 'border-outline-variant bg-surface-container-low text-on-surface-variant'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-outline-variant">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="px-4 py-2 rounded-[10px] border border-outline-variant text-[13px] font-semibold cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-[10px] bg-secondary text-on-secondary hover:bg-primary-container text-[13px] font-semibold cursor-pointer"
              >
                {editingProduct ? 'ذخیره تغییرات' : 'ثبت محصول'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
