import { useNavigation, useRoute } from '@react-navigation/native';
import { useStore } from 'zustand';

import { putAvatar } from '@/api/avatar';
import { ME_KEY } from '@/api/me';
import { texts } from '@/content/pt-BR';
import { avatarText } from '@/content/pt-BR.extras';
import type { MeResponse } from '@/domain/schemas';
import { CreateAvatarScreen } from '@/features/avatar/screens/CreateAvatarScreen';
import { useMe } from '@/lib/useMe';
import { useServices } from '@/lib/services';
import { Screen, ScreenState } from '@/ui';

import { AVATAR_CATALOG } from './avatarCatalog';

/**
 * S05 ligado ao app: o personagem e as roupas liberadas vêm do GET /me; salvar é PUT /me/avatar.
 * Confirmado pelo servidor, o aluno fica marcado no aparelho e o navegador abre o mapa.
 */
export function CreateAvatarRoute() {
  const { http, queryClient, avatarSetup } = useServices();
  const navigation = useNavigation();
  // aberto pelo Editar das Configurações, salvar ou fechar volta para lá
  const editing = useRoute().name === 'EditAvatar';
  const me = useMe();
  const markDone = useStore(avatarSetup, (s) => s.markDone);

  if (!me.data) {
    return (
      <Screen>
        <ScreenState
          status={me.isError ? 'error' : 'loading'}
          loadingLabel={texts.loading}
          error={{
            title: avatarText.loadError,
            retryLabel: avatarText.retry,
            onRetry: () => void me.refetch(),
          }}
        >
          {null}
        </ScreenState>
      </Screen>
    );
  }

  const { user, progress } = me.data;
  return (
    <CreateAvatarScreen
      initial={user.avatar}
      catalog={AVATAR_CATALOG}
      unlockedItemIds={progress.unlockedItemIds}
      level={progress.level}
      xp={progress.xp}
      onSave={async (avatar) => {
        const saved = await putAvatar(http, {
          ...avatar,
          equippedItemIds: [...avatar.equippedItemIds],
        });
        queryClient.setQueryData<MeResponse>(ME_KEY, (old) =>
          old ? { ...old, user: saved } : old,
        );
      }}
      onDone={() => {
        markDone(user.id);
        if (editing) navigation.goBack();
      }}
    />
  );
}
