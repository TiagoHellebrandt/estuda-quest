import { useQuery } from '@tanstack/react-query';

import { followListQuery } from '@/api/social';
import { useServices } from '@/lib/services';

/** Quantos seguem o aluno e quantos ele segue: o `total` das listas do servidor (S20). */
export function useFollowCounts() {
  const { http } = useServices();
  const followers = useQuery(followListQuery(http, null, 'followers'));
  const following = useQuery(followListQuery(http, null, 'following'));
  return {
    followers: followers.data?.total,
    following: following.data?.total,
  };
}
