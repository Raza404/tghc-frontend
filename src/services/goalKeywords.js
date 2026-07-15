// Was goalImageService.js — slimmed down after removing the goal-images
// API call entirely (GoalsPage.vue and SuccessPage.vue now use GoalIcon
// clipart instead of fetched photos). The one thing still needed is this:
// turning a goal's display name into a search phrase for blog matching
// (blogService.js / SuccessPage.vue).

// Verbs that prefix every TGHC_GOALS display name but aren't part of the
// natural search phrase (e.g. "Reverse Fatty Liver" -> "fatty liver").
const LEADING_VERBS = [
  'improve', 'manage', 'boost', 'enhance', 'build', 'increase',
  'lower', 'reduce', 'support', 'maintain', 'lose', 'reverse',
];

function stripLeadingVerb(name) {
  const words = name.split(' ');
  return words.length > 1 && LEADING_VERBS.includes(words[0].toLowerCase())
    ? words.slice(1).join(' ')
    : name;
}

/**
 * Converts a TGHC goal display name into a natural search phrase for the
 * blogs-by-goals Lambda's title/summary keyword matching (blogService.js).
 *
 *   "Reverse Fatty Liver"       -> "fatty liver"
 *   "Improve Women's Health"    -> "womens health"   (apostrophe dropped, not turned into a space)
 *
 * Apostrophes are dropped outright rather than turned into a space/
 * underscore — the Lambda's own matching does the same normalization on
 * the blog's title/summary text, so both sides need to agree or a phrase
 * like "women's health" would never substring-match.
 */
export function goalNameToKeywordPhrase(name) {
  return stripLeadingVerb(name)
    .toLowerCase()
    .replace(/['’]/g, '');
}
