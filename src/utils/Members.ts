type MemberOrder = {
  name: string;
  sortOrder: number;
  servedYear: number | null;
};

type LeadershipMember = {
  position: string;
  servedYear: number | null;
};

/**
 * Orders members by newest served year, then their configured roster order.
 * @param members - Members to sort.
 * @returns A sorted copy, with members without a served year last.
 */
export const sortMembersByServedYear = <T extends MemberOrder>(members: T[]) =>
  members.toSorted(
    (left, right) =>
      (right.servedYear ?? Number.NEGATIVE_INFINITY) -
        (left.servedYear ?? Number.NEGATIVE_INFINITY) ||
      left.sortOrder - right.sortOrder ||
      left.name.localeCompare(right.name),
  );

/**
 * Selects office holders from the newest served year.
 * @param members - Members to filter.
 * @returns Current leaders, or an empty list when no years are set.
 */
export const currentLeadership = <T extends LeadershipMember>(members: T[]) => {
  const latestYear = Math.max(
    ...members.map((member) => member.servedYear ?? Number.NEGATIVE_INFINITY),
  );
  return members.filter(
    (member) => member.servedYear === latestYear && member.position !== 'Member',
  );
};
