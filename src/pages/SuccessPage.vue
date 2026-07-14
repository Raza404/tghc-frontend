<template>
  <TGHCBackground>
    <AuthCard>
      <div class="success-icon-wrap">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 6L9 17l-5-5" />
        </svg>
      </div>

      <h1 class="auth-title" style="font-size:26px">
        You're all set,<br />{{ name }}!
      </h1>
      <p style="text-align:center;color:#6b7280;font-size:15px;line-height:1.6;margin-bottom:28px">
        Your personalized TGHC newsletters are<br />now configured and ready to go.
      </p>

      <div v-if="primaryGoalName" class="goal-summary-block">
        <p class="goal-summary-label">Your Selected Goals</p>
        <div class="selection-summary">
          <span class="sel-badge primary">{{ primaryGoalName }}</span>
          <span v-for="n in secondaryGoalNames" :key="n" class="sel-badge secondary">{{ n }}</span>
        </div>
      </div>

      <div class="blogs-block">
        <p class="goal-summary-label">Recommended For You</p>

        <div v-if="blogsLoading" class="blogs-loading">
          <span class="spinner" />
        </div>

        <div v-else-if="blogsError" class="blogs-empty">
          <p>We couldn't load articles right now.</p>
        </div>

        <div v-else-if="blogs.length === 0" class="blogs-empty">
          <p>No articles matched your goals yet — check back soon.</p>
        </div>

        <div v-else class="blog-grid">
          <BlogCard v-for="b in blogs" :key="b.id" :blog="b" />
        </div>
      </div>

      <button class="btn-primary" style="margin-top:12px" @click="goToSite">
        Back to TGHC website →
      </button>
    </AuthCard>
  </TGHCBackground>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';

import TGHCBackground from '../components/TGHCBackground.vue';
import AuthCard from '../components/AuthCard.vue';
import BlogCard from '../components/BlogCard.vue';

import { TGHC_SITE_URL } from '../services/constants';
import { getBlogsByKeywords } from '../services/blogService';
import { getGoalImages, goalNameToImageKey, goalNameToKeywordPhrase } from '../services/goalImageService';
import { flowState } from '../store/flowState';

const name = computed(() => flowState.signupData?.firstName || 'there');

const primaryGoalName = computed(() => flowState.goals?.primaryGoal || '');
const secondaryGoalNames = computed(() => flowState.goals?.secondaryGoals || []);

const blogs = ref([]);
const blogsLoading = ref(true);
const blogsError = ref(false);

// Request a bigger candidate pool than we'll actually show (capped at
// blogService/Lambda's max) — pickOneBlogPerGoal below needs enough
// options to find a match for each goal independently, since the Lambda's
// own top-N ranking could otherwise be dominated by one goal's matches
// and starve the others.
const CANDIDATE_POOL_SIZE = 20;

onMounted(async () => {
  const goalKeywordPairs = [primaryGoalName.value, ...secondaryGoalNames.value]
    .filter(Boolean)
    .map((goalName) => ({ goalName, keyword: goalNameToKeywordPhrase(goalName) }));

  if (goalKeywordPairs.length === 0) {
    blogsLoading.value = false;
    return;
  }

  try {
    // Blogs and goal-images are independent — fetch in parallel. Goal
    // images are best-effort here: they're just filling in the empty
    // thumbnail space for blogs that don't have their own image, so a
    // failure shouldn't block the blogs themselves from showing.
    const [candidatePool, imagesByKey] = await Promise.all([
      getBlogsByKeywords(
        goalKeywordPairs.map((p) => p.keyword),
        { limit: CANDIDATE_POOL_SIZE }
      ),
      getGoalImages().catch(() => null),
    ]);

    blogs.value = pickOneBlogPerGoal(goalKeywordPairs, candidatePool).map((pick) => ({
      ...pick.blog,
      fallbackImage: pickFallbackImage(pick.goalName, imagesByKey),
    }));
  } catch (err) {
    blogsError.value = true;
  } finally {
    blogsLoading.value = false;
  }
});

function normalizeText(text) {
  // Mirrors the Lambda's own normalization (lambda/blogs-by-goals/
  // lambda_function.py's matching_keywords) — apostrophes stripped, not
  // turned into spaces, so e.g. "womens health" matches "Women's Health".
  return (text || '').toLowerCase().replace(/['’]/g, '');
}

// Caps display at one article per selected goal (max = number of goals
// picked, so 1-5). Rather than trust the Lambda's aggregate relevance
// ranking — which could return several blogs all matching one goal and
// zero for another — this claims the best available match independently
// for each goal, in selection order (primary first), skipping any blog
// already claimed by an earlier goal so the same article can't fill two
// slots.
function pickOneBlogPerGoal(goalKeywordPairs, candidatePool) {
  const claimed = new Set();
  const picks = [];

  for (const { goalName, keyword } of goalKeywordPairs) {
    const match = candidatePool.find(
      (blog) =>
        !claimed.has(blog.id) &&
        (normalizeText(blog.title).includes(keyword) || normalizeText(blog.excerpt).includes(keyword))
    );
    if (match) {
      claimed.add(match.id);
      picks.push({ blog: match, goalName });
    }
  }

  return picks;
}

// A blog has no thumbnail field at all in TGHC_Blogs (confirmed from the
// real schema), so this fallback is what actually fills the thumbnail
// area for every card. Keyed directly off the goal that earned this blog
// its slot (known precisely from pickOneBlogPerGoal above) rather than
// the blog's own `goals`/goalId field from the DB — that's the same
// unreliable tagging (e.g. "general_health" not matching any TGHC_GOALS
// id) that broke goal-based matching in the first place, so it's not
// trustworthy for this either.
function pickFallbackImage(goalName, imagesByKey) {
  if (!imagesByKey) return '';
  const images = imagesByKey[goalNameToImageKey(goalName)];
  return Array.isArray(images) && images.length > 0 ? images[0] : '';
}

function goToSite() {
  window.location.href = TGHC_SITE_URL;
}
</script>

<style scoped>
.goal-summary-block {
  margin-bottom: 24px;
}

.goal-summary-label {
  font-size: 12px;
  font-weight: 600;
  color: #9ca3af;
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  text-align: center;
}

.selection-summary {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.blogs-block {
  margin-bottom: 24px;
}

.blog-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.blogs-loading,
.blogs-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 0;
  color: #9ca3af;
  font-size: 13px;
  text-align: center;
}
</style>
