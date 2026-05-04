<template>
  <q-page class="page-shell">
    <section class="page-header">
      <div>
        <q-badge color="accent" text-color="dark" class="q-mb-sm">GET /user/me</q-badge>
        <h1>Perfil</h1>
        <p>Sessao autenticada via JWT.</p>
      </div>
      <q-btn
        unelevated
        no-caps
        color="primary"
        icon="sync"
        label="Sincronizar"
        :loading="loading"
        @click="load"
      />
    </section>

    <section class="profile-grid">
      <q-card flat bordered class="profile-card">
        <q-card-section class="row items-center q-col-gutter-md">
          <div class="col-auto">
            <q-avatar square size="72px" color="primary" text-color="white" icon="account_circle" />
          </div>
          <div class="col">
            <div class="text-h5 text-weight-bold">{{ userName }}</div>
            <div class="text-body2 text-grey-7">{{ authState.user?.email }}</div>
            <q-chip square color="blue-1" text-color="primary" class="q-mt-sm">{{ roleLabel }}</q-chip>
          </div>
        </q-card-section>
      </q-card>

      <q-card flat bordered class="profile-card">
        <q-card-section>
          <div class="text-subtitle1 text-weight-bold q-mb-md">Autorizacoes visuais</div>
          <q-list separator>
            <q-item v-for="item in permissions" :key="item.label">
              <q-item-section avatar>
                <q-icon :name="item.allowed ? 'check_circle' : 'block'" :color="item.allowed ? 'positive' : 'grey-6'" />
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ item.label }}</q-item-label>
                <q-item-label caption>{{ item.route }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>
      </q-card>
    </section>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useQuasar } from 'quasar';
import { authState, canManage, refreshProfile } from 'src/services/auth';

const $q = useQuasar();
const loading = ref(false);

const userName = computed(() => authState.user?.name ?? authState.user?.email ?? 'Usuario');
const roleLabel = computed(() => {
  if (authState.user?.role === 'master') {
    return 'Master';
  }

  if (authState.user?.role === 'gestor') {
    return 'Gestor';
  }

  return 'Vendedor';
});

const permissions = computed(() => [
  {
    label: 'Consultar lojas e produtos',
    route: 'GET /stores, GET /products',
    allowed: true,
  },
  {
    label: 'Gerenciar lojas',
    route: 'POST/PATCH /stores',
    allowed: canManage.value,
  },
  {
    label: 'Gerenciar vendedores e produtos',
    route: 'POST/DELETE sellers, PATCH/DELETE products',
    allowed: canManage.value,
  },
  {
    label: 'Consultar usuarios',
    route: 'GET /users',
    allowed: canManage.value,
  },
]);

onMounted(() => {
  void load();
});

async function load() {
  loading.value = true;

  try {
    await refreshProfile();
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel atualizar o perfil',
    });
  } finally {
    loading.value = false;
  }
}
</script>
