import type { PublicProfile, UsersPage } from '@/domain/schemas';

import { applyFollow } from './cache';

const ana = {
  id: 'a',
  displayName: 'Ana',
  avatar: { skinTone: 0, hairStyle: 0, hairColor: 0, equippedItemIds: [] },
  level: 1,
  following: false,
};
const profile: PublicProfile = {
  ...ana,
  weekPoints: 0,
  streakCurrent: 0,
  achievements: [],
  followers: 2,
  followingCount: 0,
};

describe('applyFollow', () => {
  it('no perfil, muda o botão e o contador; repetir não soma de novo', () => {
    const once = applyFollow(profile, 'a', true);
    expect(once).toMatchObject({ following: true, followers: 3 });
    expect(applyFollow(once, 'a', true)).toBe(once);
    expect(applyFollow(once, 'a', false)).toMatchObject({ following: false, followers: 2 });
  });

  it('na lista, muda só a linha do aluno; perfil de outro aluno não muda', () => {
    const page: UsersPage = {
      page: 1,
      perPage: 50,
      total: 2,
      items: [ana, { ...ana, id: 'b' }],
    };
    expect(applyFollow(page, 'b', true)).toMatchObject({
      items: [{ following: false }, { following: true }],
    });
    expect(applyFollow(profile, 'b', true)).toBe(profile);
    expect(applyFollow(undefined, 'a', true)).toBeUndefined();
  });
});
