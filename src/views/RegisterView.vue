<template>
  <div class="auth-page">
    <div class="auth-box">
      <!-- Decorative top bar -->
      <div class="auth-topbar" aria-hidden="true"></div>

      <div class="auth-logo">
        <div class="icon">🎟️</div>
        <h1>Create Account</h1>
        <p>Join the Vault</p>
      </div>

      <div v-if="serverError" class="global-alert error" role="alert">
        {{ serverError }}
      </div>
      <div v-if="successMsg" class="global-alert success" role="status">
        {{ successMsg }}
      </div>

      <form @submit.prevent="handleRegister" novalidate>
        <!-- Email -->
        <div class="form-group">
          <label for="reg-email">Email Address</label>
          <input
            id="reg-email"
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
          <label for="reg-password">Password</label>
          <div class="input-wrap">
            <input
              id="reg-password"
              v-model="form.password"
              :type="showPass ? 'text' : 'password'"
              placeholder="Minimum 8 characters"
              :class="{ invalid: touched.password && errors.password }"
              @blur="touch('password')"
              autocomplete="new-password"
            />
            <button type="button" class="toggle-pass" @click="showPass = !showPass" :aria-label="showPass ? 'Hide password' : 'Show password'">
              {{ showPass ? '🙈' : '👁️' }}
            </button>
          </div>
          <div v-if="touched.password && form.password" class="strength-bar" aria-label="Password strength">
            <div class="strength-fill" :class="strengthClass" :style="{ width: strengthPercent + '%' }"></div>
          </div>
          <span v-if="touched.password && errors.password" class="field-error">
            {{ errors.password }}
          </span>
          <span v-else-if="touched.password && form.password && !errors.password" class="field-hint">
            {{ strengthLabel }}
          </span>
        </div>

        <!-- Confirm Password -->
        <div class="form-group">
          <label for="reg-confirm">Confirm Password</label>
          <input
            id="reg-confirm"
            v-model="form.confirm"
            :type="showPass ? 'text' : 'password'"
            placeholder="Repeat your password"
            :class="{ invalid: touched.confirm && errors.confirm }"
            @blur="touch('confirm')"
            autocomplete="new-password"
          />
          <span v-if="touched.confirm && errors.confirm" class="field-error">
            {{ errors.confirm }}
          </span>
        </div>

        <button
          type="submit"
          class="btn-primary"
          :disabled="loading || !isFormValid"
          style="margin-top: 0.5rem;"
        >
          <span v-if="loading">Creating Account…</span>
          <span v-else>Create Account</span>
        </button>
      </form>

      <div class="divider"><span>Already a member?</span></div>

      <div style="text-align: center;">
        <RouterLink to="/login" class="page-link">Sign in to your account →</RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import api from '../utils/axios'

const router = useRouter()

const form = reactive({ email: '', password: '', confirm: '' })
const touched = reactive({ email: false, password: false, confirm: false })
const loading = ref(false)
const serverError = ref('')
const successMsg = ref('')
const showPass = ref(false)

// ── Validation rules ──────────────────────────────────────────────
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
    e.password = 'Password must be at least 8 characters long.'
  } else if (!/[A-Z]/.test(form.password) && !/[0-9]/.test(form.password)) {
    e.password = 'Try adding a number or uppercase letter for a stronger password.'
  }

  if (!form.confirm) {
    e.confirm = 'Please confirm your password.'
  } else if (form.confirm !== form.password) {
    e.confirm = 'Passwords do not match.'
  }

  return e
})

const isFormValid = computed(() => Object.keys(errors.value).length === 0)

// ── Password strength ─────────────────────────────────────────────
const strengthPercent = computed(() => {
  const p = form.password
  if (!p) return 0
  let score = 0
  if (p.length >= 8) score += 25
  if (p.length >= 12) score += 15
  if (/[A-Z]/.test(p)) score += 20
  if (/[0-9]/.test(p)) score += 20
  if (/[^A-Za-z0-9]/.test(p)) score += 20
  return Math.min(score, 100)
})
const strengthClass = computed(() => {
  const s = strengthPercent.value
  if (s < 40) return 'weak'
  if (s < 70) return 'fair'
  return 'strong'
})
const strengthLabel = computed(() => {
  const s = strengthPercent.value
  if (s < 40) return '⚠ Weak password'
  if (s < 70) return '◐ Fair password'
  return '✓ Strong password'
})

// ── Helpers ───────────────────────────────────────────────────────
function touch(field) {
  touched[field] = true
}
function touchAll() {
  Object.keys(touched).forEach((k) => (touched[k] = true))
}

// ── Submit ────────────────────────────────────────────────────────
async function handleRegister() {
  touchAll()
  if (!isFormValid.value) return

  loading.value = true
  serverError.value = ''
  successMsg.value = ''

  try {
    await api.post('/users/register', {
      email: form.email,
      password: form.password,
    })
    successMsg.value = 'Account created! Redirecting to login…'
    setTimeout(() => router.push('/login'), 1800)
  } catch (err) {
    const msg = err.response?.data?.error || err.response?.data?.message || 'Registration failed. Please try again.'
    serverError.value = msg
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-topbar {
  height: 3px;
  background: linear-gradient(90deg, var(--crimson), var(--gold), var(--crimson));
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
  line-height: 1;
  opacity: 0.6;
  transition: opacity 0.2s;
}
.toggle-pass:hover { opacity: 1; }

.strength-bar {
  height: 3px;
  background: var(--bg-raised);
  border-radius: 2px;
  margin-top: 0.4rem;
  overflow: hidden;
}
.strength-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.4s ease, background 0.4s ease;
}
.strength-fill.weak   { background: var(--crimson-bright); }
.strength-fill.fair   { background: #D4941A; }
.strength-fill.strong { background: #4CAF7D; }

.field-hint {
  display: block;
  font-size: 0.72rem;
  color: var(--text-muted);
  margin-top: 0.3rem;
}
</style>
