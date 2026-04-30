/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum ServiceCategory {
  DESIGN = 'Design',
  WRITING = 'Writing',
  MARKETING = 'Marketing',
  LOCAL_SERVICES = 'Local Services',
}

export enum OrderStatus {
  PENDING = 'pending',
  PAID = 'paid', // Money in escrow
  IN_PROGRESS = 'in_progress',
  DELIVERED = 'delivered',
  COMPLETED = 'completed', // Money released to seller
  DISPUTED = 'disputed',
  CANCELLED = 'cancelled',
}

export enum PaymentMethod {
  ECOCASH = 'EcoCash',
  PAYPAL = 'PayPal',
  BANK_TRANSFER = 'Bank Transfer',
  M_PESA = 'M-Pesa',
  STRIPE = 'Stripe',
}

export interface Order {
  id: string;
  serviceId: string;
  serviceTitle: string;
  serviceCategory: ServiceCategory;
  sellerId: string;
  sellerName: string;
  buyerId: string;
  buyerName: string;
  amount: number;
  totalAmount: number;
  commission: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  createdAt: number;
  updatedAt: number;
  deliveredAt?: number;
  completedAt?: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phoneNumber: string;
  telegram?: string;
  discord?: string;
  country: string;
  skills: string[];
  bio: string;
  photoURL: string;
  rating: number;
  reviewCount: number;
  isAdmin?: boolean;
  plan?: 'starter' | 'standard';
  createdAt: number;
}

export interface ServiceListing {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerPhoto: string;
  sellerPhone: string;
  sellerTelegram?: string;
  sellerDiscord?: string;
  sellerEmail?: string;
  title: string;
  description: string;
  price: number;
  category: ServiceCategory;
  deliveryTime: string; // e.g., "2 days"
  isFeatured: boolean;
  status: 'active' | 'pending' | 'removed';
  rating: number;
  reviewCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface Review {
  id: string;
  serviceId: string;
  userId: string;
  userName: string;
  userPhoto: string;
  rating: number;
  comment: string;
  createdAt: number;
}

export interface Transaction {
  id: string;
  serviceId: string;
  serviceTitle: string;
  sellerId: string;
  buyerId: string;
  amount: number;
  commission: number;
  paymentMethod: PaymentMethod;
  status: 'pending' | 'paid' | 'cancelled';
  createdAt: number;
}
