import { describe, expect, it } from 'vitest';
import { NAV_ITEMS, PLANNED_FEATURES, tipForSkill } from './navigation.js';

describe('navigation', () => {
  it('has unique, absolute nav paths and labels', () => {
    const paths = NAV_ITEMS.map((i) => i.to);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.every((p) => p.startsWith('/'))).toBe(true);
    expect(NAV_ITEMS.every((i) => i.label && i.icon)).toBe(true);
  });

  it('describes every planned feature fully', () => {
    for (const feature of Object.values(PLANNED_FEATURES)) {
      expect(feature.title).toBeTruthy();
      expect(feature.summary).toBeTruthy();
      expect(feature.phase).toBeTruthy();
    }
  });

  it('matches tips to skill level and falls back to beginner', () => {
    expect(tipForSkill('advanced')).not.toBe(tipForSkill('beginner'));
    expect(tipForSkill(undefined)).toBe(tipForSkill('beginner'));
  });
});
