import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { z } from 'zod';

import { ApiError } from '@/api/httpClient';
import { ME_KEY } from '@/api/me';
import { DEFAULT_MISSIONS } from '@/content/pt-BR';
import { levelProgress } from '@/domain/level';
import { missionProgress, pickMissions } from '@/domain/missions';
import { ClaimResponse, type MeResponse, type Mission } from '@/domain/schemas';
import { toSpDay } from '@/domain/time';
import { useServices } from '@/lib/services';
import { useMe } from '@/lib/useMe';

export const MISSIONS_KEY = ['missions'] as const;
export const missionsKey = (day: string) => [...MISSIONS_KEY, 'today', day] as const;

export type MissionView = {
  mission: Mission;
  value: number;
  done: boolean;
  claimed: boolean;
  /** Só as missões do servidor têm resgate: as padrão ficam fora do POST /missions/claim. */
  claimable: boolean;
};

/** O que o servidor deu no último resgate, para o aviso na tela. */
export type ClaimReward = { xp: number; level: number; newItemId: string | null };

export type ClaimFailure = 'notDone' | 'other';

/**
 * Missões do dia (S12, R11). A lista vem da "IA" e passa por pickMissions: fora do schema, meta
 * impossível ou outro dia viram as padrão sem erro na tela, só com aviso no reporter. O progresso
 * sai das estatísticas do dia em GET /me, e o resgate é conferido de novo pelo servidor.
 */
export function useMissions() {
  const { http, reporter } = useServices();
  const queryClient = useQueryClient();
  const me = useMe();
  // O dia vem do horário do servidor; o relógio do aparelho não conta.
  const day = me.data ? toSpDay(me.data.serverTime) : null;

  const missions = useQuery({
    queryKey: missionsKey(day ?? ''),
    enabled: day !== null,
    queryFn: async () => {
      const raw = await http.request({
        method: 'GET',
        path: '/missions/today',
        schema: z.unknown(), // o schema é aplicado no pickMissions, que cai nas padrão
      });
      const picked = pickMissions(raw, day ?? '', DEFAULT_MISSIONS);
      if (picked.source === 'default') {
        reporter.report(new Error('Missões do dia fora do contrato; usando as padrão'), {
          path: '/missions/today',
        });
      }
      return picked;
    },
  });

  const [claims, setClaims] = useState<readonly string[]>([]);
  const [reward, setReward] = useState<ClaimReward | null>(null);
  const [failure, setFailure] = useState<ClaimFailure | null>(null);

  const claim = useMutation({
    mutationFn: (missionId: string) =>
      http.request({
        method: 'POST',
        path: '/missions/claim',
        body: { day, missionId },
        schema: ClaimResponse,
      }),
    onMutate: () => setFailure(null),
    onSuccess: (result, missionId) => {
      setClaims((current) => [...current, missionId]);
      if (!result.alreadyClaimed) {
        const { xpGained: xp, level, newItemId } = result;
        setReward({ xp, level, newItemId });
      }
      queryClient.setQueryData<MeResponse>(
        ME_KEY,
        (old) =>
          old ? { ...old, progress: { ...old.progress, xp: result.xp, level: result.level } } : old,
        // o serverTime continua sendo o da última busca: o prazo das missões conta a partir dela
        { updatedAt: queryClient.getQueryState(ME_KEY)?.dataUpdatedAt },
      );
      void queryClient.invalidateQueries({ queryKey: ME_KEY });
    },
    onError: (error) => {
      setFailure(
        error instanceof ApiError && error.code === 'MISSION_NOT_DONE' ? 'notDone' : 'other',
      );
    },
  });

  const today = me.data?.progress.today;
  const items: MissionView[] | undefined =
    missions.data && today
      ? missions.data.missions.map((mission) => {
          const progress = missionProgress(mission, today);
          return {
            mission,
            ...progress,
            claimed: claims.includes(mission.id),
            claimable: missions.data.source === 'server',
          };
        })
      : undefined;

  return {
    items,
    source: missions.data?.source,
    level: me.data ? levelProgress(me.data.progress.xp) : null,
    serverTime: me.data?.serverTime ?? null,
    serverTimeReceivedAt: me.dataUpdatedAt,
    reward,
    dismissReward: useCallback(() => setReward(null), []),
    isError: me.isError || missions.isError,
    retry: () => {
      void me.refetch();
      void missions.refetch();
    },
    claim: (missionId: string) => claim.mutate(missionId),
    claimingId: claim.isPending ? (claim.variables ?? null) : null,
    failure,
  };
}
