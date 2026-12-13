import { texts } from '@/content/pt-BR';
import type { HintQuota } from '@/domain/schemas';
import { Text } from '@/ui';

/** "x de 3 dicas hoje". O Premium (limit null) não tem contador. */
export function HintCounter({ quota }: { quota: HintQuota }) {
  if (quota.limit === null) return null;
  return (
    <Text variant="caption" color="textSecondary">
      {texts.hint.counter(quota.used, quota.limit)}
    </Text>
  );
}
