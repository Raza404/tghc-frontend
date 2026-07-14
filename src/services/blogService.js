const API_BASE_URL = import.meta.env.VITE_API_URL;

/**
 * GET {API_BASE_URL}/blogs/by-goals?goals=sleep,stress&q=magnesium&limit=6
 *
 * Backed by lambda/blogs-by-goals/lambda_function.py, confirmed against
 * the real TGHC_Blogs schema (blogId / goalId / title / summary / url —
 * goalId is a single value per row, not a list). This function maps that
 * onto a stable API shape (`id`, `excerpt`, `goals: []`) so the rest of
 * the frontend (BlogCard, SuccessPage) doesn't need to know or care about
 * the DynamoDB field names.
 *
 * `goals` matches TGHC_GOALS ids, e.g. "sleep" — not the display name
 * "Improve Sleep Quality". Worth double-checking these actually overlap
 * with the real goalId values in TGHC_Blogs (see the Lambda's README) —
 * the one sample row seen so far used "general_health", which isn't in
 * TGHC_GOALS at all.
 *
 * `keyword` is optional free-text search against title/summary — not
 * currently exposed in any UI in this app, but the Lambda supports it if
 * you want a search box somewhere (e.g. this success page, or elsewhere
 * on the site).
 *
 * Response shape expected:
 * {
 *   "success": true,
 *   "blogs": [
 *     {
 *       "id": "01743f7d-...",
 *       "title": "What Are Pre-Menopause, Perimenopause, And Menopause?",
 *       "excerpt": "Educational guide explaining...",
 *       "thumbnail": "",                          // usually absent
 *       "url": "https://www.TGHClinic.com/post/...",
 *       "goals": ["general_health"]
 *     }
 *   ]
 * }
 */
export async function getBlogsByGoals(goalIds, { limit = 6, keyword = '' } = {}) {
  const ids = (goalIds || []).filter(Boolean);
  const q = keyword.trim();

  if (ids.length === 0 && !q) return [];

  const params = new URLSearchParams({ limit: String(limit) });
  if (ids.length > 0) params.set('goals', ids.join(','));
  if (q) params.set('q', q);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/blogs/by-goals?${params.toString()}`);
  } catch {
    throw new Error('Network error while loading recommended articles.');
  }

  if (!response.ok) {
    throw new Error(`Failed to load blogs (status ${response.status})`);
  }

  const data = await response.json().catch(() => null);

  if (!data?.success || !Array.isArray(data?.blogs)) {
    throw new Error('Blog response was malformed');
  }

  return data.blogs;
}