<template>
  <q-page class="page-shell">
    <section class="page-header">
      <div>
        <q-badge color="accent" text-color="dark" class="q-mb-sm">{{ activeRouteBadge }}</q-badge>
        <h1>Produtos</h1>
        <p>Cadastro, listagem, edicao e remocao por loja.</p>
      </div>
      <div class="row q-gutter-sm">
        <q-btn
          flat
          round
          icon="refresh"
          aria-label="Atualizar"
          :loading="loading"
          @click="loadProducts"
        >
          <q-tooltip>Atualizar</q-tooltip>
        </q-btn>
        <q-btn
          v-if="canManage"
          unelevated
          no-caps
          color="primary"
          icon="add"
          label="Novo produto"
          @click="openCreate"
        />
      </div>
    </section>

    <section class="filter-strip">
      <q-select
        v-model="filterStoreId"
        outlined
        dense
        clearable
        emit-value
        map-options
        label="Filtrar por loja"
        :options="storeOptions"
        @update:model-value="loadProducts"
      >
        <template #prepend>
          <q-icon name="store" />
        </template>
      </q-select>
    </section>

    <q-table
      flat
      bordered
      class="data-table"
      row-key="id"
      :rows="products"
      :columns="columns"
      :loading="loading"
      :rows-per-page-options="[8, 16, 32]"
    >
      <template #body-cell-quantity="props">
        <q-td :props="props">
          <q-badge color="blue-grey-8">{{ props.row.quantity }}</q-badge>
        </q-td>
      </template>

      <template #body-cell-store="props">
        <q-td :props="props">
          <div class="text-weight-medium">{{ props.row.store.name }}</div>
          <div class="text-caption text-grey-7">{{ props.row.store.city || 'Sem cidade' }}</div>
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
            @click="openDetails(props.row.id)"
          >
            <q-tooltip>GET /products/:productId</q-tooltip>
          </q-btn>
          <q-btn
            v-if="canManage"
            flat
            round
            dense
            icon="edit"
            aria-label="Editar"
            @click="openEdit(props.row.id)"
          >
            <q-tooltip>Editar</q-tooltip>
          </q-btn>
          <q-btn
            v-if="canManage"
            flat
            round
            dense
            color="negative"
            icon="delete"
            aria-label="Remover"
            @click="removeProduct(props.row)"
          >
            <q-tooltip>Remover</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <q-dialog v-model="productDialog">
      <q-card class="dialog-card">
        <q-card-section class="row items-center justify-between">
          <div>
            <div class="text-h6 text-weight-bold">
              {{ editingProductId ? 'Editar produto' : 'Novo produto' }}
            </div>
            <div class="text-caption text-grey-7">
              {{
                editingProductId ? 'PATCH /products/:productId' : 'POST /stores/:storeId/products'
              }}
            </div>
          </div>
          <q-btn flat round icon="close" aria-label="Fechar" v-close-popup>
            <q-tooltip>Fechar</q-tooltip>
          </q-btn>
        </q-card-section>

        <q-card-section>
          <q-form class="q-gutter-md" @submit.prevent="submitProduct">
            <q-select
              v-if="!editingProductId"
              v-model="productForm.storeId"
              outlined
              emit-value
              map-options
              label="Loja"
              :options="storeOptions"
              :rules="[(value) => Boolean(value) || 'Selecione a loja']"
            >
              <template #prepend>
                <q-icon name="store" />
              </template>
            </q-select>

            <q-input
              class="q-pd-sm"
              v-model.trim="productForm.name"
              outlined
              label="Nome"
              :rules="[(value) => Boolean(value) || 'Informe o nome do produto']"
            />
            <q-input
              class="q-pd-sm"
              v-model.trim="productForm.description"
              outlined
              type="textarea"
              autogrow
              label="Descricao"
            />
            <div class="row">
              <div class="col-12 col-sm-6 q-pd-sm">
                <q-input v-model.trim="productForm.sku" outlined label="SKU" />
              </div>
              <div class="col-12 col-sm-6 q-pd-sm">
                <q-input
                  v-model.number="productForm.quantity"
                  outlined
                  type="number"
                  min="0"
                  label="Quantidade"
                />
              </div>
            </div>
            <q-input v-model.trim="productForm.location" outlined label="Localizacao" />
            <q-btn
              unelevated
              no-caps
              color="primary"
              icon="save"
              label="Salvar"
              type="submit"
              :loading="saving"
            />
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>

    <q-dialog v-model="detailsDialog">
      <q-card class="dialog-card">
        <q-card-section class="row items-center justify-between">
          <div>
            <q-badge color="blue-1" text-color="primary" class="q-mb-sm"
              >GET /products/:productId</q-badge
            >
            <div class="text-h6 text-weight-bold">{{ selectedProduct?.name }}</div>
            <div class="text-caption text-grey-7">{{ selectedProduct?.store.name }}</div>
          </div>
          <q-btn flat round icon="close" aria-label="Fechar" v-close-popup>
            <q-tooltip>Fechar</q-tooltip>
          </q-btn>
        </q-card-section>
        <q-card-section>
          <q-list bordered separator>
            <q-item>
              <q-item-section>
                <q-item-label caption>SKU</q-item-label>
                <q-item-label>{{ selectedProduct?.sku || '-' }}</q-item-label>
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section>
                <q-item-label caption>Quantidade</q-item-label>
                <q-item-label>{{ selectedProduct?.quantity }}</q-item-label>
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section>
                <q-item-label caption>Localizacao</q-item-label>
                <q-item-label>{{ selectedProduct?.location || '-' }}</q-item-label>
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section>
                <q-item-label caption>Descricao</q-item-label>
                <q-item-label>{{ selectedProduct?.description || '-' }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useQuasar, type QTableColumn } from 'quasar';
import { useRoute, useRouter } from 'vue-router';
import { api } from 'src/services/api';
import { canManage, requireToken } from 'src/services/auth';
import type { Product, Store } from 'src/types/api';

const $q = useQuasar();
const route = useRoute();
const router = useRouter();

const loading = ref(false);
const saving = ref(false);
const products = ref<Product[]>([]);
const stores = ref<Store[]>([]);
const filterStoreId = ref<string | null>(null);
const productDialog = ref(false);
const detailsDialog = ref(false);
const editingProductId = ref<string | null>(null);
const selectedProduct = ref<Product | null>(null);

const productForm = reactive({
  storeId: '',
  name: '',
  description: '',
  sku: '',
  quantity: 0,
  location: '',
});

const columns: QTableColumn<Product>[] = [
  { name: 'name', label: 'Produto', field: 'name', align: 'left', sortable: true },
  { name: 'sku', label: 'SKU', field: (row) => row.sku || '-', align: 'left' },
  { name: 'quantity', label: 'Qtd.', field: 'quantity', align: 'center', sortable: true },
  { name: 'location', label: 'Local', field: (row) => row.location || '-', align: 'left' },
  { name: 'store', label: 'Loja', field: (row) => row.store.name, align: 'left', sortable: true },
  { name: 'actions', label: '', field: 'id', align: 'right' },
];

const storeOptions = computed(() =>
  stores.value.map((store) => ({
    label: `${store.name}${store.city ? ` · ${store.city}` : ''}`,
    value: store.id,
  })),
);

const activeRouteBadge = computed(() =>
  filterStoreId.value ? 'GET /stores/:storeId/products' : 'GET /products',
);

onMounted(async () => {
  if (typeof route.query.storeId === 'string') {
    filterStoreId.value = route.query.storeId;
  }

  await loadStores();
  await loadProducts();
});

watch(
  () => route.query.storeId,
  async (storeId) => {
    filterStoreId.value = typeof storeId === 'string' ? storeId : null;
    await loadProducts();
  },
);

async function loadStores() {
  try {
    stores.value = await api.stores(requireToken());
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel carregar lojas',
    });
  }
}

async function loadProducts() {
  loading.value = true;

  try {
    const token = requireToken();

    if (filterStoreId.value) {
      products.value = await api.storeProducts(filterStoreId.value, token);
      await router.replace({ path: '/products', query: { storeId: filterStoreId.value } });
    } else {
      products.value = await api.products(token);
      await router.replace({ path: '/products' });
    }
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel carregar produtos',
    });
  } finally {
    loading.value = false;
  }
}

function resetProductForm() {
  editingProductId.value = null;
  productForm.storeId = filterStoreId.value || stores.value[0]?.id || '';
  productForm.name = '';
  productForm.description = '';
  productForm.sku = '';
  productForm.quantity = 0;
  productForm.location = '';
}

function openCreate() {
  resetProductForm();
  productDialog.value = true;
}

async function openEdit(productId: string) {
  saving.value = true;

  try {
    const product = await api.product(productId, requireToken());
    editingProductId.value = product.id;
    productForm.storeId = product.store.id;
    productForm.name = product.name;
    productForm.description = product.description ?? '';
    productForm.sku = product.sku ?? '';
    productForm.quantity = product.quantity;
    productForm.location = product.location ?? '';
    productDialog.value = true;
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel abrir o produto',
    });
  } finally {
    saving.value = false;
  }
}

async function openDetails(productId: string) {
  try {
    selectedProduct.value = await api.product(productId, requireToken());
    detailsDialog.value = true;
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel consultar o produto',
    });
  }
}

async function submitProduct() {
  saving.value = true;

  try {
    const token = requireToken();
    const payload = {
      name: productForm.name,
      description: productForm.description || null,
      sku: productForm.sku || null,
      quantity: Number(productForm.quantity) || 0,
      location: productForm.location || null,
    };

    if (editingProductId.value) {
      await api.updateProduct(editingProductId.value, payload, token);
    } else {
      await api.createProduct(productForm.storeId, payload, token);
    }

    $q.notify({
      type: 'positive',
      message: 'Produto salvo',
    });

    productDialog.value = false;
    await loadProducts();
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel salvar produto',
    });
  } finally {
    saving.value = false;
  }
}

function removeProduct(product: Product) {
  $q.dialog({
    title: 'Remover produto',
    message: `Deseja remover ${product.name}?`,
    cancel: true,
    persistent: true,
  }).onOk(() => {
    void confirmRemoveProduct(product.id);
  });
}

async function confirmRemoveProduct(productId: string) {
  try {
    await api.deleteProduct(productId, requireToken());
    await loadProducts();
    $q.notify({
      type: 'positive',
      message: 'Produto removido',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel remover produto',
    });
  }
}
</script>
