<template>
  <div id="cinema-app">
    <!-- Film grain overlay -->
    <div class="grain-overlay" aria-hidden="true"></div>

    <NavBar />

    <main>
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<script setup>
import NavBar from './components/NavBar.vue'
</script>

<style>
/* ─── GLOBAL RESET & VARIABLES ─────────────────────────────────── */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --gold:        #C8A45A;
  --gold-light:  #E5C882;
  --gold-dark:   #8B6914;
  --crimson:     #9B1A2E;
  --crimson-bright: #C42040;
  --bg-void:     #050507;
  --bg-dark:     #0C0C10;
  --bg-card:     #111118;
  --bg-raised:   #18181F;
  --border:      rgba(200, 164, 90, 0.18);
  --border-hover:rgba(200, 164, 90, 0.45);
  --text-primary:#F0EDE6;
  --text-muted:  #8A867C;
  --text-dim:    #4A4740;
  --shadow-gold: 0 0 30px rgba(200, 164, 90, 0.15);
  --shadow-card: 0 8px 40px rgba(0,0,0,0.6);
  --radius:      4px;
  --radius-lg:   8px;
  --font-display:'Cinzel', Georgia, serif;
  --font-deco:   'Cinzel Decorative', 'Cinzel', serif;
  --font-body:   'Lato', 'Georgia', sans-serif;
}

html, body {
  height: 100%;
  background-color: var(--bg-void);
  color: var(--text-primary);
  font-family: var(--font-body);
  font-size: 16px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

#cinema-app {
  min-height: 100vh;
  position: relative;
}

/* ─── FILM GRAIN ────────────────────────────────────────────────── */
.grain-overlay {
  pointer-events: none;
  position: fixed;
  inset: -50%;
  width: 200%;
  height: 200%;
  z-index: 9999;
  opacity: 0.035;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E");
  animation: grain 0.8s steps(1) infinite;
}
@keyframes grain {
  0%, 100% { transform: translate(0, 0) }
  10%  { transform: translate(-2%, -3%) }
  20%  { transform: translate(3%, 2%) }
  30%  { transform: translate(-1%, 4%) }
  40%  { transform: translate(2%, -2%) }
  50%  { transform: translate(-3%, 1%) }
  60%  { transform: translate(1%, -4%) }
  70%  { transform: translate(-2%, 3%) }
  80%  { transform: translate(3%, -1%) }
  90%  { transform: translate(-1%, -2%) }
}

/* ─── MAIN CONTENT AREA ─────────────────────────────────────────── */
main {
  min-height: calc(100vh - 70px);
}

/* ─── PAGE TRANSITIONS ──────────────────────────────────────────── */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ─── SHARED FORM STYLES ────────────────────────────────────────── */
.auth-page {
  min-height: calc(100vh - 70px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  background:
    radial-gradient(ellipse 60% 50% at 50% 0%, rgba(155, 26, 46, 0.12) 0%, transparent 70%),
    radial-gradient(ellipse 40% 30% at 50% 100%, rgba(200, 164, 90, 0.07) 0%, transparent 70%);
}

.auth-box {
  width: 100%;
  max-width: 420px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  padding: 2.5rem;
  position: relative;
}
.auth-box::before {
  content: '';
  position: absolute;
  inset: 0;
  border: 1px solid transparent;
  background: linear-gradient(135deg, rgba(200,164,90,0.2), transparent 50%) border-box;
  -webkit-mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: destination-out;
  mask-composite: exclude;
  pointer-events: none;
}

.auth-logo {
  text-align: center;
  margin-bottom: 2rem;
}
.auth-logo .icon {
  font-size: 2.5rem;
  line-height: 1;
  margin-bottom: 0.5rem;
}
.auth-logo h1 {
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: 0.15em;
  color: var(--gold);
}
.auth-logo p {
  font-size: 0.75rem;
  color: var(--text-muted);
  letter-spacing: 0.2em;
  text-transform: uppercase;
  margin-top: 0.25rem;
}

.form-group {
  margin-bottom: 1.25rem;
}
.form-group label {
  display: block;
  font-family: var(--font-display);
  font-size: 0.65rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 0.5rem;
}
.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  background: var(--bg-raised);
  border: 1px solid var(--border);
  color: var(--text-primary);
  font-family: var(--font-body);
  font-size: 0.9rem;
  padding: 0.65rem 0.9rem;
  border-radius: var(--radius);
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: var(--gold-dark);
  box-shadow: 0 0 0 3px rgba(200, 164, 90, 0.12);
}
.form-group input.invalid,
.form-group select.invalid,
.form-group textarea.invalid {
  border-color: var(--crimson-bright);
}
.form-group input::placeholder,
.form-group textarea::placeholder {
  color: var(--text-dim);
}
.field-error {
  display: block;
  font-size: 0.75rem;
  color: var(--crimson-bright);
  margin-top: 0.35rem;
  letter-spacing: 0.02em;
}

.btn-primary {
  width: 100%;
  background: linear-gradient(135deg, var(--gold-dark), var(--gold));
  color: var(--bg-void);
  border: none;
  font-family: var(--font-display);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  padding: 0.85rem 1.5rem;
  border-radius: var(--radius);
  cursor: pointer;
  transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
  box-shadow: 0 4px 20px rgba(200, 164, 90, 0.25);
}
.btn-primary:hover:not(:disabled) {
  opacity: 0.9;
  transform: translateY(-1px);
  box-shadow: 0 6px 28px rgba(200, 164, 90, 0.35);
}
.btn-primary:active:not(:disabled) {
  transform: translateY(0);
}
.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-ghost {
  background: transparent;
  border: 1px solid var(--border);
  color: var(--gold);
  font-family: var(--font-display);
  font-size: 0.7rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  padding: 0.6rem 1.2rem;
  border-radius: var(--radius);
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s;
  text-decoration: none;
  display: inline-block;
}
.btn-ghost:hover {
  border-color: var(--gold);
  background: rgba(200,164,90,0.08);
}

.btn-danger {
  background: transparent;
  border: 1px solid rgba(196, 32, 64, 0.4);
  color: var(--crimson-bright);
  font-family: var(--font-display);
  font-size: 0.65rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  padding: 0.45rem 0.9rem;
  border-radius: var(--radius);
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}
.btn-danger:hover {
  background: rgba(196,32,64,0.15);
  border-color: var(--crimson-bright);
}

.global-alert {
  padding: 0.75rem 1rem;
  border-radius: var(--radius);
  font-size: 0.85rem;
  margin-bottom: 1.25rem;
  text-align: center;
}
.global-alert.error {
  background: rgba(155, 26, 46, 0.2);
  border: 1px solid rgba(196, 32, 64, 0.4);
  color: #F88;
}
.global-alert.success {
  background: rgba(50, 140, 80, 0.15);
  border: 1px solid rgba(50, 200, 100, 0.3);
  color: #8FC;
}

.divider {
  text-align: center;
  position: relative;
  margin: 1.5rem 0;
}
.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background: var(--border);
}
.divider span {
  position: relative;
  background: var(--bg-card);
  padding: 0 0.75rem;
  font-size: 0.7rem;
  color: var(--text-dim);
  letter-spacing: 0.15em;
}

.page-link {
  color: var(--gold);
  text-decoration: none;
  font-family: var(--font-display);
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  transition: color 0.2s;
}
.page-link:hover {
  color: var(--gold-light);
}

/* ─── SCROLLBAR ─────────────────────────────────────────────────── */
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: var(--bg-dark); }
::-webkit-scrollbar-thumb { background: var(--gold-dark); border-radius: 3px; }
</style>
