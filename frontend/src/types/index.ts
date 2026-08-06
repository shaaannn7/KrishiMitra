export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: 'FARMER' | 'BUYER' | 'ADMIN' | 'EXPERT';
  state: string;
  district: string;
  taluka?: string;
  language: 'hi' | 'en' | 'mr' | 'pa' | 'ta';
  avatarUrl?: string;
  createdAt: string;
  isVerified: boolean;
  farmSize?: number; // in acres
  primaryCrops?: string[];
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface WeatherAlert {
  id: string;
  level: 'info' | 'warning' | 'danger';
  title: string;
  description: string;
  timestamp: string;
}

export interface WeatherForecast {
  date: string;
  temp: number;
  tempMin: number;
  tempMax: number;
  description: string;
  rainProbability: number; // percentage (0-100)
  icon: string; // Weather icon identifier (e.g. 'rain', 'sunny')
}

export interface WeatherData {
  location: string;
  temp: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windSpeed: number;
  description: string;
  icon: string;
  forecast: WeatherForecast[];
  alerts: WeatherAlert[];
}

export interface MandiPrice {
  id: string;
  commodity: string;
  market: string;
  state: string;
  district: string;
  minPrice: number; // per quintal
  maxPrice: number;
  modalPrice: number;
  priceDate: string;
  trend: 'up' | 'down' | 'stable';
  changePercentage: number;
}

export type ActivityType =
  | 'sowing'
  | 'irrigation'
  | 'fertilizer'
  | 'pesticide'
  | 'harvest'
  | 'sale'
  | 'expense'
  | 'other';

export interface FarmDiaryEntry {
  id: string;
  farmerId: string;
  date: string;
  cropName: string;
  activityType: ActivityType;
  description: string;
  cost: number;
  revenue?: number;
  notes?: string;
  attachments?: string[];
  createdAt: string;
}

export interface Scheme {
  id: string;
  title: string;
  description: string;
  eligibility: string[];
  benefits: string;
  documentsRequired: string[];
  howToApply: string;
  officialUrl?: string;
  category: string;
  state?: string; // empty means Central/All states
  datePosted: string;
}

export type ProductCategory =
  | 'seeds'
  | 'fertilizers'
  | 'pesticides'
  | 'machinery'
  | 'crops'
  | 'other';

export interface ProductComment {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  sellerId: string;
  sellerName: string;
  title: string;
  description: string;
  category: ProductCategory;
  price: number;
  unit: string; // e.g., 'kg', 'quintal', 'bag', 'hour', 'piece'
  stock: number;
  imageUrl: string;
  state: string;
  district: string;
  rating: number;
  ratingCount: number;
  comments: ProductComment[];
  createdAt: string;
}

export type OrderStatus = 'pending' | 'accepted' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type PaymentMethod = 'cod' | 'upi' | 'card' | 'net_banking';

export interface OrderItem {
  productId: string;
  title: string;
  imageUrl: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  sellerId: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  shippingAddress: string;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  createdAt: string;
  updatedAt: string;
}

export interface ExpertResponse {
  id: string;
  responderName: string;
  responderRole: 'EXPERT' | 'ADMIN';
  responderAvatar?: string;
  text: string;
  votes: number;
  isVerified: boolean;
  createdAt: string;
}

export interface ExpertQuery {
  id: string;
  farmerId: string;
  farmerName: string;
  title: string;
  description: string;
  cropName?: string;
  imageUrl?: string;
  responses: ExpertResponse[];
  tags: string[];
  resolved: boolean;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  type: 'weather' | 'mandi' | 'order' | 'expert' | 'system';
  isRead: boolean;
  createdAt: string;
  link?: string;
}
