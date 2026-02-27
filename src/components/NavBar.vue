<template>
  <header class="navbar">
    <div class="navbar-inner">
      <RouterLink to="/movies" class="nav-logo">
        <span class="logo-icon">🎬</span>
        <span class="logo-text">CineVault</span>
      </RouterLink>

      <nav class="nav-links">
        <RouterLink to="/movies" class="nav-item">Catalog</RouterLink>

        <template v-if="auth.isLoggedIn">
          <span class="nav-badge" v-if="auth.isAdmin">Admin</span>
          <button class="nav-item nav-logout" @click="handleLogout">Sign Out</button>
        </template>

        <template v-else>
          <RouterLink to="/login" class="nav-item">Login</RouterLink>
          <RouterLink to="/register" class="btn-ghost">Register</RouterLink>
        </template>
      </nav>
    </div>
  </header>
</template>

<script setup>
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(5, 5, 7, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
  height: 70px;
}

.navbar-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.nav-logo {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
}
.logo-icon {
  font-size: 1.4rem;
  line-height: 1;
}
.logo-text {
  font-family: var(--font-deco);
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--gold);
  letter-spacing: 0.1em;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.nav-item {
  font-family: var(--font-display);
  font-size: 0.7rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--text-muted);
  text-decoration: none;
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.2s;
  padding: 0;
}
.nav-item:hover,
.nav-item.router-link-active {
  color: var(--gold);
}

.nav-badge {
  font-family: var(--font-display);
  font-size: 0.6rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--bg-void);
  background: var(--gold);
  padding: 0.2rem 0.5rem;
  border-radius: 2px;
  font-weight: 700;
}

.nav-logout {
  color: var(--text-muted);
}
.nav-logout:hover {
  color: var(--crimson-bright);
}
</style>
