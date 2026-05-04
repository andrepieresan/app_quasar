<template>
  <q-layout view="lHh Lpr lFf" class="app-layout">
    <q-header class="app-header">
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="toggleLeftDrawer">
          <q-tooltip>Menu</q-tooltip>
        </q-btn>

        <q-toolbar-title class="row items-center no-wrap">
          <q-icon name="inventory_2" size="28px" class="q-mr-sm text-accent" />
          <span>STORE DA GALERA</span>
        </q-toolbar-title>

        <q-chip dense square color="blue-1" text-color="primary" icon="shield">
          {{ roleLabel }}
        </q-chip>

        <q-btn flat round icon="logout" aria-label="Sair" @click="logout">
          <q-tooltip>Sair</q-tooltip>
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered class="app-drawer" :width="270">
      <div class="drawer-brand">
        <div class="drawer-brand__mark">
          <q-icon name="storefront" size="28px" />
        </div>
        <div>
          <div class="text-weight-bold">Store da galera</div>
          <div class="text-caption text-grey-7">{{ userEmail }}</div>
        </div>
      </div>

      <q-list padding>
        <q-item
          v-for="item in visibleNavItems"
          :key="item.to"
          v-ripple
          clickable
          :to="item.to"
          active-class="drawer-link--active"
          class="drawer-link"
        >
          <q-item-section avatar>
            <q-icon :name="item.icon" />
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ item.label }}</q-item-label>
            <q-item-label caption>{{ item.caption }}</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { authState, clearSession } from 'src/services/auth';
import type { UserRole } from 'src/types/api';

type NavItem = {
  label: string;
  caption: string;
  icon: string;
  to: string;
  roles?: UserRole[];
};

const router = useRouter();
const leftDrawerOpen = ref(false);

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    caption: 'Resumo da API',
    icon: 'space_dashboard',
    to: '/dashboard',
  },
  {
    label: 'Lojas',
    caption: 'Cadastro e vendedores',
    icon: 'store',
    to: '/stores',
  },
  {
    label: 'Produtos',
    caption: 'Estoque por loja',
    icon: 'inventory',
    to: '/products',
  },
  {
    label: 'Usuarios',
    caption: 'Perfis e acesso',
    icon: 'group',
    to: '/users',
    roles: ['gestor', 'master'],
  },
  {
    label: 'Perfil',
    caption: 'Sessao atual',
    icon: 'account_circle',
    to: '/profile',
  },
];

const visibleNavItems = computed(() =>
  navItems.filter(
    (item) =>
      !item.roles || Boolean(authState.user?.role && item.roles.includes(authState.user.role)),
  ),
);

const roleLabel = computed(() => {
  const role = authState.user?.role;

  if (role === 'master') {
    return 'Master';
  }

  if (role === 'gestor') {
    return 'Gestor';
  }

  return 'Vendedor';
});

const userEmail = computed(() => authState.user?.email ?? 'sessao ativa');

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}

async function logout() {
  clearSession();
  await router.push('/login');
}
</script>
