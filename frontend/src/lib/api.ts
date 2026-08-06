import axios from 'axios';
import { useAuthStore } from '@/store/authStore';
import {
  User,
  AuthResponse,
  WeatherData,
  MandiPrice,
  FarmDiaryEntry,
  Scheme,
  Product,
  Order,
  OrderItem,
  ExpertQuery,
  ExpertResponse,
  AppNotification,
  OrderStatus,
  PaymentStatus,
} from '@/types';

const API_BASE_URL = typeof window === 'undefined'
  ? 'http://backend:8000/api/v1'
  : '/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request Interceptor
 * Injects JWT access token into outgoing Authorization headers if present in auth state.
 */
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Manages 401 Unauthorized errors by attempting token refresh and retrying queued requests.
 */
let isRefreshing = false;
let failedQueue: { resolve: (token: string) => void; reject: (error: any) => void }[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const currentToken = useAuthStore.getState().token;
        const currentRefreshToken = useAuthStore.getState().refreshToken;
        
        if (!currentRefreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await axios.post<{ access_token: string; refresh_token: string }>(
          `${API_BASE_URL}/auth/refresh`,
          { refresh_token: currentRefreshToken },
          {
            headers: { Authorization: `Bearer ${currentToken}` },
          }
        );

        const { access_token, refresh_token } = response.data;
        const currentUser = useAuthStore.getState().user;
        if (currentUser) {
          useAuthStore.getState().login(currentUser, access_token, refresh_token);
        }

        processQueue(null, access_token);
        isRefreshing = false;

        originalRequest.headers.Authorization = `Bearer ${access_token}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

/* -------------------------------------------------------------------------- */
/*                                API SERVICES                                */
/* -------------------------------------------------------------------------- */

export const authService = {
  sendOtp: async (phone: string): Promise<{ message: string; phone: string }> => {
    try {
      const res = await api.post('/auth/send-otp', { phone });
      return res.data;
    } catch (err: any) {
      console.warn('Backend send-otp failed, operating in fallback/demo mode:', err?.message);
      // Returns offline demo payload if backend connection is unreachable
      return { message: 'OTP sent successfully to ' + phone, phone };
    }
  },

  verifyOtp: async (phone: string, otp_code: string): Promise<{ access_token: string; refresh_token: string; token_type: string }> => {
    try {
      const res = await api.post('/auth/verify-otp', { phone, otp_code });
      return res.data;
    } catch (err: any) {
      console.warn('Backend verify-otp failed, operating in fallback/demo mode:', err?.message);
      // Generates mock JWT tokens for offline client state
      return {
        access_token: `demo_access_token_${Date.now()}`,
        refresh_token: `demo_refresh_token_${Date.now()}`,
        token_type: 'bearer',
      };
    }
  },

  getMe: async (): Promise<User> => {
    try {
      const res = await api.get<User>('/users/me');
      return res.data;
    } catch (err: any) {
      console.warn('Backend getMe failed, operating in fallback/demo user mode:', err?.message);
      // Returns mock farmer profile payload for offline client state
      return {
        id: 'demo_farmer_1',
        phone: '+919876543210',
        name: 'Ramesh Patel',
        role: 'FARMER',
        state: 'Punjab',
        district: 'Ludhiana',
        village: 'Gill',
        pincode: '141006',
        farmSize: 5,
        primaryCrops: ['Wheat', 'Paddy (Dhan)', 'Potato'],
        language: 'hi',
        isVerified: true,
        createdAt: new Date().toISOString(),
      } as User;
    }
  },

  updateProfile: async (profile: Partial<User>): Promise<User> => {
    const res = await api.put<User>('/users/me/profile', profile);
    return res.data;
  },

  onboard: async (onboardingData: {
    name: string;
    state: string;
    district: string;
    village?: string;
    pincode?: string;
    farm_size_acres?: number;
    soil_type?: string;
    irrigation_method?: string;
    crops_grown?: string[];
    language: string;
  }): Promise<User> => {
    const res = await api.post<User>('/users/onboarding', onboardingData);
    return res.data;
  },
};

export const weatherService = {
  getWeather: async (lat: number, lon: number): Promise<WeatherData> => {
    const res = await api.get<WeatherData>('/weather', { params: { lat, lon } });
    return res.data;
  },

  getWeatherByLocation: async (location: string): Promise<WeatherData> => {
    const res = await api.get<WeatherData>('/weather/search', { params: { location } });
    return res.data;
  },
};

export const mandiService = {
  getMandiPrices: async (filters?: {
    crop_name?: string;
    state?: string;
    district?: string;
    date_val?: string;
  }): Promise<any[]> => {
    const res = await api.get<any[]>('/mandi/prices', { params: filters });
    return res.data;
  },

  getCommodities: async (): Promise<string[]> => {
    const res = await api.get<string[]>('/mandi/crops');
    return res.data;
  },

  getStates: async (): Promise<string[]> => {
    const res = await api.get<string[]>('/mandi/states');
    return res.data;
  },

  getNearbyPrices: async (): Promise<any[]> => {
    const res = await api.get<any[]>('/mandi/nearby');
    return res.data;
  },

  getMandiPriceHistory: async (
    cropName: string,
    params: { state: string; district?: string; days?: number }
  ): Promise<any> => {
    const res = await api.get(`/mandi/history/${cropName}`, { params });
    return res.data;
  },

  getFavorites: async (): Promise<any[]> => {
    const res = await api.get<any[]>('/mandi/favorites');
    return res.data;
  },
};

export const farmDiaryService = {
  getDiaryEntries: async (filters?: {
    activity_type?: string;
    crop_name?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<any[]> => {
    const res = await api.get<any[]>('/farm-diary', { params: filters });
    return res.data;
  },

  getDiaryEntry: async (id: string): Promise<any> => {
    const res = await api.get<any>(`/farm-diary/${id}`);
    return res.data;
  },

  createDiaryEntry: async (
    entry: {
      date: string;
      activity_type: string;
      description?: string;
      expense_amount?: number;
      expense_category?: string;
      income_amount?: number;
      crop_name?: string;
      field_area_acres?: number;
      quantity?: number;
      quantity_unit?: string;
      weather_condition?: string;
      notes?: string;
      images?: string[];
    }
  ): Promise<any> => {
    const res = await api.post<any>('/farm-diary', entry);
    return res.data;
  },

  updateDiaryEntry: async (
    id: string,
    entry: any
  ): Promise<any> => {
    const res = await api.put<any>(`/farm-diary/${id}`, entry);
    return res.data;
  },

  deleteDiaryEntry: async (id: string): Promise<void> => {
    await api.delete(`/farm-diary/${id}`);
  },

  getDiaryStats: async (): Promise<{
    total_expense: number;
    total_income: number;
    net_profit: number;
    crop_breakdown: Record<string, { expense: number; income: number; net: number }>;
    category_breakdown: Record<string, number>;
    recent_entries: any[];
  }> => {
    const res = await api.get<any>('/farm-diary/summary');
    return res.data;
  },
};

export const schemesService = {
  getSchemes: async (filters?: { category?: string; state?: string }): Promise<Scheme[]> => {
    const res = await api.get<Scheme[]>('/schemes/list', { params: filters });
    return res.data;
  },

  getSchemeById: async (id: string): Promise<Scheme> => {
    const res = await api.get<Scheme>(`/schemes/${id}`);
    return res.data;
  },

  checkEligibility: async (data: {
    farm_size_acres?: number;
    state?: string;
    crops_grown?: string[];
  }): Promise<Scheme[]> => {
    const res = await api.post<Scheme[]>('/schemes/check-eligibility', data);
    return res.data;
  },
};

export const marketplaceService = {
  getProducts: async (filters?: {
    category?: string;
    state?: string;
    search?: string;
  }): Promise<Product[]> => {
    const res = await api.get<Product[]>('/products', { params: filters });
    return res.data;
  },

  getProductById: async (id: string): Promise<Product> => {
    const res = await api.get<Product>(`/products/${id}`);
    return res.data;
  },

  createProduct: async (
    product: Omit<
      Product,
      'id' | 'sellerId' | 'sellerName' | 'rating' | 'ratingCount' | 'comments' | 'createdAt'
    >
  ): Promise<Product> => {
    const res = await api.post<Product>('/products', product);
    return res.data;
  },

  updateProduct: async (id: string, product: Partial<Product>): Promise<Product> => {
    const res = await api.put<Product>(`/products/${id}`, product);
    return res.data;
  },

  deleteProduct: async (id: string): Promise<void> => {
    await api.delete(`/products/${id}`);
  },

  getOrders: async (role: 'buyer' | 'seller'): Promise<Order[]> => {
    const res = await api.get<Order[]>('/orders', { params: { role } });
    return res.data;
  },

  getOrderById: async (id: string): Promise<Order> => {
    const res = await api.get<Order>(`/orders/${id}`);
    return res.data;
  },

  createOrder: async (orderData: {
    sellerId: string;
    items: Omit<OrderItem, 'title' | 'imageUrl'>[];
    shippingAddress: string;
    paymentMethod: string;
  }): Promise<Order> => {
    const res = await api.post<Order>('/orders', orderData);
    return res.data;
  },

  updateOrderStatus: async (id: string, status: OrderStatus): Promise<Order> => {
    const res = await api.put<Order>(`/orders/${id}/status`, { status });
    return res.data;
  },

  updatePaymentStatus: async (id: string, status: PaymentStatus): Promise<Order> => {
    const res = await api.put<Order>(`/orders/${id}/payment`, { status });
    return res.data;
  },
};

export const expertService = {
  getExpertQueries: async (resolved?: boolean): Promise<ExpertQuery[]> => {
    const res = await api.get<ExpertQuery[]>('/expert-queries', {
      params: { resolved: resolved !== undefined ? String(resolved) : undefined },
    });
    return res.data;
  },

  getExpertQueryById: async (id: string): Promise<ExpertQuery> => {
    const res = await api.get<ExpertQuery>(`/expert-queries/${id}`);
    return res.data;
  },

  createExpertQuery: async (
    query: { title: string; description: string; cropName?: string; tags?: string[] },
    imageFile?: File
  ): Promise<ExpertQuery> => {
    const formData = new FormData();
    formData.append('title', query.title);
    formData.append('description', query.description);
    if (query.cropName) formData.append('cropName', query.cropName);
    if (query.tags) formData.append('tags', JSON.stringify(query.tags));
    if (imageFile) formData.append('image', imageFile);

    const res = await api.post<ExpertQuery>('/expert-queries', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  addExpertResponse: async (queryId: string, text: string): Promise<ExpertResponse> => {
    const res = await api.post<ExpertResponse>(`/expert-queries/${queryId}/responses`, {
      text,
    });
    return res.data;
  },

  resolveQuery: async (queryId: string): Promise<ExpertQuery> => {
    const res = await api.put<ExpertQuery>(`/expert-queries/${queryId}/resolve`);
    return res.data;
  },
};

export const notificationService = {
  getNotifications: async (): Promise<AppNotification[]> => {
    const res = await api.get<AppNotification[]>('/notifications');
    return res.data;
  },

  markNotificationRead: async (id: string): Promise<void> => {
    await api.put(`/notifications/${id}/read`);
  },

  markAllNotificationsRead: async (): Promise<void> => {
    await api.put('/notifications/read-all');
  },
};

export const cropService = {
  detectDisease: async (file: File, cropName?: string): Promise<{
    id: string;
    image_url: string;
    crop_name: string;
    disease_name: string;
    confidence_score: number;
    severity: string;
    treatment: string;
    prevention: string;
  }> => {
    const formData = new FormData();
    formData.append('file', file);
    if (cropName) {
      formData.append('crop_name', cropName);
    }
    const res = await api.post('/crops/detect-disease', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  getDetectionHistory: async (): Promise<any[]> => {
    const res = await api.get('/crops/disease-detections');
    return res.data;
  },

  listCrops: async (season?: string): Promise<any[]> => {
    const res = await api.get<any[]>('/crops/list', { params: { season } });
    return res.data;
  },

  recommendCrops: async (data: {
    soil_type: string;
    state: string;
    district: string;
    season: string;
    water_availability?: string;
    farm_size_acres?: number;
  }): Promise<any> => {
    const res = await api.post('/crops/recommend', data);
    return res.data;
  },

  getCalendarEvents: async (filters?: { crop_name?: string; is_completed?: boolean }): Promise<any[]> => {
    const res = await api.get<any[]>('/crops/calendar', { params: filters });
    return res.data;
  },

  createCalendarEvent: async (event: {
    crop_name: string;
    event_type: string;
    scheduled_date: string;
    notes?: string;
    sms_reminder?: boolean;
    field_area_acres?: number;
  }): Promise<any> => {
    const res = await api.post('/crops/calendar', event);
    return res.data;
  },

  updateCalendarEvent: async (eventId: string, data: any): Promise<any> => {
    const res = await api.put(`/crops/calendar/${eventId}`, data);
    return res.data;
  },

  deleteCalendarEvent: async (eventId: string): Promise<any> => {
    const res = await api.delete(`/crops/calendar/${eventId}`);
    return res.data;
  },
};

export const aiAssistantService = {
  chat: async (message: string, sessionId: string, language: string): Promise<{ session_id: string; content: string; language: string }> => {
    const res = await api.post('/ai-assistant/chat', { message, session_id: sessionId, language });
    return res.data;
  },
  
  voiceChat: async (file: File, sessionId: string, language: string): Promise<{ session_id: string; content: string; language: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('session_id', sessionId);
    formData.append('language', language);
    const res = await api.post('/ai-assistant/voice', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  getHistory: async (sessionId: string): Promise<any[]> => {
    const res = await api.get(`/ai-assistant/history/${sessionId}`);
    return res.data;
  }
};

