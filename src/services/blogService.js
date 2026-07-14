const API_BASE_URL = import.meta.env.VITE_API_URL;

/**
 * GET {API_BASE_URL}/blogs/by-goals?q=fatty liver,sleep quality&limit=6
 *
 * Matches purely against blog `title`/`summary` text now — goalId-based
 * matching (lambda/blogs-by-goals/lambda_function.py's previous version)
 * turned out unreliable, since goalId tagging in TGHC_Blogs didn't
 * consistently line up with TGHC_GOALS ids. This sidesteps that: callers
 * pass free-text search phrases (e.g. derived from goal names) instead of
 * ids, and the Lambda does a case-insensitive substring match.
 *
 * Response shape:
 * {
 *   "success": true,
 *   "blogs": [
 *     {
 *       "id": "01743f7d-...",
 *       "title": "What Are Pre-Menopause, Perimenopause, And Menopause?",
 *       "excerpt": "Educational guide explaining...",
 *       "thumbnail": "",
 *       "url": "https://www.TGHClinic.com/post/...",
 *       "goals": ["general_health"]   // passthrough only, not used for matching
 *     }
 *   ]
 * }
 */
export async function getBlogsByKeywords(keywords, { limit = 6 } = {}) {
  const terms = (keywords || []).map((k) => (k || '').trim()).filter(Boolean);
  if (terms.length === 0) return [];

  const params = new URLSearchParams({ q: terms.join(','), limit: String(limit) });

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
