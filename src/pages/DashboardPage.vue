<template>
  <q-page class="page-shell">
    <section class="page-header">
      <div>
        <q-badge color="accent" text-color="dark" class="q-mb-sm">GET /check</q-badge>
        <h1>Dashboard</h1>
        <p>{{ welcomeMessage }}</p>
      </div>
      <q-btn
        unelevated
        no-caps
        color="primary"
        icon="refresh"
        label="Atualizar"
        :loading="loading"
        @click="load"
      />
    </section>

    <section class="status-strip">
      <div class="status-strip__item">
        <q-icon name="dns" size="22px" />
        <span>{{ apiBaseUrl }}</span>
      </div>
      <q-chip square :color="isOnline ? 'green-1' : 'red-1'" :text-color="isOnline ? 'green-10' : 'red-10'">
        {{ checkStatus }}
      </q-chip>
    </section>

    <section class="stats-grid">
      <q-card v-for="stat in stats" :key="stat.label" flat bordered class="stat-card">
        <q-card-section>
          <div class="stat-card__icon" :class="stat.colorClass">
            <q-icon :name="stat.icon" size="26px" />
          </div>
          <div class="text-h4 text-weight-bold q-mt-md">{{ stat.value }}</div>
          <div class="text-body2 text-grey-7">{{ stat.label }}</div>
        </q-card-section>
      </q-card>
    </section>

    <section class="content-grid">
      <div class="content-panel">
        <div class="panel-heading">
          <div>
            <h2>Lojas recentes</h2>
            <p>GET /stores</p>
          </div>
          <q-btn flat round icon="store" aria-label="Ver lojas" to="/stores">
            <q-tooltip>Ver lojas</q-tooltip>
          </q-btn>
        </div>

        <q-list v-if="stores.length" separator>
          <q-item v-for="store in stores.slice(0, 5)" :key="store.id" clickable to="/stores">
            <q-item-section avatar>
              <q-avatar square color="blue-1" text-color="primary" icon="storefront" />
            </q-item-section>
            <q-item-section>
              <q-item-label>{{ store.name }}</q-item-label>
              <q-item-label caption>{{ store.city || 'Sem cidade' }} · {{ store.sellers.length }} vendedor(es)</q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-badge :color="store.active ? 'positive' : 'grey-6'">
                {{ store.active ? 'Ativa' : 'Inativa' }}
              </q-badge>
            </q-item-section>
          </q-item>
        </q-list>

        <q-banner v-else rounded class="empty-banner">Nenhuma loja encontrada.</q-banner>
      </div>

      <div class="content-panel">
        <div class="panel-heading">
          <div>
            <h2>Produtos recentes</h2>
            <p>GET /products</p>
          </div>
          <q-btn flat round icon="inventory" aria-label="Ver produtos" to="/products">
            <q-tooltip>Ver produtos</q-tooltip>
          </q-btn>
        </div>

        <q-list v-if="products.length" separator>
          <q-item v-for="product in products.slice(0, 5)" :key="product.id" clickable to="/products">
            <q-item-section avatar>
              <q-avatar square color="orange-1" text-color="orange-10" icon="inventory_2" />
            </q-item-section>
            <q-item-section>
              <q-item-label>{{ product.name }}</q-item-label>
              <q-item-label caption>{{ product.store.name }} · {{ product.sku || 'Sem SKU' }}</q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-badge color="blue-grey-8">{{ product.quantity }}</q-badge>
            </q-item-section>
          </q-item>
        </q-list>

        <q-banner v-else rounded class="empty-banner">Nenhum produto encontrado.</q-banner>
      </div>
    </section>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useQuasar } from 'quasar';
import { api } from 'src/services/api';
import { authState, canManage, requireToken } from 'src/services/auth';
import type { Product, PublicUser, Store } from 'src/types/api';

const $q = useQuasar();
const apiBaseUrl = api.baseUrl;
const loading = ref(false);
const welcomeMessage = ref('Bem-vindo a API DA GALERA!');
const checkStatus = ref('verificando');
const stores = ref<Store[]>([]);
const products = ref<Product[]>([]);
const users = ref<PublicUser[]>([]);

const isOnline = computed(() => checkStatus.value === 'online');

const stats = computed(() => [
  {
    label: 'Lojas visiveis',
    value: stores.value.length,
    icon: 'store',
    colorClass: 'stat-card__icon--blue',
  },
  {
    label: 'Produtos em estoque',
    value: products.value.length,
    icon: 'inventory',
    colorClass: 'stat-card__icon--orange',
  },
  {
    label: canManage.value ? 'Usuarios cadastrados' : 'Perfil ativo',
    value: canManage.value ? users.value.length : authState.user?.role ?? '-',
    icon: 'group',
    colorClass: 'stat-card__icon--green',
  },
]);

onMounted(() => {
  void load();
});

async function load() {
  loading.value = true;

  try {
    const token = requireToken();
    const [rootResponse, checkResponse, storesResponse, productsResponse] = await Promise.all([
      api.root(),
      api.check(),
      api.stores(token),
      api.products(token),
    ]);

    welcomeMessage.value = rootResponse.message;
    checkStatus.value = checkResponse.status;
    stores.value = storesResponse;
    products.value = productsResponse;

    if (canManage.value) {
      users.value = await api.users(token);
    }
  } catch (error) {
    checkStatus.value = 'offline';
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel carregar o dashboard',
    });
  } finally {
    loading.value = false;
  }
}
</script>
