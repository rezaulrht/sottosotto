import { describe, expect, it } from 'vitest';
import { press } from '@/content';
import { imageJobs } from '@/content/image-jobs';
import { flagsInFile } from '@/content/report';
import raw from '../../data/press.json';
import venue from '../../data/venue.json';

/* Press pages from the client (design 2026-11-18, D70). */

const ids = press.items.map((p) => p.id);
const byId = (id: string) => press.items.find((p) => p.id === id)!;

describe('press.json', () => {
  it("has the 16 pages in the spec's order (9 from D70, 8 added in D87 less a replaced image)", () => {
    expect(ids).toEqual([
      'telegraph-2015',
      'the-week-2015',
      'fabulous-2013',
      'bath-chronicle-2012',
      'western-daily-press-2012',
      'bath-life-review',
      'four-bath-2012',
      'inbath-awards',
      'bath-life-food-of-love',
      'beautiful-bath',
      'bath-dining-guide',
      'bath-magazine-2012',
      'crumbs-review',
      'four-bath-food-glorious-food',
      'inbath-food-and-drink',
      'dk-eyewitness-great-britain',
    ]);
  });

  it('flags every page toConfirm; awards are FOUR Bath and InBath only', () => {
    expect(press.items.every((p) => p.toConfirm)).toBe(true);
    expect(press.items.filter((p) => p.award).map((p) => p.id)).toEqual([
      'four-bath-2012',
      'inbath-awards',
      'four-bath-food-glorious-food',
      'inbath-food-and-drink',
    ]);
  });

  it('FOUR Bath is not readable; the rest are', () => {
    expect(press.items.filter((p) => !p.readable).map((p) => p.id)).toEqual(['four-bath-2012']);
  });

  it('each box sits inside its page', () => {
    for (const p of press.items) {
      const [x, y, w, h] = p.box;
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + w).toBeLessThanOrEqual(1);
      expect(y + h).toBeLessThanOrEqual(1);
    }
  });

  it('dates are printed text or null', () => {
    expect(byId('bath-chronicle-2012').date).toBe('Thursday 26 January 2012');
    expect(byId('western-daily-press-2012').date).toBe('Saturday 10 March 2012');
    expect(byId('telegraph-2015').date).toBe('Saturday 28 March 2015');
    expect(byId('four-bath-2012').date).toBe('November/December 2012');
    expect(byId('bath-life-food-of-love').date).toBe('25 January – 8 February 2013');
    expect(byId('inbath-awards').date).toBe('May/June');
    expect(byId('bath-magazine-2012').date).toBe('February 2012');
    expect(byId('fabulous-2013').date).toBe('14 July 2013');
    expect(byId('the-week-2015').date).toBe('18 April 2015');
    expect(byId('inbath-food-and-drink').date).toBe('May/June');
    for (const id of [
      'bath-life-review',
      'beautiful-bath',
      'bath-dining-guide',
      'crumbs-review',
      'four-bath-food-glorious-food',
      'dk-eyewitness-great-britain',
    ]) {
      expect(byId(id).date).toBeNull();
    }
  });

  it('the national papers lead, each named for the strip (D93)', () => {
    expect(press.items.filter((p) => p.national).map((p) => p.national)).toEqual([
      'The Daily Telegraph',
      'The Week',
      'The Sun on Sunday',
    ]);
    expect(press.items.slice(0, 3).every((p) => p.national)).toBe(true);
  });

  it('the content report flags every page', () => {
    const flags = flagsInFile('press.json', raw);
    expect(flags).toHaveLength(press.items.length);
    expect(flags.every((f) => f.reasons.includes('toConfirm'))).toBe(true);
  });

  it('image jobs include one press job per page', () => {
    const jobs = imageJobs([], venue, press.items).filter((j) => j.folder === 'press');
    expect(jobs.map((j) => j.key)).toEqual(ids.map((id) => `press-${id}`));
  });
});
