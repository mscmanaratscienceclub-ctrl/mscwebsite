import { describe, expect, it } from 'vitest';
import { memberRoster } from '@/data/members';
import { site } from '@/data/site';

describe('Member roster', () => {
  it('keeps names and slugs unique', () => {
    const names = memberRoster.map((member) => member.name);
    const slugs = memberRoster.map((member) => member.slug);
    expect(new Set(names).size).toBe(names.length);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
    }
  });

  it('keeps sort order unique and ascending', () => {
    const orders = memberRoster.map((member) => member.sortOrder);
    expect(new Set(orders).size).toBe(orders.length);
    expect(orders).toStrictEqual(orders.toSorted((left, right) => left - right));
  });

  it('points every portrait at the public bucket', () => {
    for (const member of memberRoster) {
      expect(member.imageUrl).toMatch(
        /^https:\/\/msc-public\.t3\.tigrisfiles\.io\/members\/[^/]+\.(?:webp|png)$/u,
      );
    }
  });

  it('matches leadership names to their club offices', () => {
    for (const [name, role] of site.leadership) {
      const member = memberRoster.find((candidate) => candidate.name === name);
      expect(member?.position).toBe(role);
    }
  });

  it('assigns every general member to a real division', () => {
    const divisionNames = new Set<string>(site.divisions.map((division) => division.name));
    const generalMembers = memberRoster.filter((member) => member.position === 'Member');
    for (const member of generalMembers) {
      expect(member.division).not.toBeNull();
      expect(divisionNames.has(member.division ?? '')).toBeTruthy();
    }
    expect(new Set(generalMembers.map((member) => member.division))).toStrictEqual(
      new Set(divisionNames),
    );
  });

  it('keeps every division lead in the division they run', () => {
    for (const division of site.divisions) {
      const lead = memberRoster.find((member) => member.name === division.lead.name);
      expect(lead?.division).toBe(division.name);
    }
  });
});
