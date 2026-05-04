<template>
  <div class="auth-page">
    <section class="auth-hero">
      <div class="auth-hero__content">
        <q-badge color="accent" text-color="dark" class="q-mb-md">Quasar + TypeScript</q-badge>
        <h1>Store da galera</h1>
        <p>Interface administrativa para lojas.</p>
        <div class="auth-hero__status">
          <q-icon name="dns" size="20px" />
          <span>{{ apiBaseUrl }}</span>
        </div>
      </div>
    </section>

    <section class="auth-panel">
      <q-card flat bordered class="auth-card">
        <q-card-section>
          <div class="text-h5 text-weight-bold">Entrar</div>
          <div class="text-body2 text-grey-7">Acesse agora.</div>
        </q-card-section>

        <q-card-section>
          <q-form class="q-gutter-md" @submit.prevent="submit">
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
              :type="showPassword ? 'text' : 'password'"
              label="Senha"
              autocomplete="current-password"
              :rules="[(value) => Boolean(value) || 'Informe a senha']"
            >
              <template #prepend>
                <q-icon name="lock" />
              </template>
              <template #append>
                <q-btn
                  flat
                  round
                  dense
                  :icon="showPassword ? 'visibility_off' : 'visibility'"
                  :aria-label="showPassword ? 'Ocultar senha' : 'Mostrar senha'"
                  @click="showPassword = !showPassword"
                >
                  <q-tooltip>{{ showPassword ? 'Ocultar senha' : 'Mostrar senha' }}</q-tooltip>
                </q-btn>
              </template>
            </q-input>

            <div class="row justify-center">
              <q-btn
                unelevated
                no-caps
                color="primary"
                size="lg"
                class="full-width"
                icon="login"
                label="Entrar"
                type="submit"
                :loading="loading"
              />
            </div>
          </q-form>
        </q-card-section>

        <q-separator />

        <q-card-actions align="between" class="q-pa-md">
          <q-btn flat no-caps color="primary" label="Criar conta" to="/register" />
          <q-btn flat no-caps color="primary" label="Recuperar senha" to="/forgot-password" />
        </q-card-actions>
      </q-card>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useQuasar } from 'quasar';
import { useRoute, useRouter } from 'vue-router';
import { api } from 'src/services/api';
import { login } from 'src/services/auth';

const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const apiBaseUrl = api.baseUrl;

const loading = ref(false);
const showPassword = ref(false);
const form = reactive({
  email: '',
  password: '',
});

async function submit() {
  loading.value = true;

  try {
    await login({
      email: form.email,
      password: form.password,
    });

    $q.notify({
      type: 'positive',
      message: 'Login realizado com sucesso',
    });

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/';
    await router.push(redirect);
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel entrar',
    });
  } finally {
    loading.value = false;
  }
}
</script>
