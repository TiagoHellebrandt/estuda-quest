import { View } from 'react-native';

import { socialText } from '../../../content/pt-BR.extras';
import { makeStyles } from '../../../theme/makeStyles';
import { Button } from '../../../ui/Button';
import { Screen } from '../../../ui/Screen';
import { ScreenState } from '../../../ui/ScreenState';
import { Text } from '../../../ui/Text';
import { TextField } from '../../../ui/TextField';
import { StudentRow } from '../components/StudentRow';
import type { StudentSummary } from '../types';

export type SearchStatus = 'loading' | 'error' | 'offline' | 'ready';

export type SearchScreenProps = {
  query: string;
  onChangeQuery: (query: string) => void;
  status: SearchStatus;
  results: readonly StudentSummary[];
  onOpenProfile: (id: string) => void;
  onRetry: () => void;
  onBack?: () => void;
};

// S18 Pesquisar alunos. Quem chama faz a busca (GET /users?query=) e passa o estado.
export function SearchScreen({
  query,
  onChangeQuery,
  status,
  results,
  onOpenProfile,
  onRetry,
  onBack,
}: SearchScreenProps) {
  const styles = useStyles();
  const searching = query.trim().length > 0;
  const shown = status === 'ready' && results.length === 0 ? 'empty' : status;
  return (
    <Screen scroll>
      <Text variant="title">{socialText.searchTitle}</Text>
      <TextField
        label={socialText.searchLabel}
        value={query}
        onChangeText={onChangeQuery}
        autoCapitalize="none"
        returnKeyType="search"
      />
      {!searching ? (
        <Text color="textSecondary">{socialText.searchHint}</Text>
      ) : (
        <ScreenState
          status={shown}
          loadingLabel={socialText.searching}
          error={{
            title: socialText.errorTitle,
            message: socialText.errorHint,
            retryLabel: socialText.retry,
            onRetry,
          }}
          offline={{ title: socialText.offlineTitle, message: socialText.offlineHint }}
          empty={{ icon: 'search', title: socialText.noResults, message: socialText.noResultsHint }}
        >
          <View style={styles.list}>
            {results.map((s) => (
              <StudentRow key={s.id} student={s} onOpen={onOpenProfile} />
            ))}
          </View>
        </ScreenState>
      )}
      {onBack ? (
        <Button
          variant="secondary"
          label={socialText.back}
          accessibilityLabel={socialText.back}
          onPress={onBack}
        />
      ) : null}
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  list: { gap: t.space[8] },
}));
