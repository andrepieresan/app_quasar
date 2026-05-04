<template>
  <q-page class="page-shell">
    <section class="page-header">
      <div>
        <q-badge color="accent" text-color="dark" class="q-mb-sm">GET /users</q-badge>
        <h1>Usuarios</h1>
        <p>Cadastro de perfis vendedor, gestor e master.</p>
      </div>
      <div class="row q-gutter-sm">
        <q-btn flat round icon="refresh" aria-label="Atualizar" :loading="loading" @click="load">
          <q-tooltip>Atualizar</q-tooltip>
        </q-btn>
        <q-btn unelevated no-caps color="primary" icon="person_add" label="Novo usuario" @click="openCreate" />
      </div>
    </section>

    <q-table
      flat
      bordered
      class="data-table"
      row-key="id"
      :rows="users"
      :columns="columns"
      :loading="loading"
      :rows-per-page-options="[8, 16, 32]"
    >
      <template #body-cell-role="props">
        <q-td :props="props">
          <q-chip dense square :color="roleColor(props.row.role)" text-color="white">
            {{ roleLabel(props.row.role) }}
          </q-chip>
        </q-td>
      </template>
    </q-table>

    <q-dialog v-model="userDialog">
      <q-card class="dialog-card">
        <q-card-section class="row items-center justify-between">
          <div>
            <div class="text-h6 text-weight-bold">Novo usuario</div>
            <div class="text-caption text-grey-7">POST /user/store</div>
          </div>
          <q-btn flat round icon="close" aria-label="Fechar" v-close-popup>
            <q-tooltip>Fechar</q-tooltip>
          </q-btn>
        </q-card-section>

        <q-card-section>
          <q-form class="row q-gutter-md q-justify-center" @submit.prevent="submit">
            <q-input
              v-model.trim="form.name"
              outlined
              label="Nome"
              :rules="[(value) => Boolean(value) || 'Informe o nome']"
            />
            <q-input
              v-model.trim="form.email"
              outlined
              type="email"
              label="E-mail"
              :rules="[(value) => Boolean(value) || 'Informe o e-mail']"
            />
            <q-input
              v-model="form.password"
              outlined
              type="password"
              label="Senha"
              :rules="[
                (value) => Boolean(value) || 'Informe a senha',
                (value) => value.length >= 6 || 'Minimo de 6 caracteres',
              ]"
            />
            <q-select
              v-model="form.role"
              outlined
              emit-value
              map-options
              label="Perfil"
              :options="roleOptions"
            />
            <div class="row justify-center">
              <q-btn
                unelevated
                no-caps
                color="primary"
                icon="save"
                label="Cadastrar"
                type="submit"
                :loading="saving"
              />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { useQuasar, type QTableColumn } from 'quasar';
import { api } from 'src/services/api';
import { requireToken } from 'src/services/auth';
import type { PublicUser, UserRole } from 'src/types/api';

const $q = useQuasar();
const loading = ref(false);
const saving = ref(false);
const users = ref<PublicUser[]>([]);
const userDialog = ref(false);

const form = reactive<{
  name: string;
  email: string;
  password: string;
  role: UserRole;
}>({
  name: '',
  email: '',
  password: '',
  role: 'vendedor',
});

const roleOptions = [
  { label: 'Vendedor', value: 'vendedor' },
  { label: 'Gestor', value: 'gestor' },
  { label: 'Master', value: 'master' },
] satisfies { label: string; value: UserRole }[];

const columns: QTableColumn<PublicUser>[] = [
  { name: 'name', label: 'Nome', field: (row) => row.name || '-', align: 'left', sortable: true },
  { name: 'email', label: 'E-mail', field: 'email', align: 'left', sortable: true },
  { name: 'role', label: 'Perfil', field: 'role', align: 'left', sortable: true },
];

onMounted(() => {
  void load();
});

async function load() {
  loading.value = true;

  try {
    users.value = await api.users(requireToken());
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel carregar usuarios',
    });
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  form.name = '';
  form.email = '';
  form.password = '';
  form.role = 'vendedor';
  userDialog.value = true;
}

async function submit() {
  saving.value = true;

  try {
    await api.createUser({
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role,
    });

    $q.notify({
      type: 'positive',
      message: 'Usuario cadastrado',
    });

    userDialog.value = false;
    await load();
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel cadastrar usuario',
    });
  } finally {
    saving.value = false;
  }
}

function roleLabel(role: UserRole) {
  if (role === 'master') {
    return 'Master';
  }

  if (role === 'gestor') {
    return 'Gestor';
  }

  return 'Vendedor';
}

function roleColor(role: UserRole) {
  if (role === 'master') {
    return 'deep-purple-7';
  }

  if (role === 'gestor') {
    return 'primary';
  }

  return 'teal-7';
}
</script>
