import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { RootStackParams } from '@/lib/navigation';
import { useOnline } from '@/lib/useOnline';
import { makeStyles } from '@/theme';
import { Button, Screen, ScreenState } from '@/ui';

import { ProfileAchievements } from '../components/ProfileAchievements';
import { ProfileHeader } from '../components/ProfileHeader';
import { ProfileSkeleton } from '../components/ProfileSkeleton';
import { StreakLostScene } from '../components/StreakLostScene';
import { StreakSummary } from '../components/StreakSummary';
import { Wardrobe } from '../components/Wardrobe';
import { useFollowCounts } from '../hooks/useFollowCounts';
import { useProfile } from '../hooks/useProfile';

type Props = NativeStackScreenProps<RootStackParams, 'Profile'>;

/**
 * S15 Perfil, como em PerfilNovo.dc.html e Perfil.dc.html: o topo azul com o personagem, o streak
 * com a semana (e o streak perdido, S16, em tela cheia como StreakPerdido.dc.html), o primeiro baú do aluno novo, as conquistas (R04) e o guarda-roupa
 * (R15). Tudo do GET /me; os seguidores, das listas do servidor.
 */
export function ProfileScreen({ navigation }: Props) {
  const styles = useStyles();
  const profile = useProfile();
  const follows = useFollowCounts();
  const online = useOnline();
  const data = profile.data;
  // S16: a cena abre uma vez quando o perfil mostra o streak perdido; fechada, fica o cartão
  const [lostClosed, setLostClosed] = useState(false);
  const status = data ? 'ready' : profile.isError ? 'error' : 'loading';

  return (
    <Screen scroll density="game" topInsetColor="header" contentStyle={styles.content}>
      <ProfileHeader
        student={data}
        followers={follows.followers}
        following={follows.following}
        onSettings={() => navigation.navigate('Settings')}
        onFollowers={() => navigation.navigate('Follows', { userId: null, tab: 'followers' })}
        onFollowing={() => navigation.navigate('Follows', { userId: null, tab: 'following' })}
      />
      <View style={styles.body}>
        <ScreenState
          status={status}
          loadingLabel={texts.loading}
          skeleton={<ProfileSkeleton />}
          error={{
            title: texts.profile.loadError,
            retryLabel: texts.profile.retry,
            onRetry: () => void profile.refetch(),
          }}
        >
          {data ? (
            <>
              <StreakSummary
                current={data.streak.current}
                view={data.streak.view}
                week={data.streak.week}
                multiplier={data.streak.multiplier}
                online={online}
                onRestart={() => navigation.navigate('Block', { afterBlockId: null })}
              />
              {data.questionsAnswered === 0 ? (
                <Button
                  variant="primaryGame"
                  tall
                  label={texts.profile.firstChest}
                  accessibilityLabel={texts.profile.firstChest}
                  onPress={() => navigation.navigate('Map')}
                />
              ) : null}
              <ProfileAchievements
                unlocked={data.achievements}
                stats={{
                  // o contrato do /me não manda blocos perfeitos; a liberada vem pela data dela
                  perfectBlocks: 0,
                  streakCurrent: data.streak.current,
                  questionsAnswered: data.questionsAnswered,
                }}
                today={data.today}
              />
              <Wardrobe outfits={data.outfits} />
              <StreakLostScene
                visible={data.streak.view === 'lost' && !lostClosed}
                avatar={data.avatar}
                fireBadgeDays={data.streak.fireBadgeDays}
                onClose={() => setLostClosed(true)}
                onStart={() => {
                  setLostClosed(true);
                  navigation.navigate('Map');
                }}
              />
            </>
          ) : null}
        </ScreenState>
      </View>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  // o topo azul vai de borda a borda; os cartões ficam a 12 das bordas, 12 entre si
  content: { paddingHorizontal: 0, paddingTop: 0, gap: t.space[12] },
  body: { paddingHorizontal: t.size.headerMargin, gap: t.space[12] },
}));
