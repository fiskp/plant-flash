import { describe, expect, it } from 'vitest';
import {
  buildCareTasks,
  dueStatus,
  emptyPlantForm,
  formToRecords,
  groupTasks,
  nextDueDate,
  nextStage,
  plantToForm,
  todayISO,
  validatePlantForm,
} from './care.js';

const now = new Date(2026, 11, 11, 15, 30); // 11 Dec 2026, 3:30 pm local
const day = (d, h = 9) => new Date(2026, 11, d, h).toISOString();

describe('growth stages', () => {
  it('advances through the life cycle and stops at the end', () => {
    expect(nextStage('seed')).toBe('seedling');
    expect(nextStage('fruiting')).toBe('harvested');
    expect(nextStage('harvested')).toBeNull();
    expect(nextStage('dormant')).toBeNull();
  });
});

describe('due dates', () => {
  const schedule = { interval_days: 3, created_at: day(1) };

  it('is due interval days after the last care, by calendar day', () => {
    expect(nextDueDate(schedule, day(9, 23))).toEqual(new Date(2026, 11, 12));
  });

  it('is due from the day the schedule was created when never done', () => {
    expect(nextDueDate(schedule, null)).toEqual(new Date(2026, 11, 1));
  });

  it('labels overdue, today and upcoming', () => {
    expect(dueStatus(new Date(2026, 11, 9), now)).toMatchObject({ status: 'overdue', label: '2 days overdue' });
    expect(dueStatus(new Date(2026, 11, 10), now).label).toBe('1 day overdue');
    expect(dueStatus(new Date(2026, 11, 11), now)).toMatchObject({ status: 'today', label: 'Due today' });
    expect(dueStatus(new Date(2026, 11, 12), now).label).toBe('Due tomorrow');
    expect(dueStatus(new Date(2026, 11, 16), now)).toMatchObject({ status: 'upcoming', days: 5 });
  });
});

describe('care tasks', () => {
  const plants = [
    { id: 'p1', name: 'Basil' },
    { id: 'p2', name: 'Aloe' },
  ];
  const schedules = [
    { id: 's1', plant_id: 'p1', care_type: 'water', interval_days: 2, active: true, created_at: day(1) },
    { id: 's2', plant_id: 'p2', care_type: 'water', interval_days: 7, active: true, created_at: day(1) },
    { id: 's3', plant_id: 'p1', care_type: 'prune', interval_days: 14, active: false, created_at: day(1) },
    { id: 's4', plant_id: 'gone', care_type: 'water', interval_days: 1, active: true, created_at: day(1) },
  ];
  const events = [
    { plant_id: 'p1', care_type: 'water', done_at: day(5) },
    { plant_id: 'p1', care_type: 'water', done_at: day(9) }, // latest wins regardless of order
    { plant_id: 'p1', care_type: 'water', done_at: day(3) },
    { plant_id: 'p2', care_type: 'water', done_at: day(10) },
  ];

  it('builds one task per active schedule, most urgent first', () => {
    const tasks = buildCareTasks(plants, schedules, events, now);
    expect(tasks.map((t) => t.id)).toEqual(['s1', 's2']);
    expect(tasks[0]).toMatchObject({ status: 'today', lastDoneAt: day(9) });
    expect(tasks[1]).toMatchObject({ status: 'upcoming', days: 6 });
  });

  it('counts care logged without a schedule id', () => {
    const [task] = buildCareTasks(plants, schedules.slice(0, 1), [{ plant_id: 'p1', care_type: 'water', done_at: day(11) }], now);
    expect(task.days).toBe(2);
  });

  it('groups tasks by status', () => {
    const groups = groupTasks(buildCareTasks(plants, schedules, [], now));
    expect(groups.overdue).toHaveLength(2);
    expect(groups.today).toHaveLength(0);
  });
});

describe('plant form', () => {
  it('starts with a watering schedule', () => {
    const form = emptyPlantForm();
    expect(form.schedules.water.enabled).toBe(true);
    expect(form.schedules.fertilize.enabled).toBe(false);
  });

  it('validates required fields, dates and intervals', () => {
    const form = { ...emptyPlantForm(), name: ' ', plantedOn: '2026-12-12' };
    form.schedules.water.intervalDays = 0;
    expect(Object.keys(validatePlantForm(form, now)).sort()).toEqual(['name', 'plantedOn', 'schedule-water']);
    expect(validatePlantForm({ ...emptyPlantForm(), name: 'Mint', plantedOn: todayISO(now) }, now)).toEqual({});
  });

  it('keeps switched-off schedules as inactive and drops untouched ones', () => {
    const existing = [{ care_type: 'water', interval_days: 2, active: true }, { care_type: 'prune', interval_days: 21, active: true }];
    const form = plantToForm({ name: 'Basil', growth_stage: 'vegetative' }, existing);
    form.schedules.prune.enabled = false;
    form.schedules.fertilize.enabled = true;
    const { plant, schedules } = formToRecords(form, existing);
    expect(plant).toMatchObject({ name: 'Basil', species: null, planted_on: null, growth_stage: 'vegetative' });
    expect(schedules).toEqual([
      { care_type: 'water', interval_days: 2, active: true },
      { care_type: 'fertilize', interval_days: 14, active: true },
      { care_type: 'prune', interval_days: 21, active: false },
    ]);
  });
});
