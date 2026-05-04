export const userRoles = ['vendedor', 'gestor', 'master'] as const;

export type UserRole = (typeof userRoles)[number];

export type PublicUser = {
  id: string;
  sub?: string;
  name?: string;
  email: string;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
};

export type StoreSeller = PublicUser & {
  assignedAt?: string;
};

export type Store = {
  id: string;
  name: string;
  description: string | null;
  city: string | null;
  commissionRate: number;
  active: boolean;
  manager: PublicUser | null;
  sellers: StoreSeller[];
  createdAt?: string;
  updatedAt?: string;
};

export type ProductStore = {
  id: string;
  name: string;
  city: string | null;
  active: boolean;
};

export type Product = {
  id: string;
  name: string;
  description: string | null;
  sku: string | null;
  quantity: number;
  location: string | null;
  store: ProductStore;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateUserPayload = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  user: PublicUser;
};

export type ForgotPasswordResponse = {
  message: string;
  resetToken?: string;
  expiresAt?: string;
};

export type ResetPasswordPayload = {
  token: string;
  newPassword: string;
};

export type CreateStorePayload = {
  name: string;
  description?: string | null;
  city?: string | null;
  commissionRate?: number;
  active?: boolean;
};

export type UpdateStorePayload = Partial<CreateStorePayload>;

export type CreateProductPayload = {
  name: string;
  description?: string | null;
  sku?: string | null;
  quantity?: number;
  location?: string | null;
};

export type UpdateProductPayload = Partial<CreateProductPayload>;

export type ApiWelcome = {
  message: string;
};

export type ApiCheck = {
  status: string;
};

export type ApiMessage = {
  message: string;
};
