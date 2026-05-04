import type {
  ApiCheck,
  ApiMessage,
  ApiWelcome,
  CreateProductPayload,
  CreateStorePayload,
  CreateUserPayload,
  ForgotPasswordResponse,
  LoginPayload,
  LoginResponse,
  Product,
  PublicUser,
  ResetPasswordPayload,
  Store,
  UpdateProductPayload,
  UpdateStorePayload,
} from 'src/types/api';

const apiBaseUrl = (process.env.API_URL || 'http://localhost:3333').replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
};

function readErrorMessage(data: unknown, fallback: string) {
  if (typeof data === 'object' && data !== null) {
    const record = data as Record<string, unknown>;
    const error = record.error;
    const message = record.message;

    if (typeof error === 'string') {
      return error;
    }

    if (typeof message === 'string') {
      return message;
    }
  }

  return fallback;
}

async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers({
    Accept: 'application/json',
  });

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`);
  }

  const requestInit: RequestInit = {
    method: options.method ?? 'GET',
    headers,
  };

  if (options.body !== undefined) {
    requestInit.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${apiBaseUrl}${path}`, requestInit);

  const contentType = response.headers.get('content-type');
  const data = contentType?.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    throw new ApiError(readErrorMessage(data, 'Falha na comunicacao com a API'), response.status, data);
  }

  return data as T;
}

export const api = {
  baseUrl: apiBaseUrl,

  root() {
    return apiRequest<ApiWelcome>('/');
  },

  check() {
    return apiRequest<ApiCheck>('/check');
  },

  createUser(payload: CreateUserPayload) {
    return apiRequest<PublicUser>('/user/store', {
      method: 'POST',
      body: payload,
    });
  },

  login(payload: LoginPayload) {
    return apiRequest<LoginResponse>('/login', {
      method: 'POST',
      body: payload,
    });
  },

  forgotPassword(email: string) {
    return apiRequest<ForgotPasswordResponse>('/forgot-password', {
      method: 'POST',
      body: { email },
    });
  },

  resetPassword(payload: ResetPasswordPayload) {
    return apiRequest<ApiMessage>('/reset-password', {
      method: 'POST',
      body: payload,
    });
  },

  me(token: string) {
    return apiRequest<{ user: PublicUser }>('/user/me', { token });
  },

  users(token: string) {
    return apiRequest<PublicUser[]>('/users', { token });
  },

  stores(token: string) {
    return apiRequest<Store[]>('/stores', { token });
  },

  store(storeId: string, token: string) {
    return apiRequest<Store>(`/stores/${encodeURIComponent(storeId)}`, { token });
  },

  createStore(payload: CreateStorePayload, token: string) {
    return apiRequest<Store>('/stores', {
      method: 'POST',
      body: payload,
      token,
    });
  },

  updateStore(storeId: string, payload: UpdateStorePayload, token: string) {
    return apiRequest<Store>(`/stores/${encodeURIComponent(storeId)}`, {
      method: 'PATCH',
      body: payload,
      token,
    });
  },

  addSeller(storeId: string, sellerId: string, token: string) {
    return apiRequest<Store>(`/stores/${encodeURIComponent(storeId)}/sellers`, {
      method: 'POST',
      body: { sellerId },
      token,
    });
  },

  removeSeller(storeId: string, sellerId: string, token: string) {
    return apiRequest<ApiMessage>(
      `/stores/${encodeURIComponent(storeId)}/sellers/${encodeURIComponent(sellerId)}`,
      {
        method: 'DELETE',
        token,
      },
    );
  },

  products(token: string) {
    return apiRequest<Product[]>('/products', { token });
  },

  product(productId: string, token: string) {
    return apiRequest<Product>(`/products/${encodeURIComponent(productId)}`, { token });
  },

  updateProduct(productId: string, payload: UpdateProductPayload, token: string) {
    return apiRequest<Product>(`/products/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      body: payload,
      token,
    });
  },

  deleteProduct(productId: string, token: string) {
    return apiRequest<ApiMessage>(`/products/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
      token,
    });
  },

  storeProducts(storeId: string, token: string) {
    return apiRequest<Product[]>(`/stores/${encodeURIComponent(storeId)}/products`, { token });
  },

  createProduct(storeId: string, payload: CreateProductPayload, token: string) {
    return apiRequest<Product>(`/stores/${encodeURIComponent(storeId)}/products`, {
      method: 'POST',
      body: payload,
      token,
    });
  },
};
