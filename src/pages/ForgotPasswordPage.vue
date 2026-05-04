<template>
  <div class="auth-page auth-page--compact">
    <section class="auth-panel">
      <q-card flat bordered class="auth-card">
        <q-card-section>
          <q-btn flat round icon="arrow_back" aria-label="Voltar" class="q-mb-sm" to="/login">
            <q-tooltip>Voltar</q-tooltip>
          </q-btn>
          <div class="text-h5 text-weight-bold">Recuperar senha</div>
          <div class="text-body2 text-grey-7">Informe o e-mail cadastrado.</div>
        </q-card-section>

        <q-card-section>
          <q-form class="q-gutter-md" @submit.prevent="submit">
            <q-input
              v-model.trim="email"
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

            <q-btn
              unelevated
              no-caps
              color="primary"
              class="full-width"
              size="lg"
              icon="mark_email_read"
              label="Enviar"
              type="submit"
              :loading="loading"
            />
          </q-form>
        </q-card-section>

        <q-card-section v-if="message">
          <q-banner rounded class="bg-green-1 text-green-10">
            {{ message }}
          </q-banner>
        </q-card-section>

        <q-card-section v-if="resetToken">
          <q-input v-model="resetToken" outlined readonly label="Token de desenvolvimento">
            <template #append>
              <q-btn flat round icon="key" aria-label="Usar token" @click="goToReset">
                <q-tooltip>Usar token</q-tooltip>
              </q-btn>
            </template>
          </q-input>
        </q-card-section>
      </q-card>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useQuasar } from 'quasar';
import { useRouter } from 'vue-router';
import { api } from 'src/services/api';

const $q = useQuasar();
const router = useRouter();
const email = ref('');
const loading = ref(false);
const message = ref('');
const resetToken = ref('');

async function submit() {
  loading.value = true;
  message.value = '';
  resetToken.value = '';

  try {
    const response = await api.forgotPassword(email.value);
    message.value = response.message;
    resetToken.value = response.resetToken ?? '';
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel solicitar recuperacao',
    });
  } finally {
    loading.value = false;
  }
}

async function goToReset() {
  await router.push({
    path: '/reset-password',
    query: { token: resetToken.value },
  });
}
</script>
