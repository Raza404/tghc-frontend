// Was hardcoded as the literal string 'https://tghclinic.com' in both
// LoginPage.vue and SuccessPage.vue. Centralizing it here means (a) it's
// configurable per environment via .env instead of requiring a code change
// to point staging builds somewhere else, and (b) there's one place to
// audit/change it instead of two places that can silently drift apart.
export const TGHC_SITE_URL = import.meta.env.VITE_SITE_URL || 'https://tghclinic.com';

export const TGHC_GOALS = [
  { id: 'sleep', name: 'Improve Sleep Quality', icon: '😴' },
  { id: 'stress', name: 'Manage Stress Levels', icon: '🧘' },
  { id: 'immunity', name: 'Boost Immunity', icon: '🛡️' },
  { id: 'flexibility', name: 'Enhance Flexibility & Mobility', icon: '🤸' },
  { id: 'bloodsugar', name: 'Improve Blood Sugar Control', icon: '💉' },
  { id: 'bp', name: 'Lower Blood Pressure', icon: '❤️' },
  { id: 'cholesterol', name: 'Improve Cholesterol Levels', icon: '🩺' },
  { id: 'eating', name: 'Build Healthy Eating Habits', icon: '🥗' },
  { id: 'activity', name: 'Increase Daily Physical Activity', icon: '🏃' },
  { id: 'posture', name: 'Improve Posture', icon: '🦴' },
  { id: 'bodyfat', name: 'Reduce Body Fat', icon: '⚖️' },
  { id: 'hormonal', name: 'Support Hormonal Balance', icon: '⚗️' },
  { id: 'hydration', name: 'Improve Hydration Habits', icon: '💧' },
  { id: 'focus', name: 'Enhance Focus & Concentration', icon: '🎯' },
  { id: 'fitness', name: 'Maintain Overall Fitness', icon: '💪' },
  { id: 'weight', name: 'Lose Weight', icon: '🏋️' },
  { id: 'liver', name: 'Reverse Fatty Liver', icon: '🔬' },
  { id: 'heart', name: 'Improve Heart Health', icon: '💗' },
  { id: 'mental', name: 'Improve Mental Health', icon: '🧠' },
  { id: 'digestive', name: 'Improve Digestive Health', icon: '🌿' },
  { id: 'kidney', name: 'Improve Kidney Health', icon: '🫘' },
  { id: 'meds', name: 'Reduce Medications', icon: '💊' },
  { id: 'muscle', name: 'Increase Muscle Mass', icon: '🦾' },
  { id: 'energy', name: 'Improve Energy Levels', icon: '⚡' },
  { id: 'womens', name: "Improve Women's Health", icon: '🌸' },
  { id: 'vitality', name: 'Improve Vitality and Overall Wellbeing', icon: '✨' },
];

/**
 * Groups TGHC_GOALS into named sections for the selection grid on
 * GoalsPage.vue — purely a display/scanning aid (26 flat cards was
 * overwhelming), no effect on card design, click behavior, or the
 * primary/secondary selection logic itself.
 *
 * Every TGHC_GOALS id must appear in exactly one category here. 'vitality'
 * only lives under "General Wellness Goals" — it isn't duplicated under
 * "Sleep & Recovery" too, even though it could arguably fit either.
 */
export const GOAL_CATEGORIES = [
  { name: 'Mental & Cognitive Health', goalIds: ['stress', 'mental', 'focus'] },
  { name: 'Sleep & Recovery', goalIds: ['sleep', 'energy'] },
  { name: 'Cardiovascular Health', goalIds: ['heart', 'bp', 'cholesterol'] },
  { name: 'Metabolic & Medical Health', goalIds: ['bloodsugar', 'liver', 'meds'] },
  { name: 'Immunity & Internal Health', goalIds: ['immunity', 'digestive', 'kidney'] },
  { name: 'Weight Management & Body Composition', goalIds: ['weight', 'bodyfat', 'muscle'] },
  { name: 'Physical Fitness & Performance', goalIds: ['fitness', 'activity'] },
  { name: 'Mobility, Posture & Movement', goalIds: ['flexibility', 'posture'] },
  { name: 'Nutrition & Lifestyle Habits', goalIds: ['eating', 'hydration'] },
  { name: 'Hormonal & Specialized Health', goalIds: ['hormonal', 'womens'] },
  { name: 'General Wellness Goals', goalIds: ['vitality'] },
];
