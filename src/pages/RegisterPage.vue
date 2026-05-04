<template>
  <div class="auth-page auth-page--compact">
    <section class="auth-panel">
      <q-card flat bordered class="auth-card">
        <q-card-section>
          <q-btn
            flat
            round
            icon="arrow_back"
            aria-label="Voltar"
            class="q-mb-sm"
            @click="$router.back()"
          >
            <q-tooltip>Voltar</q-tooltip>
          </q-btn>
          <div class="text-h5 text-weight-bold">Cadastro de usuario</div>
          <div class="text-body2 text-grey-7">Crie perfis vendedor, gestor ou master.</div>
        </q-card-section>

        <q-card-section>
          <q-form class="q-gutter-md" @submit.prevent="submit">
            <q-input
              v-model.trim="form.name"
              outlined
              label="Nome"
              autocomplete="name"
              :rules="[(value) => Boolean(value) || 'Informe o nome']"
            >
              <template #prepend>
                <q-icon name="badge" />
              </template>
            </q-input>

            <q-input
              v-model.trim="form.email"
              outlined
              type="email"
              label="E-mail"
              autocomplete="email"
              :rules="[(value) => Boolean(value) || 'Informe o e-mail']"
            >
              <template #prepend>
                <q-icon name="mail" />
              </template>
            </q-input>

            <q-input
              v-model="form.password"
              outlined
              type="password"
              label="Senha"
              autocomplete="new-password"
              :rules="[
                (value) => Boolean(value) || 'Informe a senha',
                (value) => value.length >= 6 || 'Minimo de 6 caracteres',
              ]"
            >
              <template #prepend>
                <q-icon name="lock" />
              </template>
            </q-input>

            <q-select
              v-model="form.role"
              outlined
              emit-value
              map-options
              label="Perfil"
              :options="roleOptions"
            >
              <template #prepend>
                <q-icon name="admin_panel_settings" />
              </template>
            </q-select>

            <div class="row justify-center">
              <q-btn
                unelevated
                no-caps
                color="primary"
                class="full-width"
                size="lg"
                icon="person_add"
                label="Cadastrar"
                type="submit"
                :loading="loading"
              />
            </div>
          </q-form>
        </q-card-section>

        <q-card-actions align="center" class="q-pa-md">
          <q-btn flat no-caps color="primary" label="Ja tenho acesso" to="/login" />
        </q-card-actions>
      </q-card>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useQuasar } from 'quasar';
import { useRouter } from 'vue-router';
import { api } from 'src/services/api';
import type { UserRole } from 'src/types/api';

const $q = useQuasar();
const router = useRouter();
const loading = ref(false);

const roleOptions = [
  { label: 'Vendedor', value: 'vendedor' },
  { label: 'Gestor', value: 'gestor' },
  { label: 'Master', value: 'master' },
] satisfies { label: string; value: UserRole }[];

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

async function submit() {
  loading.value = true;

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

    await router.push('/login');
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel cadastrar',
    });
  } finally {
    loading.value = false;
  }
}
</script>
