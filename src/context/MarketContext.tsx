import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_CART,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_QUESTIONS,
  INITIAL_REVIEWS,
} from '../data/initialData';
import {
  ActivityEvent,
  AdminSection,
  AppView,
  CartItem,
  Coupon,
  Order,
  OrderStatus,
  Product,
  ProductQuestion,
  ProductReview,
} from '../types/market';
import { toPersianDigits } from '../utils/format';

const STORAGE_KEY = 'marketplus_state_v1';

interface ToastState {
  message: string;
  tone: 'success' | 'info' | 'error';
}

interface PersistedState {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  coupons: Coupon[];
  reviews: ProductReview[];
  questions: ProductQuestion[];
  activities: ActivityEvent[];
  enrolledCourses: string[];
  walletBalance: number;
}

interface NewOrderPayload {
  customerName: string;
  phone: string;
  city: string;
  zip: string;
  address: string;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  paymentMethod: 'shaparak' | 'wallet';
  shippingMethod: 'express' | 'post';
}

interface MarketContextValue {
  view: AppView;
  selectedProductId: string;
  selectedCategory: string;
  searchQuery: string;
  adminSection: AdminSection;
  wishlistOpen: boolean;
  products: Product[];
  cart: CartItem[];
  cartCount: number;
  wishlist: string[];
  orders: Order[];
  coupons: Coupon[];
  reviews: ProductReview[];
  questions: ProductQuestion[];
  activities: ActivityEvent[];
  enrolledCourses: string[];
  walletBalance: number;
  lastCreatedOrder: Order | null;
  toast: ToastState | null;

  navigate: (view: AppView, options?: { productId?: string; category?: string; adminSection?: AdminSection }) => void;
  setSearchQuery: (q: string) => void;
  setSelectedCategory: (cat: string) => void;
  setAdminSection: (section: AdminSection) => void;
  setWishlistOpen: (open: boolean) => void;
  showToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
  dismissToast: () => void;

  addToCart: (productId: string, options?: { color?: string; warranty?: string; qty?: number }) => void;
  updateCartQty: (productId: string, delta: number) => void;
  removeCartItem: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;

  placeOrder: (payload: NewOrderPayload) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  addProduct: (product: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'qaCount' | 'soldCount' | 'monthlyRevenueMillion'>) => void;
  updateProduct: (productId: string, updates: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;

  addCoupon: (coupon: Coupon) => boolean;
  toggleCoupon: (code: string) => void;
  deleteCoupon: (code: string) => void;

  submitReview: (productId: string, author: string, rating: number, text: string) => void;
  moderateReview: (reviewId: string, status: 'approved' | 'rejected') => void;
  submitQuestion: (productId: string, author: string, question: string) => void;

  enrollCourse: (courseId: string, title: string) => void;
}

const MarketContext = createContext<MarketContextValue | null>(null);

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      throw new Error('empty');
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : INITIAL_PRODUCTS,
      cart: Array.isArray(parsed.cart) ? parsed.cart : INITIAL_CART,
      wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : ['amazfit-gtr4'],
      orders: Array.isArray(parsed.orders) && parsed.orders.length > 0 ? parsed.orders : INITIAL_ORDERS,
      coupons: Array.isArray(parsed.coupons) && parsed.coupons.length > 0 ? parsed.coupons : INITIAL_COUPONS,
      reviews: Array.isArray(parsed.reviews) && parsed.reviews.length > 0 ? parsed.reviews : INITIAL_REVIEWS,
      questions: Array.isArray(parsed.questions) && parsed.questions.length > 0 ? parsed.questions : INITIAL_QUESTIONS,
      activities: Array.isArray(parsed.activities) && parsed.activities.length > 0 ? parsed.activities : INITIAL_ACTIVITIES,
      enrolledCourses: Array.isArray(parsed.enrolledCourses) ? parsed.enrolledCourses : [],
      walletBalance: typeof parsed.walletBalance === 'number' ? parsed.walletBalance : 1_250_000,
    };
  } catch {
    return {
      products: INITIAL_PRODUCTS,
      cart: INITIAL_CART,
      wishlist: ['amazfit-gtr4'],
      orders: INITIAL_ORDERS,
      coupons: INITIAL_COUPONS,
      reviews: INITIAL_REVIEWS,
      questions: INITIAL_QUESTIONS,
      activities: INITIAL_ACTIVITIES,
      enrolledCourses: [],
      walletBalance: 1_250_000,
    };
  }
}

export function MarketProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => loadPersistedState(), []);

  const [view, setView] = useState<AppView>('home');
  const [selectedProductId, setSelectedProductId] = useState<string>(initial.products[0]?.id ?? 'sony-wh1000xm5');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [adminSection, setAdminSection] = useState<AdminSection>('dashboard');
  const [wishlistOpen, setWishlistOpen] = useState<boolean>(false);
  const [lastCreatedOrder, setLastCreatedOrder] = useState<Order | null>(null);

  const [products, setProducts] = useState<Product[]>(initial.products);
  const [cart, setCart] = useState<CartItem[]>(initial.cart);
  const [wishlist, setWishlist] = useState<string[]>(initial.wishlist);
  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [coupons, setCoupons] = useState<Coupon[]>(initial.coupons);
  const [reviews, setReviews] = useState<ProductReview[]>(initial.reviews);
  const [questions, setQuestions] = useState<ProductQuestion[]>(initial.questions);
  const [activities, setActivities] = useState<ActivityEvent[]>(initial.activities);
  const [enrolledCourses, setEnrolledCourses] = useState<string[]>(initial.enrolledCourses);
  const [walletBalance, setWalletBalance] = useState<number>(initial.walletBalance);

  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const stateToSave: PersistedState = {
      products,
      cart,
      wishlist,
      orders,
      coupons,
      reviews,
      questions,
      activities,
      enrolledCourses,
      walletBalance,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [products, cart, wishlist, orders, coupons, reviews, questions, activities, enrolledCourses, walletBalance]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (message: string, tone: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  const dismissToast = () => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(null);
  };

  const pushActivity = (text: string, codeRef: string | undefined, tone: ActivityEvent['tone']) => {
    setActivities((prev) => [
      { id: `act-${Date.now()}`, text, codeRef, timeAgo: 'هم‌اکنون', tone },
      ...prev.slice(0, 5),
    ]);
  };

  const navigate: MarketContextValue['navigate'] = (nextView, options) => {
    if (options?.productId) {
      setSelectedProductId(options.productId);
    }
    if (options?.category !== undefined) {
      setSelectedCategory(options.category);
    }
    if (options?.adminSection) {
      setAdminSection(options.adminSection);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart],
  );

  const addToCart: MarketContextValue['addToCart'] = (productId, options) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    if (product.stock <= 0) {
      showToast('این محصول در حال حاضر ناموجود است.', 'error');
      return;
    }

    const qtyToAdd = options?.qty ?? 1;
    const chosenColor = options?.color ?? product.colors[0]?.name ?? 'استاندارد';
    const chosenWarranty = options?.warranty ?? product.warranties[0] ?? 'گارانتی ۱۸ ماهه مارکت‌پلاس';

    setCart((prev) => {
      const idx = prev.findIndex((item) => item.productId === productId);
      if (idx >= 0) {
        const next = [...prev];
        const nextQty = Math.min(product.stock, next[idx].quantity + qtyToAdd);
        next[idx] = {
          ...next[idx],
          quantity: nextQty,
          selectedColor: chosenColor,
          selectedWarranty: chosenWarranty,
        };
        return next;
      }
      return [
        ...prev,
        {
          productId,
          quantity: Math.min(product.stock, qtyToAdd),
          selectedColor: chosenColor,
          selectedWarranty: chosenWarranty,
        },
      ];
    });

    showToast('محصول به سبد خرید اضافه شد.', 'success');
  };

  const updateCartQty = (productId: string, delta: number) => {
    const product = products.find((p) => p.id === productId);
    const maxStock = product?.stock ?? 99;
    setCart((prev) =>
      prev.map((item) => {
        if (item.productId !== productId) return item;
        const nextQty = Math.max(1, Math.min(maxStock, item.quantity + delta));
        return { ...item, quantity: nextQty };
      }),
    );
  };

  const removeCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    showToast('کالا از سبد خرید حذف شد.', 'info');
  };

  const clearCart = () => {
    setCart([]);
    showToast('سبد خرید خالی شد.', 'info');
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('محصول از علاقه‌مندی‌ها حذف شد.', 'info');
        return prev.filter((id) => id !== productId);
      }
      showToast('محصول به علاقه‌مندی‌ها اضافه شد.', 'success');
      return [...prev, productId];
    });
  };

  const placeOrder = (payload: NewOrderPayload): Order => {
    const orderNumber = 9125 + orders.length;
    const newId = `MP-1405-${orderNumber}`;
    const orderItems = cart
      .map((ci) => {
        const prod = products.find((p) => p.id === ci.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          name: prod.shortName,
          quantity: ci.quantity,
          unitPrice: prod.price,
          color: ci.selectedColor,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    const now = new Date();
    const hours = toPersianDigits(String(now.getHours()).padStart(2, '0'));
    const minutes = toPersianDigits(String(now.getMinutes()).padStart(2, '0'));

    const created: Order = {
      id: newId,
      customerName: payload.customerName,
      phone: payload.phone,
      city: payload.city,
      zip: payload.zip,
      address: payload.address,
      date: `۳۰ آذر • ${hours}:${minutes}`,
      subtotal: payload.subtotal,
      discount: payload.discount,
      shippingCost: payload.shippingCost,
      total: payload.total,
      status: 'در حال پردازش',
      paymentMethod: payload.paymentMethod,
      shippingMethod: payload.shippingMethod,
      items: orderItems,
    };

    setOrders((prev) => [created, ...prev]);

    // Deduct stock and update sold counts
    setProducts((prev) =>
      prev.map((prod) => {
        const ci = cart.find((c) => c.productId === prod.id);
        if (!ci) return prod;
        return {
          ...prod,
          stock: Math.max(0, prod.stock - ci.quantity),
          soldCount: prod.soldCount + ci.quantity,
        };
      }),
    );

    if (payload.paymentMethod === 'wallet' && walletBalance > 0) {
      setWalletBalance((prev) => Math.max(0, prev - payload.total));
    }

    pushActivity(`ثبت سفارش جدید توسط ${payload.customerName}`, newId, 'success');
    setLastCreatedOrder(created);
    setCart([]);
    showToast(`سفارش ${newId} با موفقیت ثبت شد.`, 'success');
    return created;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order)),
    );
    pushActivity(`تغییر وضعیت سفارش به ${status}`, orderId, 'tertiary');
    showToast(`وضعیت سفارش ${orderId} به «${status}» تغییر کرد.`, 'success');
  };

  const addProduct: MarketContextValue['addProduct'] = (productData) => {
    const newId = `prod-${Date.now()}`;
    const newProduct: Product = {
      ...productData,
      id: newId,
      rating: 4.8,
      reviewCount: 0,
      qaCount: 0,
      soldCount: 0,
      monthlyRevenueMillion: 0,
    };
    setProducts((prev) => [newProduct, ...prev]);
    pushActivity(`افزودن محصول جدید: ${productData.shortName}`, productData.sku, 'primary');
    showToast('محصول جدید با موفقیت ثبت شد.', 'success');
  };

  const updateProduct = (productId: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((prod) => (prod.id === productId ? { ...prod, ...updates } : prod)),
    );
    showToast('اطلاعات محصول به‌روزرسانی شد.', 'success');
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((prod) => prod.id !== productId));
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    setWishlist((prev) => prev.filter((id) => id !== productId));
    showToast('محصول از فروشگاه حذف شد.', 'info');
  };

  const addCoupon = (coupon: Coupon): boolean => {
    const normalized = coupon.code.trim().toUpperCase();
    if (!normalized) return false;
    if (coupons.some((c) => c.code === normalized)) {
      showToast('این کد تخفیف قبلاً ثبت شده است.', 'error');
      return false;
    }
    setCoupons((prev) => [{ ...coupon, code: normalized }, ...prev]);
    pushActivity('تعریف کد تخفیف جدید', normalized, 'primary');
    showToast(`کد تخفیف ${normalized} ایجاد شد.`, 'success');
    return true;
  };

  const toggleCoupon = (code: string) => {
    setCoupons((prev) =>
      prev.map((c) => (c.code === code ? { ...c, active: !c.active } : c)),
    );
    showToast(`وضعیت کد تخفیف ${code} تغییر کرد.`, 'info');
  };

  const deleteCoupon = (code: string) => {
    setCoupons((prev) => prev.filter((c) => c.code !== code));
    showToast(`کد تخفیف ${code} حذف شد.`, 'info');
  };

  const submitReview = (productId: string, author: string, rating: number, text: string) => {
    const newRev: ProductReview = {
      id: `rev-${Date.now()}`,
      productId,
      author: author.trim() || 'کاربر مارکت‌پلاس',
      rating,
      text: text.trim(),
      date: '۳۰ آذر ۱۴۰۵',
      verified: true,
      status: 'pending',
    };
    setReviews((prev) => [newRev, ...prev]);
    pushActivity(`ثبت دیدگاه جدید توسط ${newRev.author}`, undefined, 'primary');
    showToast('دیدگاه شما ثبت شد و پس از تأیید مدیر نمایش داده می‌شود.', 'success');
  };

  const moderateReview = (reviewId: string, status: 'approved' | 'rejected') => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, status } : r)),
    );
    if (status === 'approved') {
      const target = reviews.find((r) => r.id === reviewId);
      if (target) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === target.productId ? { ...p, reviewCount: p.reviewCount + 1 } : p,
          ),
        );
      }
      showToast('دیدگاه با موفقیت منتشر شد.', 'success');
    } else {
      showToast('دیدگاه رد شد.', 'info');
    }
  };

  const submitQuestion = (productId: string, author: string, question: string) => {
    const newQ: ProductQuestion = {
      id: `qa-${Date.now()}`,
      productId,
      author: author.trim() || 'کاربر مهمان',
      question: question.trim(),
      answer: 'پاسخ کارشناس مارکت‌پلاس: پرسش شما ثبت شد؛ تیم فنی به‌زودی پاسخ دقیق را ثبت خواهد کرد.',
      date: '۳۰ آذر ۱۴۰۵',
    };
    setQuestions((prev) => [newQ, ...prev]);
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, qaCount: p.qaCount + 1 } : p)),
    );
    showToast('پرسش شما با موفقیت ثبت شد.', 'success');
  };

  const enrollCourse = (courseId: string, title: string) => {
    if (enrolledCourses.includes(courseId)) {
      showToast('شما قبلاً در این دوره ثبت‌نام کرده‌اید.', 'info');
      return;
    }
    setEnrolledCourses((prev) => [...prev, courseId]);
    pushActivity(`ثبت‌نام در دوره «${title}»`, undefined, 'success');
    showToast('ثبت‌نام در دوره با موفقیت انجام شد.', 'success');
  };

  return (
    <MarketContext.Provider
      value={{
        view,
        selectedProductId,
        selectedCategory,
        searchQuery,
        adminSection,
        wishlistOpen,
        products,
        cart,
        cartCount,
        wishlist,
        orders,
        coupons,
        reviews,
        questions,
        activities,
        enrolledCourses,
        walletBalance,
        lastCreatedOrder,
        toast,
        navigate,
        setSearchQuery,
        setSelectedCategory,
        setAdminSection,
        setWishlistOpen,
        showToast,
        dismissToast,
        addToCart,
        updateCartQty,
        removeCartItem,
        clearCart,
        toggleWishlist,
        placeOrder,
        updateOrderStatus,
        addProduct,
        updateProduct,
        deleteProduct,
        addCoupon,
        toggleCoupon,
        deleteCoupon,
        submitReview,
        moderateReview,
        submitQuestion,
        enrollCourse,
      }}
    >
      {children}
    </MarketContext.Provider>
  );
}

export function useMarket() {
  const ctx = useContext(MarketContext);
  if (!ctx) {
    throw new Error('useMarket must be used inside MarketProvider');
  }
  return ctx;
}
