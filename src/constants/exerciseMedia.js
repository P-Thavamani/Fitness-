/**
 * exerciseMedia.js
 *
 * Central mapping of exercise names → local image and video assets.
 * All folder and file names have been sanitised (no spaces).
 *
 * Daily-workout exercises that DO have assets:
 *   pushups  → push_up/push_up_g6.jpg
 *   squats   → Squat/squat_2900021.jpg
 *   plank    → Plank/plank_600091.jpg
 *   pullups  → pull_up/pull_up_g13.jpg
 *
 * Exercises WITHOUT assets (situps, lunges, burpees, etc.) return null
 * so the UI falls back to the MaterialIcons icon — this is intentional.
 */

// ── Images ─────────────────────────────────────────────────────────────────
const IMAGE_PUSH_UP         = require('../../assets/images/push_up/push_up_g6.jpg');
const IMAGE_SQUAT           = require('../../assets/images/Squat/squat_2900021.jpg');
const IMAGE_PLANK           = require('../../assets/images/Plank/plank_600091.jpg');
const IMAGE_PULL_UP         = require('../../assets/images/pull_up/pull_up_g13.jpg');
const IMAGE_DEADLIFT        = require('../../assets/images/Deadlift/deadlift_g18.jpg');
const IMAGE_BENCH_PRESS     = require('../../assets/images/bench_press/bench_press_g9.jpg');
const IMAGE_INCLINE_BENCH   = require('../../assets/images/incline_bench_press/incline_bench_press_g12.jpg');
const IMAGE_DECLINE_BENCH   = require('../../assets/images/decline_bench_press/dbp_g2.jpg');
const IMAGE_SHOULDER_PRESS  = require('../../assets/images/shoulder_press/shoulder_press_g5.jpg');
const IMAGE_LAT_PULLDOWN    = require('../../assets/images/lat_pulldown/lat_pulldown_g6.jpg');
const IMAGE_LATERAL_RAISE   = require('../../assets/images/lateral_raise/lateral_raise_g14.jpg');
const IMAGE_LEG_EXTENSION   = require('../../assets/images/leg_extension/leg_extension_g5.jpg');
const IMAGE_LEG_RAISES      = require('../../assets/images/leg_raises/leg_raises_g1.jpg');
const IMAGE_HIP_THRUST      = require('../../assets/images/hip_thrust/hip_thrust_g2.jpg');
const IMAGE_BICEP_CURLS     = require('../../assets/images/barbell_biceps_curls/barbell_biceps_curl_g4.jpg');
const IMAGE_HAMMER_CURLS    = require('../../assets/images/hammer_curls/hammer_curl_g17.jpg');
const IMAGE_TRICEP_PUSHDOWN = require('../../assets/images/tricep_pushdown/tricep_pushdown_g8.jpg');
const IMAGE_TRICEP_DIPS     = require('../../assets/images/tricep_dips/tricep_dips_g3.jpg');
const IMAGE_CHEST_FLY       = require('../../assets/images/chest_fly_machine/cfm_g2.jpg');
const IMAGE_RUSSIAN_TWIST   = require('../../assets/images/russian_twist/russian_twist_g3.jpg');
const IMAGE_T_BAR_ROW       = require('../../assets/images/t_bar_row/t_bar_row_g1.jpg');

// ── Videos — Push Up ───────────────────────────────────────────────────────
const VID_PUSHUP_M1  = require('../../assets/exercises/push_up/male/push_up_23.mp4');
const VID_PUSHUP_M2  = require('../../assets/exercises/push_up/male/push_up_24.mp4');
const VID_PUSHUP_F1  = require('../../assets/exercises/push_up/female/push_up_front_view.mp4');
const VID_PUSHUP_F2  = require('../../assets/exercises/push_up/female/push_up_side_view.mp4');

// ── Videos — Squat ─────────────────────────────────────────────────────────
const VID_SQUAT_BACK = require('../../assets/exercises/Squat/back.mp4');
const VID_SQUAT_SIDE = require('../../assets/exercises/Squat/side.mp4');

// ── Videos — Plank ─────────────────────────────────────────────────────────
const VID_PLANK      = require('../../assets/exercises/Plank/plank.mp4');

// ── Videos — Pull Up ───────────────────────────────────────────────────────
const VID_PULLUP_1    = require('../../assets/exercises/pull_up/pull_up_7.mp4');
const VID_PULLUP_2    = require('../../assets/exercises/pull_up/pull_up_8.mp4');

// ── Videos — Deadlift ──────────────────────────────────────────────────────
const VID_DEADLIFT_F  = require('../../assets/exercises/Deadlift/front.mp4');
const VID_DEADLIFT_S  = require('../../assets/exercises/Deadlift/side.mp4');

// ── Videos — Bench Press ───────────────────────────────────────────────────
const VID_BENCH_M_F   = require('../../assets/exercises/bench_press/male/bench_press_front_view.mp4');
const VID_BENCH_M_S   = require('../../assets/exercises/bench_press/male/bench_press_side_view.mp4');
const VID_BENCH_F_F   = require('../../assets/exercises/bench_press/female/bench_press_front_view.mp4');
const VID_BENCH_F_S   = require('../../assets/exercises/bench_press/female/bench_press_side_view.mp4');

// ── Videos — Incline Bench Press ───────────────────────────────────────────
const VID_INCLINE_M1  = require('../../assets/exercises/incline_bench_press/male/incline_bench_press_30.mp4');
const VID_INCLINE_M2  = require('../../assets/exercises/incline_bench_press/male/incline_bench_press_32.mp4');
const VID_INCLINE_F1  = require('../../assets/exercises/incline_bench_press/female/incline_bench_press_21.mp4');
const VID_INCLINE_F2  = require('../../assets/exercises/incline_bench_press/female/incline_bench_press_22.mp4');

// ── Videos — Decline Bench Press ───────────────────────────────────────────
const VID_DECLINE_1   = require('../../assets/exercises/decline_bench_press/dbp_8.mp4');
const VID_DECLINE_2   = require('../../assets/exercises/decline_bench_press/dbp_9.mp4');

// ── Videos — Shoulder Press ────────────────────────────────────────────────
const VID_SHOULDER    = require('../../assets/exercises/shoulder_press/shoulder_press_5.mp4');

// ── Videos — Lat Pulldown ──────────────────────────────────────────────────
const VID_LAT_BACK    = require('../../assets/exercises/lat_pulldown/lat_pulldown_back_.mp4');
const VID_LAT_SIDE    = require('../../assets/exercises/lat_pulldown/lat_pulldown_side.mp4');

// ── Videos — Lateral Raise ─────────────────────────────────────────────────
const VID_LAT_RAISE_1 = require('../../assets/exercises/lateral_raise/lateral_raise_14.mp4');
const VID_LAT_RAISE_2 = require('../../assets/exercises/lateral_raise/lateral_raise_15.mp4');

// ── Videos — Leg Extension ─────────────────────────────────────────────────
const VID_LEG_EXT_F   = require('../../assets/exercises/leg_extension/front.mp4');
const VID_LEG_EXT_S   = require('../../assets/exercises/leg_extension/side.mp4');

// ── Videos — Leg Raises ────────────────────────────────────────────────────
const VID_LEG_RAISE_F = require('../../assets/exercises/leg_raises/front.mp4');
const VID_LEG_RAISE_S = require('../../assets/exercises/leg_raises/side.mp4');

// ── Videos — Hip Thrust ────────────────────────────────────────────────────
const VID_HIP_THRUST  = require('../../assets/exercises/hip_thrust/hip_thrust_13.mp4');

// ── Videos — Barbell Bicep Curls ───────────────────────────────────────────
const VID_BICEP_M_F   = require('../../assets/exercises/barbell_biceps_curls/male/barbell_biceps_curl_front_view.mp4');
const VID_BICEP_M_S   = require('../../assets/exercises/barbell_biceps_curls/male/barbell_biceps_curl_side_view.mp4');
const VID_BICEP_F_F   = require('../../assets/exercises/barbell_biceps_curls/female/barbell_biceps_curl_front_view.mp4');
const VID_BICEP_F_S   = require('../../assets/exercises/barbell_biceps_curls/female/barbell_biceps_curl_side_view.mp4');

// ── Videos — Hammer Curls ──────────────────────────────────────────────────
const VID_HAMMER_F    = require('../../assets/exercises/hammer_curls/front.mp4');
const VID_HAMMER_S    = require('../../assets/exercises/hammer_curls/side.mp4');

// ── Videos — Tricep Pushdown ───────────────────────────────────────────────
const VID_TRICEP_PD_1 = require('../../assets/exercises/tricep_pushdown/tricep_pushdown_4.mp4');
const VID_TRICEP_PD_2 = require('../../assets/exercises/tricep_pushdown/tricep_pushdown_8.mp4');

// ── Videos — Tricep Dips ───────────────────────────────────────────────────
const VID_TRICEP_DIPS = require('../../assets/exercises/tricep_dips/tricep_dips_13.mp4');

// ── Videos — Chest Fly Machine ─────────────────────────────────────────────
const VID_CHEST_M1    = require('../../assets/exercises/chest_fly_machine/male/chest_fly_machine_19.mp4');
const VID_CHEST_M2    = require('../../assets/exercises/chest_fly_machine/male/chest_fly_machine_25.mp4');
const VID_CHEST_F_F   = require('../../assets/exercises/chest_fly_machine/female/front_view.mp4');
const VID_CHEST_F_S   = require('../../assets/exercises/chest_fly_machine/female/side_view.mp4');

// ── Videos — Russian Twist ─────────────────────────────────────────────────
const VID_RUSSIAN_W   = require('../../assets/exercises/russian_twist/weighted.mp4');
const VID_RUSSIAN_WL  = require('../../assets/exercises/russian_twist/weightless.mp4');

// ── Videos — T-Bar Row ─────────────────────────────────────────────────────
const VID_TBAR_F      = require('../../assets/exercises/t_bar_row/front.mp4');
const VID_TBAR_S      = require('../../assets/exercises/t_bar_row/side.mp4');

// ── Media Map ──────────────────────────────────────────────────────────────

const EXERCISE_MEDIA = {
  'pushups': {
    image: IMAGE_PUSH_UP, aspectRatio: 650 / 400,
    videos: {
      male:   [{ label: 'View 1', source: VID_PUSHUP_M1 }, { label: 'View 2', source: VID_PUSHUP_M2 }],
      female: [{ label: 'Front',  source: VID_PUSHUP_F1 }, { label: 'Side',   source: VID_PUSHUP_F2 }],
    },
  },
  'squats': {
    image: IMAGE_SQUAT, aspectRatio: 480 / 360,
    videos: {
      default: [{ label: 'Back', source: VID_SQUAT_BACK }, { label: 'Side', source: VID_SQUAT_SIDE }],
    },
  },
  'plank': {
    image: IMAGE_PLANK, aspectRatio: 480 / 360,
    videos: {
      default: [{ label: 'View', source: VID_PLANK }],
    },
  },
  'pullups': {
    image: IMAGE_PULL_UP, aspectRatio: 1920 / 1080,
    videos: {
      default: [{ label: 'View 1', source: VID_PULLUP_1 }, { label: 'View 2', source: VID_PULLUP_2 }],
    },
  },
  'deadlift': {
    image: IMAGE_DEADLIFT, aspectRatio: 600 / 428,
    videos: {
      default: [{ label: 'Front', source: VID_DEADLIFT_F }, { label: 'Side', source: VID_DEADLIFT_S }],
    },
  },
  'bench_press': {
    image: IMAGE_BENCH_PRESS, aspectRatio: 299 / 260,
    videos: {
      male:   [{ label: 'Front', source: VID_BENCH_M_F }, { label: 'Side', source: VID_BENCH_M_S }],
      female: [{ label: 'Front', source: VID_BENCH_F_F }, { label: 'Side', source: VID_BENCH_F_S }],
    },
  },
  'incline_bench_press': {
    image: IMAGE_INCLINE_BENCH, aspectRatio: 475 / 252,
    videos: {
      male:   [{ label: 'View 1', source: VID_INCLINE_M1 }, { label: 'View 2', source: VID_INCLINE_M2 }],
      female: [{ label: 'View 1', source: VID_INCLINE_F1 }, { label: 'View 2', source: VID_INCLINE_F2 }],
    },
  },
  'decline_bench_press': {
    image: IMAGE_DECLINE_BENCH, aspectRatio: 1024 / 566,
    videos: {
      default: [{ label: 'View 1', source: VID_DECLINE_1 }, { label: 'View 2', source: VID_DECLINE_2 }],
    },
  },
  'shoulder_press': {
    image: IMAGE_SHOULDER_PRESS, aspectRatio: 750 / 478,
    videos: {
      default: [{ label: 'View', source: VID_SHOULDER }],
    },
  },
  'lat_pulldown': {
    image: IMAGE_LAT_PULLDOWN, aspectRatio: 1000 / 665,
    videos: {
      default: [{ label: 'Back', source: VID_LAT_BACK }, { label: 'Side', source: VID_LAT_SIDE }],
    },
  },
  'lateral_raise': {
    image: IMAGE_LATERAL_RAISE, aspectRatio: 300 / 168,
    videos: {
      default: [{ label: 'View 1', source: VID_LAT_RAISE_1 }, { label: 'View 2', source: VID_LAT_RAISE_2 }],
    },
  },
  'leg_extension': {
    image: IMAGE_LEG_EXTENSION, aspectRatio: 1,
    videos: {
      default: [{ label: 'Front', source: VID_LEG_EXT_F }, { label: 'Side', source: VID_LEG_EXT_S }],
    },
  },
  'leg_raises': {
    image: IMAGE_LEG_RAISES, aspectRatio: 960 / 550,
    videos: {
      default: [{ label: 'Front', source: VID_LEG_RAISE_F }, { label: 'Side', source: VID_LEG_RAISE_S }],
    },
  },
  'hip_thrust': {
    image: IMAGE_HIP_THRUST, aspectRatio: 1,
    videos: {
      default: [{ label: 'View', source: VID_HIP_THRUST }],
    },
  },
  'barbell_bicep_curls': {
    image: IMAGE_BICEP_CURLS, aspectRatio: 423 / 497,
    videos: {
      male:   [{ label: 'Front', source: VID_BICEP_M_F }, { label: 'Side', source: VID_BICEP_M_S }],
      female: [{ label: 'Front', source: VID_BICEP_F_F }, { label: 'Side', source: VID_BICEP_F_S }],
    },
  },
  'hammer_curls': {
    image: IMAGE_HAMMER_CURLS, aspectRatio: 400 / 391,
    videos: {
      default: [{ label: 'Front', source: VID_HAMMER_F }, { label: 'Side', source: VID_HAMMER_S }],
    },
  },
  'tricep_pushdown': {
    image: IMAGE_TRICEP_PUSHDOWN, aspectRatio: 474 / 337,
    videos: {
      default: [{ label: 'View 1', source: VID_TRICEP_PD_1 }, { label: 'View 2', source: VID_TRICEP_PD_2 }],
    },
  },
  'tricep_dips': {
    image: IMAGE_TRICEP_DIPS, aspectRatio: 268 / 188,
    videos: {
      default: [{ label: 'View', source: VID_TRICEP_DIPS }],
    },
  },
  'chest_fly': {
    image: IMAGE_CHEST_FLY, aspectRatio: 400 / 279,
    videos: {
      male:   [{ label: 'View 1', source: VID_CHEST_M1 }, { label: 'View 2', source: VID_CHEST_M2 }],
      female: [{ label: 'Front',  source: VID_CHEST_F_F }, { label: 'Side',  source: VID_CHEST_F_S }],
    },
  },
  'russian_twist': {
    image: IMAGE_RUSSIAN_TWIST, aspectRatio: 1024 / 368,
    videos: {
      default: [{ label: 'Weighted', source: VID_RUSSIAN_W }, { label: 'Weightless', source: VID_RUSSIAN_WL }],
    },
  },
  't_bar_row': {
    image: IMAGE_T_BAR_ROW, aspectRatio: 1,
    videos: {
      default: [{ label: 'Front', source: VID_TBAR_F }, { label: 'Side', source: VID_TBAR_S }],
    },
  },
};

// ── Name Normalisation Map ─────────────────────────────────────────────────
// Maps ALL known exercise name variants → the EXERCISE_MEDIA keys above.

const NAME_MAP = {
  // push-ups
  'pushups': 'pushups', 'push-ups': 'pushups', 'push_ups': 'pushups', 'push up': 'pushups', 'push ups': 'pushups',
  // squats
  'squats': 'squats', 'squat': 'squats',
  // plank
  'plank': 'plank',
  // pull-ups
  'pullups': 'pullups', 'pull-ups': 'pullups', 'pull_ups': 'pullups', 'pull up': 'pullups', 'pull ups': 'pullups',
  // deadlift
  'deadlift': 'deadlift',
  // bench press
  'bench_press': 'bench_press', 'bench press': 'bench_press',
  // incline bench press
  'incline_bench_press': 'incline_bench_press', 'incline bench press': 'incline_bench_press',
  // decline bench press
  'decline_bench_press': 'decline_bench_press', 'decline bench press': 'decline_bench_press',
  // shoulder press
  'shoulder_press': 'shoulder_press', 'shoulder press': 'shoulder_press', 'ohp': 'shoulder_press',
  // lat pulldown
  'lat_pulldown': 'lat_pulldown', 'lat pulldown': 'lat_pulldown', 'lat-pulldown': 'lat_pulldown',
  // lateral raise
  'lateral_raise': 'lateral_raise', 'lateral raise': 'lateral_raise',
  // leg extension
  'leg_extension': 'leg_extension', 'leg extension': 'leg_extension',
  // leg raises
  'leg_raises': 'leg_raises', 'leg raises': 'leg_raises', 'leg-raises': 'leg_raises',
  // hip thrust
  'hip_thrust': 'hip_thrust', 'hip thrust': 'hip_thrust',
  // barbell bicep curls
  'barbell_bicep_curls': 'barbell_bicep_curls', 'bicep curls': 'barbell_bicep_curls',
  'biceps curls': 'barbell_bicep_curls', 'barbell biceps curls': 'barbell_bicep_curls',
  // hammer curls
  'hammer_curls': 'hammer_curls', 'hammer curls': 'hammer_curls',
  // tricep pushdown
  'tricep_pushdown': 'tricep_pushdown', 'tricep pushdown': 'tricep_pushdown',
  'tricep push down': 'tricep_pushdown', 'tricep_push_down': 'tricep_pushdown',
  // tricep dips
  'tricep_dips': 'tricep_dips', 'tricep dips': 'tricep_dips',
  // chest fly
  'chest_fly': 'chest_fly', 'chest fly': 'chest_fly', 'chest fly machine': 'chest_fly', 'chest_fly_machine': 'chest_fly',
  // russian twist
  'russian_twist': 'russian_twist', 'russian twist': 'russian_twist',
  // t-bar row
  't_bar_row': 't_bar_row', 't bar row': 't_bar_row', 't-bar row': 't_bar_row',
};

// ── Public API ─────────────────────────────────────────────────────────────

/**
 * Resolve exercise media for a given name and optional user gender.
 *
 * @param {string} exerciseName - raw exercise name from WorkoutService
 * @param {'male'|'female'|null} gender - to select gender-appropriate video
 * @returns {{ image, aspectRatio, videos: [{label, source}] } | null}
 */
export function getExerciseMedia(exerciseName, gender = null) {
  if (!exerciseName) return null;

  // Normalise: lowercase, replace hyphens/underscores with space, trim
  const normalized = exerciseName.toLowerCase().replace(/[_-]/g, ' ').trim();
  const lookupKey = NAME_MAP[normalized] ?? NAME_MAP[exerciseName.toLowerCase()];
  if (!lookupKey) return null;

  const entry = EXERCISE_MEDIA[lookupKey];
  if (!entry) return null;

  // Prefer gender-specific videos, fall back to 'default'
  let videos = entry.videos?.default ?? [];
  if (gender && entry.videos?.[gender]) {
    videos = entry.videos[gender];
  }

  return {
    image: entry.image,
    aspectRatio: entry.aspectRatio ?? 16 / 9,
    videos,
  };
}
