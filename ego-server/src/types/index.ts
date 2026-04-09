export interface IUser {
  id: number;
  username: string;
  email: string;
  phone?: string;
  password: string;
  avatar?: string;
  role: UserRole;
  status: UserStatus;
  tenantId?: number;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  MERCHANT_ADMIN = 'MERCHANT_ADMIN',
  MERCHANT_STAFF = 'MERCHANT_STAFF',
  PROMOTER = 'PROMOTER'
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  BANNED = 'BANNED',
  PENDING = 'PENDING'
}

export interface IMerchant {
  id: number;
  name: string;
  contactName: string;
  contactPhone: string;
  email: string;
  businessLicense?: string;
  status: MerchantStatus;
  packageId?: number;
  commissionRate: number;
  balance: number;
  frozenBalance: number;
  createdAt: Date;
  updatedAt: Date;
}

export enum MerchantStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  SUSPENDED = 'SUSPENDED'
}

export interface IProduct {
  id: number;
  merchantId: number;
  name: string;
  subtitle?: string;
  description: string;
  categoryId: number;
  price: number;
  originalPrice?: number;
  stock: number;
  images: string;
  detailImages?: string;
  status: ProductStatus;
  isFeatured: boolean;
  viewCount: number;
  saleCount: number;
  supportDineIn: boolean;
  supportPickup: boolean;
  supportDelivery: boolean;
  brandId?: number;
  origin?: string;
  code?: string;
  presellEnabled?: boolean;
  presellDeliveryTime?: Date;
  promotionEnabled?: boolean;
  groupPrice?: number;
  groupPeople?: number;
  createdAt: Date;
  updatedAt: Date;
}

export enum ProductStatus {
  DRAFT = 'DRAFT',
  PENDING_REVIEW = 'PENDING_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  OFFLINE = 'OFFLINE'
}

export interface IOrder {
  id: number;
  orderNo: string;
  userId: number;
  merchantId: number;
  productId: number;
  amount: number;
  status: OrderStatus;
  paymentMethod?: string;
  paymentAt?: Date;
  shippingAddress: string;
  remark?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum OrderStatus {
  PENDING_PAYMENT = 'PENDING_PAYMENT',
  PAID = 'PAID',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REFUNDING = 'REFUNDING',
  REFUNDED = 'REFUNDED'
}

export interface IPromoter {
  id: number;
  userId: number;
  merchantId?: number;
  level: number;
  totalCommission: number;
  withdrawnAmount: number;
  pendingCommission: number;
  status: PromoterStatus;
  createdAt: Date;
  updatedAt: Date;
}

export enum PromoterStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  FROZEN = 'FROZEN'
}

export interface IRole {
  id: number;
  name: string;
  code: string;
  description?: string;
  permissions: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IPermission {
  id: number;
  name: string;
  code: string;
  module: string;
  description?: string;
  createdAt: Date;
}

export interface IApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

export interface IPaginationResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface IJwtPayload {
  userId: number;
  role: UserRole;
  tenantId?: number;
}

export interface IRequestWithUser extends Express.Request {
  user?: IJwtPayload;
  tenantId?: number;
}