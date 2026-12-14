import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

import { putAvatar } from '@/api/avatar';
import { ME_KEY } from '@/api/me';
import {
  itemsBetween,
  nextItem,
  OUTFITS,
  ownedCount,
  withEquipped,
  xpUntil,
  type CatalogItem,
} from '@/domain/level';
import type { MeResponse } from '@/domain/schemas';
import { useServices } from '@/lib/services';
import { useMe } from '@/lib/useMe';

/** A subida de nível confirmada: do nível que o aluno via até o novo (pode pular mais de um). */
export type LevelUp = { from: number; to: number };

export type LevelUpView = {
  level: number;
  /** As roupas que a subida liberou; vazio depois da coleção completa. */
  gained: string[];
  /** As roupas que o Vestir agora veste: as novas ou, sem roupa nova, a última da coleção. */
  toWear: string[];
  owned: number;
  total: number;
  /** A próxima roupa e o XP que falta até o nível dela; null com a coleção completa. */
  next: (CatalogItem & { xpLeft: number }) | null;
  avatar: MeResponse['user']['avatar'];
};

const LAST_OUTFIT = OUTFITS[OUTFITS.length - 1];

/**
 * O nível novo que o servidor confirmou nesta sessão, para a tela S13. O nível com que o app
 * abre não anima: só a subida depois dele. Tudo o que a tela mostra sai do GET /me.
 */
export function useLevelUp() {
  const { http, queryClient } = useServices();
  const { data: me } = useMe();
  const level = me?.progress.level;
  const seen = useRef<number | null>(null);
  const [showing, setShowing] = useState<LevelUp | null>(null);

  useEffect(() => {
    if (level === undefined) return;
    const from = seen.current;
    if (from !== null && level > from) setShowing({ from, to: level });
    seen.current = level;
  }, [level]);

  const wear = useMutation({
    mutationFn: (avatar: MeResponse['user']['avatar']) => putAvatar(http, avatar),
    onSuccess: (user) => {
      queryClient.setQueryData<MeResponse>(ME_KEY, (old) => (old ? { ...old, user } : old));
      setShowing(null);
    },
  });

  const dismiss = () => {
    wear.reset();
    setShowing(null);
  };

  let view: LevelUpView | null = null;
  if (showing && me) {
    const { progress, user } = me;
    const gained = itemsBetween(showing.from, showing.to, OUTFITS);
    const next = nextItem(showing.to, OUTFITS);
    const fallback = LAST_OUTFIT && progress.unlockedItemIds.includes(LAST_OUTFIT.id);
    view = {
      level: showing.to,
      gained,
      toWear: gained.length > 0 ? gained : fallback && LAST_OUTFIT ? [LAST_OUTFIT.id] : [],
      owned: ownedCount(progress.unlockedItemIds, OUTFITS),
      total: OUTFITS.length,
      next: next ? { ...next, xpLeft: xpUntil(progress.xp, next.level) } : null,
      avatar: user.avatar,
    };
  }

  return {
    levelUp: view,
    dismiss,
    wear: () => {
      if (!view) return;
      wear.mutate({
        ...view.avatar,
        equippedItemIds: withEquipped(view.avatar.equippedItemIds, view.toWear),
      });
    },
    wearing: wear.isPending,
    wearFailed: wear.isError,
  };
}
