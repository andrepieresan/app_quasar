<template>
  <div class="auth-page auth-page--compact">
    <section class="auth-panel">
      <q-card flat bordered class="auth-card">
        <q-card-section>
          <q-btn flat round icon="arrow_back" aria-label="Voltar" class="q-mb-sm" to="/login">
            <q-tooltip>Voltar</q-tooltip>
          </q-btn>
          <div class="text-h5 text-weight-bold">Redefinir senha</div>
          <div class="text-body2 text-grey-7">Use o token recebido para definir uma nova senha.</div>
        </q-card-section>

        <q-card-section>
          <q-form class="q-gutter-md" @submit.prevent="submit">
            <q-input
              v-model.trim="form.token"
              outlined
              type="textarea"
              autogrow
              label="Token"
              :rules="[(value) => value.length >= 64 || 'Token invalido']"
            >
              <template #prepend>
                <q-icon name="key" />
              </template>
            </q-input>

            <q-input
              v-model="form.newPassword"
              outlined
              type="password"
              label="Nova senha"
              autocomplete="new-password"
              :rules="[
                (value) => Boolean(value) || 'Informe a senha',
                (value) => value.length >= 6 || 'Minimo de 6 caracteres',
              ]"
            >
              <template #prepend>
                <q-icon name="lock_reset" />
              </template>
            </q-input>

            <q-btn
              unelevated
              no-caps
              color="primary"
              class="full-width"
              size="lg"
              icon="done"
              label="Redefinir"
              type="submit"
              :loading="loading"
            />
          </q-form>
        </q-card-section>
      </q-card>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { useQuasar } from 'quasar';
import { useRoute, useRouter } from 'vue-router';
import { api } from 'src/services/api';

const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const loading = ref(false);

const form = reactive({
  token: '',
  newPassword: '',
});

onMounted(() => {
  if (typeof route.query.token === 'string') {
    form.token = route.query.token;
  }
});

async function submit() {
  loading.value = true;

  try {
    const response = await api.resetPassword({
      token: form.token,
      newPassword: form.newPassword,
    });

    $q.notify({
      type: 'positive',
      message: response.message,
    });

    await router.push('/login');
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error instanceof Error ? error.message : 'Nao foi possivel redefinir a senha',
    });
  } finally {
    loading.value = false;
  }
}
</script>
