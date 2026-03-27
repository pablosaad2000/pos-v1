
export enum OrderStatus {
  NEW = 'NEW',
  CONFIRMED = 'CONFIRMED',
  PREPARING = 'PREPARING',
  READY = 'READY',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  CASHIER = 'CASHIER',
  KITCHEN = 'KITCHEN',
  ADMIN = 'ADMIN'
}

export type Language = 'en' | 'ar';

export interface WorkingHours {
  day: string;
  open: string;
  close: string;
  isClosed: boolean;
}

export interface UserAccount {
  id: string;
  username: string;
  password?: string;
  fullName: string;
  role: UserRole;
}

export interface RestaurantSettings {
  nameEn: string;
  nameAr: string;
  sloganEn?: string;
  sloganAr?: string;
  backgroundImage: string;
  logo: string;
  primaryColor: string;
  accentColor: string;
  currencyAr: string;
  currencyEn: string;
  taxPercentage: number;
  serviceChargePercentage: number;
  minOrderValue: number;
  isOpen: boolean;
  // Accounts
  accounts: UserAccount[];
  // Social
  whatsapp?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  website?: string;
  // Contact
  phone?: string;
  addressAr?: string;
  addressEn?: string;
  email?: string;
  // Receipt
  receiptHeaderAr?: string;
  receiptFooterAr?: string;
  autoPrintReceipt: boolean;
  // UX
  borderRadius: string;
  showIngredients: boolean;
  workingHours: WorkingHours[];
  printerConfig?: {
    ip: string;
    port: number;
    connectionType: 'NETWORK' | 'USB' | 'BLUETOOTH';
    autoPrint: boolean;
    autoOpenDrawer: boolean;
  };
}

export interface PromoCode {
  code: string;
  discountPercentage: number;
  isActive: boolean;
  expiryDate?: string;
  minOrderValue?: number;
}

export interface Product {
  id: string;
  nameEn: string;
  nameAr: string;
  price: number;
  descriptionEn: string;
  descriptionAr: string;
  categoryId: string;
  image: string;
  isAvailable: boolean;
  stock: number;
  options?: {
    id: string;
    nameEn: string;
    nameAr: string;
    price: number;
  }[];
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  notes?: string;
  selectedOptions?: string[];
}

export interface Order {
  id: string;
  tableNumber: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  status: OrderStatus;
  createdAt: number;
  paymentStatus: 'UNPAID' | 'PAID';
}

export interface ServiceRequest {
  id: string;
  tableNumber: string;
  type: 'WAITER' | 'BILL';
  status: 'PENDING' | 'DONE';
  createdAt: number;
}

export interface Category {
  id: string;
  nameEn: string;
  nameAr: string;
  image?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  fullName: string;
}

export interface Table {
  id: string;
  tableNumber: string;
}
