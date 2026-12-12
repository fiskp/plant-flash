// Pure plant and care-schedule logic for UC8 plant growth cycle tracking.
// Dates are compared by local calendar day, so "due today" matches the user's own day.

export const CARE_TYPES = [
  { value: 'water', label: 'Water', icon: '💧', defaultInterval: 3 },
  { value: 'fertilize', label: 'Fertilize', icon: '🌾', defaultInterval: 14 },
  { value: 'prune', label: 'Prune', icon: '✂️', defaultInterval: 21 },
  { value: 'inspect', label: 'Check for pests', icon: '🔍', defaultInterval: 7 },
  { value: 'harvest', label: 'Harvest', icon: '🧺', defaultInterval: 7 },
  { value: 'repot', label: 'Repot', icon: '🪴', defaultInterval: 365 },
];

export const GROWTH_STAGES = [
  { value: 'seed', label: 'Seed', icon: '🫘' },
  { value: 'seedling', label: 'Seedling', icon: '🌱' },
  { value: 'vegetative', label: 'Growing', icon: '🌿' },
  { value: 'flowering', label: 'Flowering', icon: '🌼' },
  { value: 'fruiting', label: 'Fruiting', icon: '🍅' },
  { value: 'harvested', label: 'Harvested', icon: '🧺' },
  { value: 'dormant', label: 'Dormant', icon: '💤' },
];

// The usual life cycle; dormant is a pause the user picks, so it has no automatic next stage.
const CYCLE = ['seed', 'seedling', 'vegetative', 'flowering', 'fruiting', 'harvested'];
const DAY_MS = 24 * 60 * 60 * 1000;

export const careType = (value) => CARE_TYPES.find((c) => c.value === value) ?? { value, label: value, icon: '•' };
export const growthStage = (value) => GROWTH_STAGES.find((s) => s.value === value) ?? GROWTH_STAGES[0];

/** The stage after this one in the life cycle, or null at the end or when dormant. */
export function nextStage(stage) {
  const i = CYCLE.indexOf(stage);
  return i >= 0 && i < CYCLE.length - 1 ? CYCLE[i + 1] : null;
}

export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Whole calendar days from a to b (negative when b is before a). */
export function daysBetween(a, b) {
  return Math.round((startOfDay(b) - startOfDay(a)) / DAY_MS);
}

export function addDays(date, days) {
  const d = startOfDay(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Today's date as YYYY-MM-DD in local time, for <input type="date"> limits. */
export function todayISO(now = new Date()) {
  const d = startOfDay(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * When a schedule is next due: interval days after the last time that care was done, or the day
 * the schedule was created if it has never been done.
 */
export function nextDueDate(schedule, lastDoneAt) {
  return lastDoneAt ? addDays(lastDoneAt, schedule.interval_days) : startOfDay(schedule.created_at);
}

export function dueStatus(dueDate, now = new Date()) {
  const days = daysBetween(now, dueDate);
  if (days < 0) {
    const n = -days;
    return { status: 'overdue', days, label: `${n} day${n === 1 ? '' : 's'} overdue` };
  }
  if (days === 0) return { status: 'today', days, label: 'Due today' };
  if (days === 1) return { status: 'upcoming', days, label: 'Due tomorrow' };
  return { status: 'upcoming', days, label: `In ${days} days` };
}

const eventKey = (plantId, type) => `${plantId}:${type}`;

/** Latest done_at for each plant + care type, from events in any order. */
export function latestCareByPlantAndType(events) {
  const latest = new Map();
  for (const e of events) {
    const key = eventKey(e.plant_id, e.care_type);
    const prev = latest.get(key);
    if (!prev || new Date(e.done_at) > new Date(prev)) latest.set(key, e.done_at);
  }
  return latest;
}

/** One task per active schedule, most urgent first. */
export function buildCareTasks(plants, schedules, events, now = new Date()) {
  const plantsById = new Map(plants.map((p) => [p.id, p]));
  const latest = latestCareByPlantAndType(events);
  return schedules
    .filter((s) => s.active && plantsById.has(s.plant_id))
    .map((schedule) => {
      const plant = plantsById.get(schedule.plant_id);
      const lastDoneAt = latest.get(eventKey(schedule.plant_id, schedule.care_type)) ?? null;
      const dueDate = nextDueDate(schedule, lastDoneAt);
      return { id: schedule.id, schedule, plant, care: careType(schedule.care_type), lastDoneAt, dueDate, ...dueStatus(dueDate, now) };
    })
    .sort((a, b) => a.dueDate - b.dueDate || a.plant.name.localeCompare(b.plant.name));
}

export function groupTasks(tasks) {
  return {
    overdue: tasks.filter((t) => t.status === 'overdue'),
    today: tasks.filter((t) => t.status === 'today'),
    upcoming: tasks.filter((t) => t.status === 'upcoming'),
  };
}

// ---- Add / edit plant form ----

export function emptyPlantForm() {
  return {
    name: '',
    species: '',
    gardenLocation: '',
    plantedOn: '',
    growthStage: 'seedling',
    notes: '',
    schedules: Object.fromEntries(
      CARE_TYPES.map((c) => [c.value, { enabled: c.value === 'water', intervalDays: c.defaultInterval }]),
    ),
  };
}

export function plantToForm(plant, schedules = []) {
  const form = emptyPlantForm();
  for (const c of CARE_TYPES) form.schedules[c.value].enabled = false;
  for (const s of schedules) {
    form.schedules[s.care_type] = { enabled: s.active, intervalDays: s.interval_days };
  }
  return {
    ...form,
    name: plant.name ?? '',
    species: plant.species ?? '',
    gardenLocation: plant.garden_location ?? '',
    plantedOn: plant.planted_on ?? '',
    growthStage: plant.growth_stage ?? 'seed',
    notes: plant.notes ?? '',
  };
}

export function validatePlantForm(form, now = new Date()) {
  const errors = {};
  const name = form.name.trim();
  if (!name) errors.name = 'Give your plant a name.';
  else if (name.length > 80) errors.name = 'Keep the name under 80 characters.';
  if (form.species.trim().length > 120) errors.species = 'Keep the species under 120 characters.';
  if (form.gardenLocation.trim().length > 120) errors.gardenLocation = 'Keep the location under 120 characters.';
  if (form.notes.trim().length > 1000) errors.notes = 'Keep notes under 1000 characters.';
  if (form.plantedOn) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.plantedOn) || Number.isNaN(Date.parse(form.plantedOn)))
      errors.plantedOn = 'Enter a valid date.';
    else if (form.plantedOn > todayISO(now)) errors.plantedOn = 'The planted date can’t be in the future.';
  }
  if (!GROWTH_STAGES.some((s) => s.value === form.growthStage)) errors.growthStage = 'Choose a growth stage.';
  for (const [type, s] of Object.entries(form.schedules)) {
    const n = Number(s.intervalDays);
    if (s.enabled && (!Number.isInteger(n) || n < 1 || n > 365)) errors[`schedule-${type}`] = 'Enter 1 to 365 days.';
  }
  return errors;
}

/** Rows to save. Schedules that exist but were switched off are kept with active = false. */
export function formToRecords(form, existingSchedules = []) {
  const existing = new Set(existingSchedules.map((s) => s.care_type));
  const blank = (v) => v.trim() || null;
  return {
    plant: {
      name: form.name.trim(),
      species: blank(form.species),
      garden_location: blank(form.gardenLocation),
      planted_on: form.plantedOn || null,
      growth_stage: form.growthStage,
      notes: blank(form.notes),
    },
    schedules: Object.entries(form.schedules)
      .filter(([type, s]) => s.enabled || existing.has(type))
      .map(([type, s]) => ({ care_type: type, interval_days: Number(s.intervalDays) || 1, active: s.enabled })),
  };
}
