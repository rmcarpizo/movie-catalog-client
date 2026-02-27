<template>
  <div class="auth-page">
    <div class="auth-box">
      <div class="auth-topbar" aria-hidden="true"></div>

      <div class="auth-logo">
        <div class="icon">🎭</div>
        <h1>Welcome Back</h1>
        <p>Sign in to CineVault</p>
      </div>

      <div v-if="serverError" class="global-alert error" role="alert">
        {{ serverError }}
      </div>

      <form @submit.prevent="handleLogin" novalidate>
        <!-- Email -->
        <div class="form-group">
          <label for="login-email">Email Address</label>
          <input
            id="login-email"
            v-model.trim="form.email"
            type="email"
            placeholder="your@email.com"
            :class="{ invalid: touched.email && errors.email }"
            @blur="touch('email')"
            autocomplete="email"
          />
          <span v-if="touched.email && errors.email" class="field-error">
            {{ errors.email }}
          </span>
        </div>

        <!-- Password -->
        <div class="form-group">
          <label for="login-password">Password</label>
          <div class="input-wrap">
            <input
              id="login-password"
              v-model="form.password"
              :type="showPass ? 'text' : 'password'"
              placeholder="Your password"
              :class="{ invalid: touched.password && errors.password }"
              @blur="touch('password')"
              autocomplete="current-password"
            />
            <button type="button" class="toggle-pass" @click="showPass = !showPass" :aria-label="showPass ? 'Hide password' : 'Show password'">
              {{ showPass ? '🙈' : '👁️' }}
            </button>
          </div>
          <span v-if="touched.password && errors.password" class="field-error">
            {{ errors.password }}
          </span>
        </div>

        <button
          type="submit"
          class="btn-primary"
          :disabled="loading || !isFormValid"
          style="margin-top: 0.5rem;"
        >
          <span v-if="loading">Signing In…</span>
          <span v-else>Sign In</span>
        </button>
      </form>

      <div class="divider"><span>New to CineVault?</span></div>

      <div style="text-align: center;">
        <RouterLink to="/register" class="page-link">Create a free account →</RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import api from '../utils/axios'

const router = useRouter()
const auth = useAuthStore()

const form = reactive({ email: '', password: '' })
const touched = reactive({ email: false, password: false })
const loading = ref(false)
const serverError = ref('')
const showPass = ref(false)

// ── Validation ────────────────────────────────────────────────────
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const errors = computed(() => {
  const e = {}
  if (!form.email) {
    e.email = 'Email is required.'
  } else if (!EMAIL_REGEX.test(form.email)) {
    e.email = 'Please enter a valid email address.'
  }
  if (!form.password) {
    e.password = 'Password is required.'
  } else if (form.password.length < 8) {
    e.password = 'Password must be at least 8 characters.'
  }
  return e
})

const isFormValid = computed(() => Object.keys(errors.value).length === 0)

function touch(field) { touched[field] = true }
function touchAll() { Object.keys(touched).forEach((k) => (touched[k] = true)) }

// ── Submit ────────────────────────────────────────────────────────
async function handleLogin() {
  touchAll()
  if (!isFormValid.value) return

  loading.value = true
  serverError.value = ''

  try {
    const res = await api.post('/users/login', {
      email: form.email,
      password: form.password,
    })

    if (res.data.access) {
      auth.setToken(res.data.access)
      router.push('/movies')
    } else {
      serverError.value = res.data.message || 'Login failed. Please try again.'
    }
  } catch (err) {
    const msg =
      err.response?.data?.error ||
      err.response?.data?.message ||
      'Incorrect email or password.'
    serverError.value = msg
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-topbar {
  height: 3px;
  background: linear-gradient(90deg, var(--gold), var(--crimson), var(--gold));
  margin: -2.5rem -2.5rem 2rem;
}
.input-wrap {
  position: relative;
}
.input-wrap input {
  padding-right: 2.5rem;
}
.toggle-pass {
  position: absolute;
  right: 0.7rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.9rem;
  opacity: 0.6;
  transition: opacity 0.2s;
}
.toggle-pass:hover { opacity: 1; }
</style>
