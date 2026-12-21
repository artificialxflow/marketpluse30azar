export type AppView =
  | 'home'
  | 'product'
  | 'cart'
  | 'admin'
  | 'learning'
  | 'tracking';

export type AdminSection =
  | 'dashboard'
  | 'products'
  | 'orders'
  | 'customers'
  | 'categories'
  | 'discounts'
  | 'reviews';

export interface ProductColorOption {
  name: string;
  swatchClass: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  author: string;
  rating: number;
  text: string;
  date: string;
  verified: boolean;
  status: 'approved' | 'pending' | 'rejected';
}

export interface ProductQuestion {
  id: string;
  productId: string;
  question: string;
  answer: string;
  author: string;
  date: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  shortName: string;
  brand: string;
  categoryId: string;
  categoryName: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  stock: number;
  rating: number;
  reviewCount: number;
  qaCount: number;
  soldCount: number;
  monthlyRevenueMillion: number;
  image: string;
  badge?: string;
  badgeTone?: 'error' | 'success' | 'info' | 'secondary';
  shortDesc: string;
  description: string[];
  colors: ProductColorOption[];
  warranties: string[];
  specs: ProductSpec[];
  featuredOffer?: boolean;
  isNew?: boolean;
  isBestseller?: boolean;
  deliveryText: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  icon: 'headphones' | 'laptop' | 'watch' | 'keyboard' | 'coffee' | 'school';
  baseCount: number;
  unitLabel: string;
  isLearning?: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
  selectedColor: string;
  selectedWarranty: string;
}

export type OrderStatus =
  | 'در حال پردازش'
  | 'ارسال‌شده'
  | 'تحویل‌شده'
  | 'لغوشده';

export interface OrderItemSummary {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  color: string;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  city: string;
  zip: string;
  address: string;
  date: string;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
  paymentMethod: 'shaparak' | 'wallet';
  shippingMethod: 'express' | 'post';
  items: OrderItemSummary[];
}

export interface Coupon {
  code: string;
  discountPercent: number;
  maxAmount?: number;
  description: string;
  active: boolean;
}

export interface ActivityEvent {
  id: string;
  text: string;
  codeRef?: string;
  timeAgo: string;
  tone: 'success' | 'primary' | 'tertiary';
}

export interface CourseItem {
  id: string;
  title: string;
  instructor: string;
  duration: string;
  lessons: number;
  level: string;
  price: number;
  rating: number;
  students: number;
  description: string;
  category: string;
  syllabus: string[];
  image: string;
}
