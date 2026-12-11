// Supabase reads and writes for plants, care schedules and care events (UC8).
// Row-level security limits every query to the signed-in user's rows.
import { supabase } from '../lib/supabase.js';
import { formToRecords } from './care.js';

function check({ data, error }) {
  if (error) throw error;
  return data;
}

/** Everything the plant list, care schedule and home dashboard need, in three queries. */
export async function fetchGarden() {
  const [plants, schedules, events] = await Promise.all([
    supabase.from('plants').select('*').order('name'),
    supabase.from('care_schedules').select('*'),
    supabase.from('care_events').select('plant_id, care_type, done_at').order('done_at', { ascending: false }).limit(1000),
  ]);
  return { plants: check(plants), schedules: check(schedules), events: check(events) };
}

/** One plant with its schedules and recent care history, or null if it doesn't exist. */
export async function fetchPlant(id) {
  const [plant, schedules, events] = await Promise.all([
    supabase.from('plants').select('*').eq('id', id).maybeSingle(),
    supabase.from('care_schedules').select('*').eq('plant_id', id).order('care_type'),
    supabase.from('care_events').select('*').eq('plant_id', id).order('done_at', { ascending: false }).limit(50),
  ]);
  const row = check(plant);
  return row ? { plant: row, schedules: check(schedules), events: check(events) } : null;
}

/** Creates (id = null) or updates a plant and its schedules. Returns the plant id. */
export async function savePlant(id, form, existingSchedules = []) {
  const { plant, schedules } = formToRecords(form, existingSchedules);
  const saved = id
    ? check(await supabase.from('plants').update(plant).eq('id', id).select('id').single())
    : check(await supabase.from('plants').insert(plant).select('id').single());
  if (schedules.length) {
    check(
      await supabase
        .from('care_schedules')
        .upsert(schedules.map((s) => ({ ...s, plant_id: saved.id })), { onConflict: 'plant_id,care_type' }),
    );
  }
  return saved.id;
}

export async function deletePlant(id) {
  check(await supabase.from('plants').delete().eq('id', id));
}

export async function updateGrowthStage(id, growthStage) {
  check(await supabase.from('plants').update({ growth_stage: growthStage }).eq('id', id));
}

export async function logCare({ plantId, scheduleId = null, careType, notes = null }) {
  check(
    await supabase
      .from('care_events')
      .insert({ plant_id: plantId, schedule_id: scheduleId, care_type: careType, notes: notes?.trim() || null }),
  );
}

/** Adds the three sample plants from the 0002 migration to the user's garden. */
export async function addSampleGarden() {
  check(await supabase.rpc('seed_demo_garden'));
}
