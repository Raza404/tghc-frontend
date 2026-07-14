<template>
  <a class="blog-card" :href="blog.url" target="_blank" rel="noreferrer noopener">
    <div class="blog-thumb">
      <img v-if="!imageFailed && imageSrc" :src="imageSrc" :alt="blog.title" loading="lazy" @error="imageFailed = true" />
      <div v-else class="blog-thumb-fallback" aria-hidden="true" />
    </div>
    <div class="blog-body">
      <p class="blog-title">{{ blog.title }}</p>
      <p v-if="blog.excerpt" class="blog-excerpt">{{ blog.excerpt }}</p>
      <span class="blog-readmore">Read article →</span>
    </div>
  </a>
</template>

<script setup>
import { computed, ref } from 'vue';

const props = defineProps({
  blog: { type: Object, required: true },
});

const imageFailed = ref(false);

// Prefer the blog's own thumbnail; fall back to the matched goal's image
// (attached by SuccessPage as `fallbackImage`) so the thumbnail area isn't
// just an empty gradient block when a blog post has no image of its own.
const imageSrc = computed(() => props.blog.thumbnail || props.blog.fallbackImage || '');
</script>

<style scoped>
.blog-card {
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  overflow: hidden;
  background: #ffffff;
  border: 2px solid #e5e7eb;
  text-decoration: none;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.blog-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(17, 24, 39, 0.08);
  border-color: #a855f7;
}

.blog-thumb {
  width: 100%;
  height: 120px;
  flex-shrink: 0;
  background: #f3f4f6;
  overflow: hidden;
}

.blog-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.blog-thumb-fallback {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #00d4e8 0%, #4a6cf7 30%, #9b59b6 65%, #e91e8c 100%);
  opacity: 0.85;
}

.blog-body {
  padding: 12px 14px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.blog-title {
  font-weight: 600;
  font-size: 13.5px;
  line-height: 1.35;
  color: #1a1a2e;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.blog-excerpt {
  font-size: 12px;
  line-height: 1.4;
  color: #6b7280;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.blog-readmore {
  margin-top: 2px;
  font-size: 12px;
  font-weight: 600;
  color: #7c3aed;
}
</style>
