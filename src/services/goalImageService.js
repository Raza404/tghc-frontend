const API_BASE_URL = import.meta.env.VITE_API_URL;

// Verbs that prefix every TGHC_GOALS display name but are dropped from the
// Lambda's image-bucket keys (e.g. "Improve Mental Health" -> "mental_health").
const LEADING_VERBS = [
  'improve', 'manage', 'boost', 'enhance', 'build', 'increase',
  'lower', 'reduce', 'support', 'maintain', 'lose', 'reverse',
];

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
  const words = name.split(' ');
  const withoutLeadingVerb =
    words.length > 1 && LEADING_VERBS.includes(words[0].toLowerCase())
      ? words.slice(1).join(' ')
      : name;

  return withoutLeadingVerb
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/['’]/g, '_')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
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