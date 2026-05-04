<template>
  <q-page class="page-shell">
    <section class="page-header">
      <div>
        <q-badge color="accent" text-color="dark" class="q-mb-sm">GET /stores</q-badge>
        <h1>Lojas</h1>
        <p>Cadastro, consulta e vinculo de vendedores.</p>
      </div>
      <div class="row q-gutter-sm">
        <q-btn flat round icon="refresh" aria-label="Atualizar" :loading="loading" @click="load">
          <q-tooltip>Atualizar</q-tooltip>
        </q-btn>
        <q-btn
          v-if="canManage"
          unelevated
          no-caps
          color="primary"
          icon="add_business"
          label="Nova loja"
          @click="openCreate"
        />
      </div>
    </section>

    <q-table
      flat
      bordered
      class="data-table"
      row-key="id"
      :rows="stores"
      :columns="columns"
      :loading="loading"
      :rows-per-page-options="[8, 16, 32]"
    >
      <template #body-cell-active="props">
        <q-td :props="props">
          <q-badge :color="props.row.active ? 'positive' : 'grey-6'">
            {{ props.row.active ? 'Ativa' : 'Inativa' }}
          </q-badge>
        </q-td>
      </template>

      <template #body-cell-sellers="props">
        <q-td :props="props">
          {{ props.row.sellers.length }}
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props" class="text-right">
          <q-btn
            flat
            round
            dense
            icon="visibility"
            aria-label="Detalhes"
            @click="openDetails(props.row)"
          >
            <q-tooltip>Detalhes</q-tooltip>
          </q-btn>
          <q-btn
            v-if="canManage"
            flat
            round
            dense
            icon="edit"
            aria-label="Editar"
            @click="openEdit(props.row)"
          >
            <q-tooltip>Editar</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <q-dialog v-model="storeDialog">
      <q-card class="dialog-card">
        <q-card-section class="row items-center justify-between">
          <div>
            <div class="text-h6 text-weight-bold">
              {{ editingStoreId ? 'Editar loja' : 'Nova loja' }}
            </div>
            <div class="text-caption text-grey-7">
              {{ editingStoreId ? 'PATCH /stores/:storeId' : 'POST /stores' }}
            </div>
          </div>
          <q-btn flat round icon="close" aria-label="Fechar" v-close-popup>
            <q-tooltip>Fechar</q-tooltip>
          </q-btn>
        </q-card-section>

        <q-card-section>
          <q-form class="q-gutter-md" @submit.prevent="submitStore">
            <q-input
              v-model.trim="storeForm.name"
              class="q-pa-sm"
              outlined
              label="Nome"
              :rules="[(value) => Boolean(value) || 'Informe o nome da loja']"
            />
            <q-input
              v-model.trim="storeForm.description"
              class="q-pa-sm"
              outlined
              type="textarea"
              autogrow
              label="Descricao"
            />
            <div class="row q-col-sm">
              <div class="col-12 col-sm-7 q-pa-sm">
                <q-input v-model.trim="storeForm.city" outlined label="Cidade" />
              </div>
              <div class="col-12 col-sm-5 q-pa-sm">
                <q-input
                  v-model.number="storeForm.commissionRate"
                  outlined
                  type="number"
                  min="0"
                  max="100"
                  label="Comissao (%)"
                />
              </div>
            </div>
            <q-toggle v-model="storeForm.active" label="Loja ativa" color="positive" />
            <div class="row justify-end">
              <q-btn
                unelevated
                no-caps
                color="primary"
                icon="save"
                label="Salvar"
                type="submit"
                :loading="saving"
              />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>

    <q-dialog v-model="detailsDialog" maximized>
      <q-card class="detail-dialog">
        <q-card-section class="detail-dialog__header">
          <div>
            <q-badge color="blue-1" text-color="primary" class="q-mb-sm"
              >GET /stores/:storeId</q-badge
            >
            <div class="text-h5 text-weight-bold">{{ selectedStore?.name }}</div>
            <div class="text-body2 text-grey-7">{{ selectedStore?.city || 'Sem cidade' }}</div>
          </div>
          <q-btn flat round icon="close" aria-label="Fechar" v-close-popup>
            <q-tooltip>Fechar</q-tooltip>
          </q-btn>
        </q-card-section>

        <q-card-section class="detail-grid">
          <section class="content-panel">
            <div class="panel-heading">
              <div>
                <h2>Vendedores</h2>
                <p>POST /stores/:storeId/sellers</p>
              </div>
            </div>

            <q-form v-if="canManage" class="seller-form" @submit.prevent="submitSeller">
              <q-select
                v-model="sellerId"
                outlined
                dense
                emit-value
                map-options
                label="Selecionar vendedor"
                :options="sellerOptions"
              />
              <q-btn
                unelevated
                no-caps
                color="primary"
                icon="person_add"
                label="Vincular"
                type="submit"
                :loading="savingSeller"
              />
            </q-form>

            <q-list v-if="selectedStore?.sellers.length" separator>
              <q-item v-for="seller in selectedStore.sellers" :key="seller.id">
                <q-item-section avatar>
                  <q-avatar square color="green-1" text-color="green-10" icon="person" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ seller.name || seller.email }}</q-item-label>
                  <q-item-label caption>{{ seller.email }}</q-item-label>
                </q-item-section>
                <q-item-section v-if="canManage" side>
                  <q-btn
                    flat
                    round
                    dense
                    color="negative"
                    icon="link_off"
                    aria-label="Remover vinculo"
                    @click="removeSeller(seller.id)"
                  >
                    <q-tooltip>Remover vinculo</q-tooltip>
                  </q-btn>
                </q-item-section>
              </q-item>
            </q-list>

            <q-banner v-else rounded class="empty-banner">Nenhum vendedor vinculado.</q-banner>
          </section>

          <section class="content-panel">
            <div class="panel-heading">
              <div>
                <h2>Produtos da loja</h2>
                <p>GET /stores/:storeId/products</p>
              </div>
              <q-btn flat round icon="inventory" aria-label="Gerenciar produtos" :to="productsLink">
                <q-tooltip>Gerenciar produtos</q-tooltip>
              </q-btn>
            </div>

            <q-list v-if="storeProducts.length" separator>
              <q-item
                v-for="product in storeProducts"
                :key="product.id"
                clickable
                :to="productsLink"
              >
                <q-item-section avatar>
                  <q-avatar square color="orange-1" text-color="orange-10" icon="inventory_2" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ product.name }}</q-item-label>
                  <q-item-label caption
                    >{{ product.sku || 'Sem SKU' }} ·
                    {{ product.location || 'Sem local' }}</q-item-label
                  >
                </q-item-section>
                <q-item-section side>
                  <q-badge color="blue-grey-8">{{ product.quantity }}</q-badge>
                </q-item-section>
              </q-item>
            </q-list>

            <q-banner v-else rounded class="empty-banner">Nenhum produto nesta loja.</q-banner>
          </section>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useQuasar, type QTableColumn } from 'quasar';
import { api } from 'src/services/api';
import { canManage, requireToken } from 'src/services/auth';
import type { Product, PublicUser, Store } from 'src/types/api';

const $q = useQuasar();
const loading = ref(false);
const saving = ref(false);
const savingSeller = ref(false);
const stores = ref<Store[]>([]);
const users = ref<PublicUser[]>([]);
const selectedStore = ref<Store | null>(null);
const storeProducts = ref<Product[]>([]);
const storeDialog = ref(false);
const detailsDialog = ref(false);
const editingStoreId = ref<string | null>(null);
const sellerId = ref('');

const storeForm = reactive({
  name: '',
  description: '',
  city: '',
  commissionRate: 0,
  active: true,
});

const columns: QTableColumn<Store>[] = [
  { name: 'name', label: 'Loja', field: 'name', align: 'left', sortable: true },
  { name: 'city', label: 'Cidade', field: (row) => row.city || '-', align: 'left', sortable: true },
  {
    name: 'manager',
    label: 'Gestor',
    field: (row) => row.manager?.name || row.manager?.email || '-',
    align: 'left',
  },
  { name: 'sellers', label: 'Vendedores', field: (row) => row.sellers.length, align: 'center' },
  { name: 'active', label: 'Status', field: 'active', align: 'center' },
  { name: 'actions', label: '', field: 'id', align: 'right' },
];

const sellerOptions = computed(() =>
  users.value
    .filter((user) => user.role === 'vendedor')
    .map((user) => ({
      label: `${user.name || user.email} · ${user.email}`,
      value: user.id,
    })),
);

const productsLink = computed(() => ({
  path: '/products',
  query: selectedStore.value ? { storeId: selectedStore.value.id } : undefined,
}));

onMounted(() => {
  void load();
});

async function load() {
  loading.value = true;

  try {
    const token = requireToken();
    stores.value = await api.stores(token);

    if (canManage.value) {
      users.value = await api.users(token);
    }
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel carregar lojas',
    });
  } finally {
    loading.value = false;
  }
}

function resetStoreForm() {
  editingStoreId.value = null;
  storeForm.name = '';
  storeForm.description = '';
  storeForm.city = '';
  storeForm.commissionRate = 0;
  storeForm.active = true;
}

function openCreate() {
  resetStoreForm();
  storeDialog.value = true;
}

function openEdit(store: Store) {
  editingStoreId.value = store.id;
  storeForm.name = store.name;
  storeForm.description = store.description ?? '';
  storeForm.city = store.city ?? '';
  storeForm.commissionRate = store.commissionRate;
  storeForm.active = store.active;
  storeDialog.value = true;
}

async function submitStore() {
  saving.value = true;

  try {
    const token = requireToken();
    const payload = {
      name: storeForm.name,
      description: storeForm.description || null,
      city: storeForm.city || null,
      commissionRate: Number(storeForm.commissionRate) || 0,
      active: storeForm.active,
    };

    if (editingStoreId.value) {
      await api.updateStore(editingStoreId.value, payload, token);
    } else {
      await api.createStore(payload, token);
    }

    $q.notify({
      type: 'positive',
      message: 'Loja salva',
    });

    storeDialog.value = false;
    await load();
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel salvar a loja',
    });
  } finally {
    saving.value = false;
  }
}

async function openDetails(store: Store) {
  loading.value = true;
  selectedStore.value = store;
  storeProducts.value = [];
  sellerId.value = '';

  try {
    const token = requireToken();
    const [storeResponse, productsResponse] = await Promise.all([
      api.store(store.id, token),
      api.storeProducts(store.id, token),
    ]);

    selectedStore.value = storeResponse;
    storeProducts.value = productsResponse;
    detailsDialog.value = true;
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel abrir a loja',
    });
  } finally {
    loading.value = false;
  }
}

async function submitSeller() {
  if (!selectedStore.value || !sellerId.value) {
    return;
  }

  savingSeller.value = true;

  try {
    const token = requireToken();
    selectedStore.value = await api.addSeller(selectedStore.value.id, sellerId.value, token);
    sellerId.value = '';
    await load();

    $q.notify({
      type: 'positive',
      message: 'Vendedor vinculado',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel vincular vendedor',
    });
  } finally {
    savingSeller.value = false;
  }
}

function removeSeller(removableSellerId: string) {
  if (!selectedStore.value) {
    return;
  }

  $q.dialog({
    title: 'Remover vinculo',
    message: 'Deseja remover este vendedor da loja?',
    cancel: true,
    persistent: true,
  }).onOk(() => {
    void confirmRemoveSeller(removableSellerId);
  });
}

async function confirmRemoveSeller(removableSellerId: string) {
  if (!selectedStore.value) {
    return;
  }

  try {
    const token = requireToken();
    await api.removeSeller(selectedStore.value.id, removableSellerId, token);
    selectedStore.value = await api.store(selectedStore.value.id, token);
    await load();

    $q.notify({
      type: 'positive',
      message: 'Vinculo removido',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel remover o vinculo',
    });
  }
}
</script>
