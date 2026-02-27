<template>
  <div class="movies-page">

    <!-- ══════════════ HERO MARQUEE ══════════════ -->
    <section class="page-hero" aria-hidden="true">
      <div class="marquee-wrapper">
        <div class="marquee-track">
          <span v-for="n in 12" :key="n" class="marquee-item">🎬 Now Showing</span>
        </div>
      </div>
      <div class="hero-content">
        <h1 class="hero-title">
          <span v-if="auth.isAdmin">Admin Dashboard</span>
          <span v-else>The Vault</span>
        </h1>
        <p class="hero-sub">
          <span v-if="auth.isAdmin">Manage the movie catalog</span>
          <span v-else>Discover your next obsession</span>
        </p>
      </div>
    </section>

    <!-- ══════════════ ADMIN VIEW ══════════════ -->
    <template v-if="auth.isAdmin">
      <section class="section-wrap">
        <div class="admin-toolbar">
          <h2 class="section-title">All Movies</h2>
          <button id="addMovie" class="btn-primary admin-add-btn" @click="openAddModal">
            + Add Movie
          </button>
        </div>

        <div v-if="loadError" class="global-alert error">{{ loadError }}</div>

        <div v-if="loading" class="loading-wrap">
          <span class="spinner" aria-label="Loading…"></span>
        </div>

        <!-- Admin Table -->
        <div v-else class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Director</th>
                <th>Year</th>
                <th>Genre</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="movie in movies" :key="movie._id" class="table-row">
                <td class="cell-title">{{ movie.title }}</td>
                <td>{{ movie.director }}</td>
                <td>{{ movie.year }}</td>
                <td><span class="genre-chip">{{ movie.genre }}</span></td>
                <td class="cell-actions">
                  <button class="btn-ghost btn-sm" @click="openEditModal(movie)">Update</button>
                  <button class="btn-danger btn-sm" @click="confirmDelete(movie)">Delete</button>
                </td>
              </tr>
              <tr v-if="movies.length === 0">
                <td colspan="5" class="empty-cell">No movies in the catalog yet.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>

    <!-- ══════════════ USER CARD VIEW ══════════════ -->
    <template v-else>
      <section class="section-wrap">
        <!-- Filter bar -->
        <div class="filter-bar">
          <h2 class="section-title">
            {{ filteredMovies.length }} Film{{ filteredMovies.length !== 1 ? 's' : '' }}
          </h2>
          <div class="filter-controls">
            <input
              v-model="searchQuery"
              class="search-input"
              type="search"
              placeholder="Search by title, genre, director…"
            />
          </div>
        </div>

        <div v-if="loadError" class="global-alert error">{{ loadError }}</div>

        <div v-if="loading" class="loading-wrap">
          <span class="spinner" aria-label="Loading…"></span>
        </div>

        <div v-else class="cards-grid">
          <MovieCard
            v-for="movie in filteredMovies"
            :key="movie._id"
            :movie="movie"
            :logged-in="auth.isLoggedIn"
          />
          <div v-if="filteredMovies.length === 0" class="no-results">
            <p>No films match your search.</p>
          </div>
        </div>
      </section>
    </template>

    <!-- ══════════════ MOVIE MODAL ══════════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showModal" class="modal-backdrop" @click.self="closeModal" role="dialog" aria-modal="true" :aria-label="editingMovie ? 'Edit movie' : 'Add movie'">
          <div class="modal-box">
            <div class="modal-header">
              <h3 class="modal-title">{{ editingMovie ? 'Edit Film' : 'Add New Film' }}</h3>
              <button class="modal-close" @click="closeModal" aria-label="Close">✕</button>
            </div>

            <div v-if="modalError" class="global-alert error">{{ modalError }}</div>

            <form @submit.prevent="handleSubmit" novalidate>
              <div class="modal-body">
                <div class="form-row">
                  <div class="form-group">
                    <label :for="'m-title'">Title</label>
                    <input id="m-title" v-model.trim="mForm.title" placeholder="Film title" :class="{ invalid: mTouched.title && mErrors.title }" @blur="mTouch('title')" />
                    <span v-if="mTouched.title && mErrors.title" class="field-error">{{ mErrors.title }}</span>
                  </div>
                  <div class="form-group">
                    <label :for="'m-director'">Director</label>
                    <input id="m-director" v-model.trim="mForm.director" placeholder="Director name" :class="{ invalid: mTouched.director && mErrors.director }" @blur="mTouch('director')" />
                    <span v-if="mTouched.director && mErrors.director" class="field-error">{{ mErrors.director }}</span>
                  </div>
                </div>

                <div class="form-row">
                  <div class="form-group">
                    <label :for="'m-year'">Year</label>
                    <input id="m-year" v-model.number="mForm.year" type="number" :min="1888" :max="currentYear" placeholder="e.g. 2024" :class="{ invalid: mTouched.year && mErrors.year }" @blur="mTouch('year')" />
                    <span v-if="mTouched.year && mErrors.year" class="field-error">{{ mErrors.year }}</span>
                  </div>
                  <div class="form-group">
                    <label :for="'m-genre'">Genre</label>
                    <select id="m-genre" v-model="mForm.genre" :class="{ invalid: mTouched.genre && mErrors.genre }" @blur="mTouch('genre')">
                      <option value="" disabled>Select genre</option>
                      <option v-for="g in genres" :key="g" :value="g">{{ g }}</option>
                    </select>
                    <span v-if="mTouched.genre && mErrors.genre" class="field-error">{{ mErrors.genre }}</span>
                  </div>
                </div>

                <div class="form-group">
                  <label :for="'m-desc'">Description</label>
                  <textarea id="m-desc" v-model.trim="mForm.description" rows="4" placeholder="Brief synopsis…" :class="{ invalid: mTouched.description && mErrors.description }" @blur="mTouch('description')"></textarea>
                  <span v-if="mTouched.description && mErrors.description" class="field-error">{{ mErrors.description }}</span>
                  <span class="char-count">{{ mForm.description.length }} / 500</span>
                </div>
              </div>

              <div class="modal-footer">
                <button type="button" class="btn-ghost" @click="closeModal">Cancel</button>
                <button type="submit" class="btn-primary modal-submit" :disabled="modalLoading">
                  <span v-if="modalLoading">Saving…</span>
                  <span v-else>{{ editingMovie ? 'Save Changes' : 'Add Film' }}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ══════════════ DELETE CONFIRM MODAL ══════════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="deleteTarget" class="modal-backdrop" @click.self="deleteTarget = null" role="dialog" aria-modal="true">
          <div class="modal-box modal-sm">
            <div class="modal-header">
              <h3 class="modal-title" style="color: var(--crimson-bright);">Confirm Delete</h3>
              <button class="modal-close" @click="deleteTarget = null" aria-label="Close">✕</button>
            </div>
            <div class="modal-body" style="padding-bottom: 0;">
              <p style="color: var(--text-muted); font-size: 0.9rem; line-height: 1.6;">
                Are you sure you want to remove <strong style="color: var(--text-primary);">{{ deleteTarget?.title }}</strong> from the catalog? This cannot be undone.
              </p>
            </div>
            <div class="modal-footer">
              <button class="btn-ghost" @click="deleteTarget = null">Cancel</button>
              <button class="btn-danger btn-confirm-del" @click="handleDelete" :disabled="deleting">
                {{ deleting ? 'Deleting…' : 'Delete' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import api from '../utils/axios'
import MovieCard from '../components/MovieCard.vue'

const auth = useAuthStore()
const movies = ref([])
const loading = ref(true)
const loadError = ref('')
const searchQuery = ref('')

// ── Fetch movies ──────────────────────────────────────────────────
async function fetchMovies() {
  loading.value = true
  loadError.value = ''
  try {
    const res = await api.get('/movies/getMovies')
    movies.value = res.data.movies || []
  } catch {
    loadError.value = 'Failed to load movies. Make sure the API is running.'
  } finally {
    loading.value = false
  }
}

onMounted(fetchMovies)

// ── Search filter ─────────────────────────────────────────────────
const filteredMovies = computed(() => {
  const q = searchQuery.value.toLowerCase()
  if (!q) return movies.value
  return movies.value.filter(
    (m) =>
      m.title.toLowerCase().includes(q) ||
      m.genre?.toLowerCase().includes(q) ||
      m.director?.toLowerCase().includes(q)
  )
})

// ──────────────────────────────────────────────────────────────────
// ADMIN MODAL LOGIC
// ──────────────────────────────────────────────────────────────────
const currentYear = new Date().getFullYear()
const genres = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Crime',
  'Documentary', 'Drama', 'Fantasy', 'Horror', 'Mystery',
  'Romance', 'Sci-Fi', 'Thriller', 'Western',
]

const showModal = ref(false)
const editingMovie = ref(null)
const modalLoading = ref(false)
const modalError = ref('')

const mForm = reactive({ title: '', director: '', year: '', genre: '', description: '' })
const mTouched = reactive({ title: false, director: false, year: false, genre: false, description: false })

const mErrors = computed(() => {
  const e = {}
  if (!mForm.title) e.title = 'Title is required.'
  if (!mForm.director) e.director = 'Director is required.'
  if (!mForm.year) {
    e.year = 'Year is required.'
  } else if (mForm.year < 1888 || mForm.year > currentYear + 5) {
    e.year = `Year must be between 1888 and ${currentYear + 5}.`
  }
  if (!mForm.genre) e.genre = 'Please select a genre.'
  if (!mForm.description) {
    e.description = 'Description is required.'
  } else if (mForm.description.length < 10) {
    e.description = 'Description must be at least 10 characters.'
  } else if (mForm.description.length > 500) {
    e.description = 'Description cannot exceed 500 characters.'
  }
  return e
})

const isModalValid = computed(() => Object.keys(mErrors.value).length === 0)

function mTouch(field) { mTouched[field] = true }
function mTouchAll() { Object.keys(mTouched).forEach((k) => (mTouched[k] = true)) }

function openAddModal() {
  editingMovie.value = null
  Object.assign(mForm, { title: '', director: '', year: '', genre: '', description: '' })
  Object.keys(mTouched).forEach((k) => (mTouched[k] = false))
  modalError.value = ''
  showModal.value = true
}

function openEditModal(movie) {
  editingMovie.value = movie
  Object.assign(mForm, {
    title: movie.title,
    director: movie.director,
    year: movie.year,
    genre: movie.genre,
    description: movie.description,
  })
  Object.keys(mTouched).forEach((k) => (mTouched[k] = false))
  modalError.value = ''
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingMovie.value = null
}

async function handleSubmit() {
  mTouchAll()
  if (!isModalValid.value) return

  modalLoading.value = true
  modalError.value = ''

  const payload = {
    title: mForm.title,
    director: mForm.director,
    year: mForm.year,
    genre: mForm.genre,
    description: mForm.description,
  }

  try {
    if (editingMovie.value) {
      await api.patch(`/movies/updateMovie/${editingMovie.value._id}`, payload)
    } else {
      await api.post('/movies/addMovie', payload)
    }
    closeModal()
    await fetchMovies()
  } catch (err) {
    modalError.value =
      err.response?.data?.error || err.response?.data?.message || 'Something went wrong. Please try again.'
  } finally {
    modalLoading.value = false
  }
}

// ── Delete ────────────────────────────────────────────────────────
const deleteTarget = ref(null)
const deleting = ref(false)

function confirmDelete(movie) {
  deleteTarget.value = movie
}

async function handleDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await api.delete(`/movies/deleteMovie/${deleteTarget.value._id}`)
    deleteTarget.value = null
    await fetchMovies()
  } catch {
    deleteTarget.value = null
  } finally {
    deleting.value = false
  }
}
</script>

<style scoped>
.movies-page {
  padding-bottom: 4rem;
}

/* ── Hero ──────────────────────────────────────────────────────── */
.page-hero {
  position: relative;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-bottom: 1px solid var(--border);
  background: radial-gradient(ellipse 80% 100% at 50% 0%, rgba(155,26,46,0.18) 0%, transparent 70%);
}

.marquee-wrapper {
  position: absolute;
  inset: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
}
.marquee-track {
  display: flex;
  gap: 4rem;
  white-space: nowrap;
  animation: marquee 30s linear infinite;
  font-family: var(--font-display);
  font-size: 0.65rem;
  letter-spacing: 0.3em;
  color: rgba(200, 164, 90, 0.1);
  text-transform: uppercase;
}
@keyframes marquee {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}
.marquee-item { display: inline-block; }

.hero-content {
  position: relative;
  z-index: 2;
  text-align: center;
}
.hero-title {
  font-family: var(--font-display);
  font-size: clamp(2rem, 5vw, 3.5rem);
  font-weight: 900;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--gold);
  text-shadow: 0 0 60px rgba(200, 164, 90, 0.4);
  line-height: 1.1;
}
.hero-sub {
  font-size: 0.75rem;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-top: 0.5rem;
}

/* ── Section wrapper ───────────────────────────────────────────── */
.section-wrap {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2.5rem 2rem;
}

.section-title {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--gold);
}

/* ── Filter bar ────────────────────────────────────────────────── */
.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.search-input {
  background: var(--bg-card);
  border: 1px solid var(--border);
  color: var(--text-primary);
  font-family: var(--font-body);
  font-size: 0.85rem;
  padding: 0.6rem 1rem;
  border-radius: var(--radius);
  outline: none;
  width: 280px;
  transition: border-color 0.2s;
}
.search-input:focus {
  border-color: var(--gold-dark);
  box-shadow: 0 0 0 3px rgba(200,164,90,0.1);
}
.search-input::placeholder { color: var(--text-dim); }

/* ── Cards grid ────────────────────────────────────────────────── */
.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.no-results {
  grid-column: 1/-1;
  text-align: center;
  padding: 4rem 0;
  color: var(--text-muted);
  font-family: var(--font-display);
  font-size: 0.8rem;
  letter-spacing: 0.15em;
}

/* ── Loading ───────────────────────────────────────────────────── */
.loading-wrap {
  display: flex;
  justify-content: center;
  padding: 5rem 0;
}
.spinner {
  display: block;
  width: 36px;
  height: 36px;
  border: 2px solid var(--border);
  border-top-color: var(--gold);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Admin toolbar ─────────────────────────────────────────────── */
.admin-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  gap: 1rem;
}
.admin-add-btn {
  width: auto;
  font-size: 0.7rem;
  padding: 0.6rem 1.4rem;
}

/* ── Admin table ───────────────────────────────────────────────── */
.table-wrap {
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}

.admin-table th {
  font-family: var(--font-display);
  font-size: 0.6rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--gold);
  padding: 0.9rem 1.2rem;
  text-align: left;
  background: var(--bg-card);
  border-bottom: 1px solid var(--border);
}

.table-row {
  border-bottom: 1px solid rgba(200,164,90,0.07);
  transition: background 0.15s;
}
.table-row:last-child { border-bottom: none; }
.table-row:hover { background: rgba(200,164,90,0.04); }

.admin-table td {
  padding: 0.85rem 1.2rem;
  color: var(--text-primary);
  vertical-align: middle;
}

.cell-title {
  font-weight: 700;
  color: var(--text-primary);
  max-width: 220px;
}

.genre-chip {
  font-family: var(--font-display);
  font-size: 0.6rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  background: rgba(200,164,90,0.12);
  color: var(--gold);
  border: 1px solid var(--border);
  padding: 0.2rem 0.55rem;
  border-radius: 2px;
}

.cell-actions {
  display: flex;
  gap: 0.6rem;
  align-items: center;
}

.btn-sm {
  padding: 0.4rem 0.85rem !important;
  font-size: 0.62rem !important;
}

.empty-cell {
  text-align: center;
  color: var(--text-muted);
  padding: 3rem !important;
  font-family: var(--font-display);
  font-size: 0.75rem;
  letter-spacing: 0.15em;
}

/* ── Modal ─────────────────────────────────────────────────────── */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(6px);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.modal-box {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  width: 100%;
  max-width: 580px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(200,164,90,0.1);
}
.modal-sm { max-width: 400px; }

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--border);
}
.modal-title {
  font-family: var(--font-display);
  font-size: 0.9rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--gold);
}
.modal-close {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 1rem;
  cursor: pointer;
  line-height: 1;
  transition: color 0.2s;
}
.modal-close:hover { color: var(--text-primary); }

.modal-body {
  padding: 1.5rem;
}
.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--border);
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
}
.modal-submit { width: auto; padding: 0.65rem 1.8rem; }

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}
@media (max-width: 480px) {
  .form-row { grid-template-columns: 1fr; }
}

.char-count {
  display: block;
  font-size: 0.7rem;
  color: var(--text-dim);
  text-align: right;
  margin-top: 0.25rem;
}

.btn-confirm-del {
  padding: 0.6rem 1.4rem;
  font-size: 0.72rem;
}

/* Modal transition */
.modal-enter-active, .modal-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.modal-enter-from, .modal-leave-to {
  opacity: 0;
  transform: scale(0.96);
}
</style>
