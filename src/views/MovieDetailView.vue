<template>
  <div class="detail-page">

    <!-- Back link -->
    <div class="back-wrap">
      <RouterLink to="/movies" class="back-link">← Back to Catalog</RouterLink>
    </div>

    <div v-if="loading" class="loading-wrap">
      <span class="spinner" aria-label="Loading movie…"></span>
    </div>

    <div v-else-if="error" class="section-wrap">
      <div class="global-alert error">{{ error }}</div>
    </div>

    <template v-else-if="movie">
      <!-- ── Movie header ──────────────────────────────────────────── -->
      <div class="detail-hero">
        <div class="detail-hero-bg" aria-hidden="true">
          <div class="detail-hero-icon">{{ genreIcon }}</div>
        </div>
        <div class="detail-hero-content">
          <div class="genre-badge">{{ movie.genre }}</div>
          <h1 class="detail-title">{{ movie.title }}</h1>
          <div class="detail-meta">
            <span class="meta-pill">
              <span class="meta-label">Directed by</span>
              {{ movie.director }}
            </span>
            <span class="meta-pill">
              <span class="meta-label">Year</span>
              {{ movie.year }}
            </span>
          </div>
        </div>
      </div>

      <div class="detail-body">
        <!-- ── Description ─────────────────────────────────────────── -->
        <section class="detail-section">
          <h2 class="section-heading">Synopsis</h2>
          <p class="detail-desc">{{ movie.description }}</p>
        </section>

        <!-- ── Comments section ─────────────────────────────────────── -->
        <section class="detail-section">
          <h2 class="section-heading">
            Audience Comments
            <span class="count-badge">{{ movie.comments?.length || 0 }}</span>
          </h2>

          <!-- Add comment -->
          <div class="add-comment-box">
            <div v-if="commentSuccess" class="global-alert success" style="margin-bottom: 1rem;">
              Comment posted!
            </div>
            <div v-if="commentError" class="global-alert error" style="margin-bottom: 1rem;">
              {{ commentError }}
            </div>
            <div class="form-group">
              <label for="comment-input">Your Review</label>
              <textarea
                id="comment-input"
                v-model.trim="commentText"
                rows="3"
                placeholder="Share your thoughts on this film…"
                :class="{ invalid: commentTouched && !commentText }"
                @blur="commentTouched = true"
              ></textarea>
              <span v-if="commentTouched && !commentText" class="field-error">
                Please write something before posting.
              </span>
            </div>
            <div class="comment-actions">
              <button
                id="addComment"
                class="btn-primary add-comment-btn"
                @click="handleAddComment"
                :disabled="commentLoading || !commentText"
              >
                {{ commentLoading ? 'Posting…' : 'Post Comment' }}
              </button>
            </div>
          </div>

          <!-- Comments list -->
          <div class="comments-list">
            <div
              v-for="(c, i) in movie.comments"
              :key="i"
              class="comment-item"
            >
              <div class="comment-header">
                <span class="comment-avatar" aria-hidden="true">🎭</span>
                <span class="comment-user">Viewer {{ i + 1 }}</span>
              </div>
              <p class="comment-text">{{ c.comment }}</p>
            </div>
            <div v-if="!movie.comments || movie.comments.length === 0" class="no-comments">
              No comments yet. Be the first to share your thoughts!
            </div>
          </div>
        </section>
      </div>
    </template>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../utils/axios'

const route = useRoute()
const movie = ref(null)
const loading = ref(true)
const error = ref('')

const commentText = ref('')
const commentTouched = ref(false)
const commentLoading = ref(false)
const commentError = ref('')
const commentSuccess = ref(false)

const GENRE_ICONS = {
  Action: '💥', Adventure: '🗺️', Animation: '🎨', Comedy: '😂',
  Crime: '🔍', Documentary: '📽️', Drama: '🎭', Fantasy: '🧙',
  Horror: '👻', Mystery: '🕵️', Romance: '❤️', 'Sci-Fi': '🚀',
  Thriller: '😰', Western: '🤠',
}
const genreIcon = computed(() => GENRE_ICONS[movie.value?.genre] || '🎬')

async function fetchMovie() {
  loading.value = true
  error.value = ''
  try {
    const res = await api.get(`/movies/getMovie/${route.params.id}`)
    movie.value = res.data.movie
  } catch {
    error.value = 'Could not load this movie. It may have been removed.'
  } finally {
    loading.value = false
  }
}

async function handleAddComment() {
  commentTouched.value = true
  if (!commentText.value) return

  commentLoading.value = true
  commentError.value = ''
  commentSuccess.value = false

  try {
    const res = await api.patch(`/movies/addComment/${route.params.id}`, {
      comment: commentText.value,
    })
    movie.value = res.data.updatedMovie
    commentText.value = ''
    commentTouched.value = false
    commentSuccess.value = true
    setTimeout(() => (commentSuccess.value = false), 3000)
  } catch (err) {
    commentError.value =
      err.response?.data?.error || 'Failed to post comment. Please try again.'
  } finally {
    commentLoading.value = false
  }
}

onMounted(fetchMovie)
</script>

<style scoped>
.detail-page {
  max-width: 860px;
  margin: 0 auto;
  padding-bottom: 5rem;
}

.back-wrap {
  padding: 1.5rem 2rem 0;
}
.back-link {
  font-family: var(--font-display);
  font-size: 0.65rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--text-muted);
  text-decoration: none;
  transition: color 0.2s;
}
.back-link:hover { color: var(--gold); }

/* ── Loading ───────────────────────────────────────────────────── */
.loading-wrap {
  display: flex;
  justify-content: center;
  padding: 6rem 0;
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

/* ── Hero ──────────────────────────────────────────────────────── */
.detail-hero {
  position: relative;
  min-height: 260px;
  display: flex;
  align-items: flex-end;
  padding: 2rem;
  margin: 1.5rem 2rem 0;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  overflow: hidden;
}

.detail-hero-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(160deg, var(--bg-raised) 0%, var(--bg-dark) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}
.detail-hero-icon {
  font-size: 8rem;
  opacity: 0.12;
  filter: blur(2px);
  pointer-events: none;
  user-select: none;
}

/* Dark gradient at the bottom of the hero for text legibility */
.detail-hero::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(5,5,7,0.9) 0%, transparent 60%);
  pointer-events: none;
}

.detail-hero-content {
  position: relative;
  z-index: 2;
}

.genre-badge {
  font-family: var(--font-display);
  font-size: 0.58rem;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: var(--gold);
  border: 1px solid var(--border);
  padding: 0.25rem 0.6rem;
  border-radius: 2px;
  display: inline-block;
  margin-bottom: 0.6rem;
}

.detail-title {
  font-family: var(--font-display);
  font-size: clamp(1.6rem, 4vw, 2.8rem);
  font-weight: 900;
  letter-spacing: 0.05em;
  color: var(--text-primary);
  line-height: 1.1;
  margin-bottom: 0.85rem;
}

.detail-meta {
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
}
.meta-pill {
  font-size: 0.82rem;
  color: var(--text-muted);
}
.meta-label {
  font-family: var(--font-display);
  font-size: 0.58rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--text-dim);
  display: block;
  margin-bottom: 0.1rem;
}

/* ── Body ──────────────────────────────────────────────────────── */
.detail-body {
  padding: 0 2rem;
}

.detail-section {
  margin-top: 2.5rem;
  padding-top: 2rem;
  border-top: 1px solid var(--border);
}
.detail-section:first-child { border-top: none; }

.section-heading {
  font-family: var(--font-display);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: var(--gold);
  margin-bottom: 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.count-badge {
  font-family: var(--font-body);
  font-size: 0.7rem;
  letter-spacing: 0;
  background: rgba(200,164,90,0.15);
  color: var(--gold);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 0.1rem 0.5rem;
}

.detail-desc {
  font-size: 1rem;
  line-height: 1.75;
  color: var(--text-muted);
}

/* ── Add comment ───────────────────────────────────────────────── */
.add-comment-box {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1.25rem;
  margin-bottom: 1.5rem;
}
.comment-actions {
  display: flex;
  justify-content: flex-end;
}
.add-comment-btn {
  width: auto;
  font-size: 0.68rem;
  padding: 0.6rem 1.5rem;
}

/* ── Comments list ─────────────────────────────────────────────── */
.comments-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.comment-item {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1rem 1.2rem;
  transition: border-color 0.2s;
}
.comment-item:hover { border-color: var(--border-hover); }

.comment-header {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.5rem;
}
.comment-avatar {
  font-size: 1rem;
  line-height: 1;
}
.comment-user {
  font-family: var(--font-display);
  font-size: 0.65rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--gold);
}
.comment-text {
  font-size: 0.88rem;
  color: var(--text-muted);
  line-height: 1.6;
}

.no-comments {
  text-align: center;
  padding: 2.5rem 0;
  color: var(--text-dim);
  font-family: var(--font-display);
  font-size: 0.72rem;
  letter-spacing: 0.15em;
}

.section-wrap {
  max-width: 860px;
  margin: 0 auto;
  padding: 2rem;
}
</style>
