<template>
  <a class="blog-card" :href="blog.url" target="_blank" rel="noreferrer noopener">
    <div class="blog-thumb">
      <img v-if="!imageFailed && imageSrc" :src="imageSrc" :alt="blog.title" loading="lazy" @error="imageFailed = true" />
      <div v-else class="blog-thumb-icon" aria-hidden="true">
        <GoalIcon v-if="goalId" :goal-id="goalId" :stroke-width="1.4" />
      </div>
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
import GoalIcon from './GoalIcon.vue';

const props = defineProps({
  blog: { type: Object, required: true },
  // The TGHC_GOALS id that earned this blog its slot (see SuccessPage.vue's
  // pickOneBlogPerGoal) — only used as the clipart fallback if no image is
  // available or the image fails to load, not as the primary visual.
  goalId: { type: String, default: '' },
});

const imageFailed = ref(false);

// Prefer the blog's own thumbnail (TGHC_Blogs rows don't have one in
// practice, but check anyway); otherwise the fetched goal image
// (SuccessPage.vue's fallbackImage, from the still-live /goals/images
// Lambda). GoalIcon only shows if neither is available or the image
// 404s — a real photo/illustration is the intended look here, the icon
// is just the safety net.
const imageSrc = computed(() => props.blog.thumbnail || props.blog.fallbackImage || '');
</script>

<style scoped>
.blog-card {
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid #e6e3ef;
  text-decoration: none;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.blog-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(17, 24, 39, 0.08);
  border-color: #4527a0;
}

.blog-thumb {
  width: 100%;
  height: 120px;
  flex-shrink: 0;
  background: #f8f7fb;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.blog-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.blog-thumb-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #4527a0;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.blog-thumb-icon svg { width: 20px; height: 20px; }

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
  color: #4527a0;
}
</style>
