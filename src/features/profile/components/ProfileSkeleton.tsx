import { ACHIEVEMENT_RULES } from '@/domain/achievements';
import { useTheme } from '@/theme';
import { Skeleton } from '@/ui';

/** Carregando o perfil (R13): o título e os selos das conquistas, no lugar de spinner. */
export function ProfileSkeleton() {
  const t = useTheme();
  return (
    <>
      <Skeleton testID="profile-skeleton" width="50%" height={t.typography.subtitle.lineHeight} />
      {ACHIEVEMENT_RULES.map(({ code }) => (
        <Skeleton key={code} testID="profile-skeleton" width="100%" height={t.touchTarget} />
      ))}
    </>
  );
}
