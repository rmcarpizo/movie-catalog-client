<template>
  <article class="movie-card">
    <!-- Genre badge -->
    <div class="card-genre">{{ movie.genre }}</div>

    <!-- Poster placeholder -->
    <div class="card-poster" aria-hidden="true">
      <span class="poster-icon">{{ genreIcon }}</span>
      <div class="poster-scanlines"></div>
    </div>

    <div class="card-body">
      <h3 class="card-title">{{ movie.title }}</h3>
      <div class="card-meta">
        <span class="meta-item">
          <span class="meta-label">Dir.</span>
          {{ movie.director }}
        </span>
        <span class="meta-item">
          <span class="meta-label">Year</span>
          {{ movie.year }}
        </span>
      </div>
      <p class="card-desc">{{ truncated }}</p>
    </div>

    <div class="card-footer">
      <div class="comment-count">
        💬 {{ movie.comments?.length || 0 }} comment{{ movie.comments?.length !== 1 ? 's' : '' }}
      </div>
      <RouterLink
        v-if="loggedIn"
        :to="`/movies/${movie._id}`"
        class="btn-view"
      >
        View Movie
      </RouterLink>
      <RouterLink
        v-else
        to="/login"
        class="btn-view btn-view-locked"
        title="Sign in to view details"
      >
        Sign in
      </RouterLink>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  movie: { type: Object, required: true },
  loggedIn: { type: Boolean, default: false },
})

const GENRE_ICONS = {
  Action: '💥', Adventure: '🗺️', Animation: '🎨', Comedy: '😂',
  Crime: '🔍', Documentary: '📽️', Drama: '🎭', Fantasy: '🧙',
  Horror: '👻', Mystery: '🕵️', Romance: '❤️', 'Sci-Fi': '🚀',
  Thriller: '😰', Western: '🤠',
}
const genreIcon = computed(() => GENRE_ICONS[props.movie.genre] || '🎬')

const truncated = computed(() => {
  const desc = props.movie.description || ''
  return desc.length > 100 ? desc.slice(0, 100) + '…' : desc
})
</script>

<style scoped>
.movie-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
  cursor: default;
}
.movie-card:hover {
  transform: translateY(-4px);
  border-color: var(--border-hover);
  box-shadow: var(--shadow-card), 0 0 25px rgba(200,164,90,0.1);
}

/* ── Genre badge ────────────────────────────────────────────────── */
.card-genre {
  font-family: var(--font-display);
  font-size: 0.58rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--gold);
  background: rgba(200,164,90,0.1);
  border-bottom: 1px solid var(--border);
  padding: 0.4rem 0.9rem;
}

/* ── Poster ─────────────────────────────────────────────────────── */
.card-poster {
  height: 140px;
  background:
    linear-gradient(160deg, var(--bg-raised) 0%, var(--bg-dark) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  border-bottom: 1px solid var(--border);
}
.poster-icon {
  font-size: 3rem;
  line-height: 1;
  filter: drop-shadow(0 4px 20px rgba(0,0,0,0.6));
  z-index: 1;
  position: relative;
}
.poster-scanlines {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    to bottom,
    transparent,
    transparent 2px,
    rgba(0,0,0,0.08) 2px,
    rgba(0,0,0,0.08) 4px
  );
  pointer-events: none;
}

/* ── Card body ──────────────────────────────────────────────────── */
.card-body {
  padding: 1rem 1.1rem 0.75rem;
  flex: 1;
}

.card-title {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
  line-height: 1.3;
}

.card-meta {
  display: flex;
  gap: 1rem;
  margin-bottom: 0.65rem;
  flex-wrap: wrap;
}
.meta-item {
  font-size: 0.75rem;
  color: var(--text-muted);
}
.meta-label {
  font-family: var(--font-display);
  font-size: 0.58rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--text-dim);
  margin-right: 0.3rem;
}

.card-desc {
  font-size: 0.82rem;
  color: var(--text-muted);
  line-height: 1.55;
}

/* ── Card footer ────────────────────────────────────────────────── */
.card-footer {
  padding: 0.85rem 1.1rem;
  border-top: 1px solid var(--border));
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid var(--border);
}

.comment-count {
  font-size: 0.72rem;
  color: var(--text-dim);
}

.btn-view {
  font-family: var(--font-display);
  font-size: 0.62rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--gold);
  text-decoration: none;
  border: 1px solid var(--border);
  padding: 0.4rem 0.9rem;
  border-radius: var(--radius);
  transition: border-color 0.2s, background 0.2s;
}
.btn-view:hover {
  border-color: var(--gold);
  background: rgba(200,164,90,0.1);
}
.btn-view-locked {
  color: var(--text-dim);
  border-color: transparent;
}
.btn-view-locked:hover {
  color: var(--gold);
  border-color: var(--border);
}
</style>
