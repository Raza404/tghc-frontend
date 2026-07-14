const API_BASE_URL = import.meta.env.VITE_API_URL;

// Verbs that prefix every TGHC_GOALS display name but are dropped from the
// Lambda's image-bucket keys (e.g. "Improve Mental Health" -> "mental_health").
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
 * Converts a TGHC goal display name into the snake_case key used by the
 * DynamoDB-backed image Lambda.
 *
 * Verified against the live endpoint's actual key set (2026-06):
 *   "Improve Mental Health"                  -> "mental_health"
 *   "Improve Women's Health"                  -> "women_s_health"   (apostrophe -> underscore, not dropped)
 *   "Improve Vitality and Overall Wellbeing"  -> "vitality_and_overall_wellbeing"
 *
 * The rule: strip the leading verb word (it's never part of the key),
 * then snake_case everything else, turning apostrophes into underscores
 * rather than removing them.
 *
 * This is the single place that defines the name -> image-key convention.
 * If the Lambda's key format ever changes, update only this function.
 */
export function goalNameToImageKey(name) {
  return stripLeadingVerb(name)
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/['’]/g, '_')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/**
 * Converts a TGHC goal display name into a natural search phrase for the
 * blogs-by-goals Lambda's title/summary keyword matching (blogService.js).
 *
 *   "Reverse Fatty Liver"       -> "fatty liver"
 *   "Improve Women's Health"    -> "womens health"   (apostrophe dropped, not turned into a space)
 *
 * Deliberately NOT the same transform as goalNameToImageKey: that one
 * turns apostrophes into underscores/spaces (e.g. "women_s_health"),
 * which would produce the keyword "women s health" — a 3-token phrase
 * that can never substring-match real text like "Women's Health", since
 * the Lambda strips apostrophes without inserting a space on its side
 * (lambda/blogs-by-goals/lambda_function.py's matching_keywords). Both
 * sides need to normalize apostrophes the same way for substring matching
 * to actually work.
 */
export function goalNameToKeywordPhrase(name) {
  return stripLeadingVerb(name)
    .toLowerCase()
    .replace(/['’]/g, '');
}

/**
 * Fetches the goal -> images map from the backend.
 * Shape: { [imageKey]: string[] }
 * Throws on network/parse failure so callers can decide how to degrade.
 */
export async function getGoalImages() {
  const response = await fetch(`${API_BASE_URL}/goals/images`);

  if (!response.ok) {
    throw new Error(`Failed to load goal images (status ${response.status})`);
  }

  const data = await response.json();

  if (!data?.success || !data?.goals) {
    throw new Error('Goal image response was malformed');
  }

  return data.goals;
}

/**
 * Merges a list of TGHC_GOALS-shaped goal objects with their images,
 * returning new objects with an `images` array attached. Goals with no
 * matching image bucket (or an empty one) get an empty array, so
 * downstream UI can fall back gracefully instead of breaking.
 */
export function attachImagesToGoals(goals, imagesByKey) {
  return goals.map((goal) => {
    const key = goalNameToImageKey(goal.name);
    const images = imagesByKey?.[key];
    return {
      ...goal,
      images: Array.isArray(images) ? images : [],
    };
  });
}