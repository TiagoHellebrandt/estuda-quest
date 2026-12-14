import { View } from 'react-native';

import { socialText } from '@/content/pt-BR.extras';
import { makeStyles, useTheme } from '@/theme';
import { Button, GameHeader, GameIcon, Screen, ScreenState, Text, TextField } from '@/ui';

import { StudentList } from '../components/StudentList';
import { StudentRow } from '../components/StudentRow';
import type { StudentSummary } from '../types';

export type SearchStatus = 'loading' | 'error' | 'offline' | 'ready';

export type SearchScreenProps = {
  query: string;
  onChangeQuery: (query: string) => void;
  status: SearchStatus;
  results: readonly StudentSummary[];
  onOpenProfile: (id: string) => void;
  onToggleFollow: (id: string, follow: boolean) => void;
  onRetry: () => void;
  /** O próprio aluno aparece sem o botão de seguir. */
  selfId?: string;
  followFailed?: boolean;
  onBack?: () => void;
};

// S18 Pesquisar alunos (Pesquisar.dc.html e PesquisarVazio.dc.html). Quem chama faz a busca
// (GET /users?query=) e passa o estado.
export function SearchScreen({
  query,
  onChangeQuery,
  status,
  results,
  onOpenProfile,
  onToggleFollow,
  onRetry,
  selfId,
  followFailed = false,
  onBack,
}: SearchScreenProps) {
  const styles = useStyles();
  const theme = useTheme();
  const typed = query.trim();
  return (
    <Screen
      scroll
      density="game"
      contentStyle={styles.content}
      header={
        <GameHeader
          title={socialText.searchTitle}
          back={onBack ? { accessibilityLabel: socialText.back, onPress: onBack } : undefined}
        />
      }
    >
      <TextField
        variant="search"
        label={socialText.searchLabel}
        placeholder={socialText.searchPlaceholder}
        value={query}
        onChangeText={onChangeQuery}
        autoCapitalize="none"
        returnKeyType="search"
      />
      <View style={styles.examples}>
        <Text variant="fine" color="textSecondary">
          {socialText.examplesLabel}
        </Text>
        {socialText.examples.map((example) => (
          <Button
            key={example}
            variant="example"
            label={example}
            accessibilityLabel={socialText.searchExample(example)}
            hitHeight={theme.size.exampleHeight}
            onPress={() => onChangeQuery(example)}
          />
        ))}
      </View>
      {followFailed ? (
        <Text accessibilityRole="alert" color="textSecondary" style={styles.alert}>
          {socialText.followError}
        </Text>
      ) : null}
      <View>
        {typed.length === 0 ? (
          <Text variant="wardrobeNote" color="textSecondary" style={styles.heading}>
            {socialText.searchHint}
          </Text>
        ) : (
          <ScreenState
            status={status}
            loadingLabel={socialText.searching}
            error={{
              title: socialText.errorTitle,
              message: socialText.errorHint,
              retryLabel: socialText.retry,
              onRetry,
            }}
            offline={{ title: socialText.offlineTitle, message: socialText.offlineHint }}
          >
            <Text variant="overline" color="textSecondary" style={styles.heading}>
              {socialText.resultsCount(results.length)}
            </Text>
            {results.length > 0 ? (
              <StudentList>
                {results.map((s, i) => (
                  <StudentRow
                    key={s.id}
                    student={s}
                    detail={socialText.rowDetail(s.level, false)}
                    onOpen={onOpenProfile}
                    onToggleFollow={s.id === selfId ? undefined : onToggleFollow}
                    last={i === results.length - 1}
                  />
                ))}
              </StudentList>
            ) : (
              <View style={styles.empty}>
                <GameIcon
                  name="search"
                  size={theme.size.emptySearchIcon}
                  color="emptyIcon"
                  strokeWidth={2.1}
                />
                <Text variant="achievementName" accessibilityRole="header" style={styles.center}>
                  {socialText.noResults(typed)}
                </Text>
                <Text variant="note" color="textSecondary" style={styles.center}>
                  {socialText.noResultsHint}
                </Text>
              </View>
            )}
          </ScreenState>
        )}
        <Text variant="wardrobeNote" color="textSecondary" style={styles.note}>
          {socialText.visibleNote}
        </Text>
      </View>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  // o campo a 4 do cabeçalho, os exemplos a 8 do campo (Pesquisar.dc.html)
  content: { gap: t.space[8] },
  examples: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: t.space[8] },
  alert: { marginHorizontal: t.space[4] },
  // o título da lista fica 14 abaixo dos exemplos (6 + a margem de 8 dele), com 4 dos lados
  heading: {
    marginTop: t.size.shortGap,
    marginBottom: t.space[8],
    marginHorizontal: t.space[4],
  },
  empty: {
    alignItems: 'center',
    gap: t.size.listGap,
    paddingVertical: t.space[32],
    paddingHorizontal: t.space[16],
  },
  center: { textAlign: 'center' },
  note: { marginTop: t.space[12] + t.space[4] / 2, marginHorizontal: t.space[4] },
}));
