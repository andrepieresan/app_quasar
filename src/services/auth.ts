import { computed, reactive } from 'vue';
import { api } from 'src/services/api';
import type { LoginPayload, PublicUser, UserRole } from 'src/types/api';

const tokenKey = 'portfolio_api_token';
const userKey = 'portfolio_api_user';

type AuthState = {
  token: string | null;
  user: PublicUser | null;
};

function readStoredUser() {
  const storedUser = localStorage.getItem(userKey);

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser) as PublicUser;
  } catch {
    localStorage.removeItem(userKey);
    return null;
  }
}

export const authState = reactive<AuthState>({
  token: localStorage.getItem(tokenKey),
  user: readStoredUser(),
});

export const isAuthenticated = computed(() => Boolean(authState.token));

export const currentRole = computed(() => authState.user?.role ?? null);

export const canManage = computed(() => currentRole.value === 'gestor' || currentRole.value === 'master');

export function setSession(token: string, user: PublicUser) {
  authState.token = token;
  authState.user = user;
  localStorage.setItem(tokenKey, token);
  localStorage.setItem(userKey, JSON.stringify(user));
}

export function clearSession() {
  authState.token = null;
  authState.user = null;
  localStorage.removeItem(tokenKey);
  localStorage.removeItem(userKey);
}

export async function login(payload: LoginPayload) {
  const session = await api.login(payload);
  setSession(session.token, session.user);
  return session;
}

export async function refreshProfile() {
  if (!authState.token) {
    return null;
  }

  const { user } = await api.me(authState.token);
  const mergedUser = {
    ...authState.user,
    ...user,
  };

  authState.user = mergedUser;
  localStorage.setItem(userKey, JSON.stringify(mergedUser));

  return mergedUser;
}

export function hasRole(roles?: UserRole[]) {
  if (!roles || roles.length === 0) {
    return true;
  }

  return Boolean(authState.user?.role && roles.includes(authState.user.role));
}

export function requireToken() {
  if (!authState.token) {
    throw new Error('Sessao expirada');
  }

  return authState.token;
}
