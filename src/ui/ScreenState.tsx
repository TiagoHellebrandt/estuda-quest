import type { ReactNode } from 'react';
import { View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { Button } from './Button';
import { EmptyState, type EmptyStateProps } from './EmptyState';
import { Skeleton } from './Skeleton';
import { Text } from './Text';

export type ScreenStatus = 'loading' | 'error' | 'empty' | 'offline' | 'ready';

type Retry = { retryLabel: string; onRetry: () => void };

export type ScreenStateProps = {
  status: ScreenStatus;
  children: ReactNode;
  loadingLabel: string;
  skeleton?: ReactNode;
  error?: { title: string; message?: string } & Retry;
  empty?: EmptyStateProps;
  offline?: { title: string; message?: string } & Partial<Retry>;
};

// Os quatro estados de toda tela num lugar só. Os textos vêm da tela (pt-BR.ts).
export function ScreenState({
  status,
  children,
  loadingLabel,
  skeleton,
  error,
  empty,
  offline,
}: ScreenStateProps) {
  const styles = useStyles();

  if (status === 'loading') {
    return (
      <View
        accessible
        accessibilityLabel={loadingLabel}
        accessibilityState={{ busy: true }}
        style={styles.list}
      >
        {skeleton ?? <DefaultSkeleton />}
      </View>
    );
  }
  if (status === 'error' && error) {
    return <Message role="alert" {...error} />;
  }
  if (status === 'empty' && empty) {
    return <EmptyState {...empty} />;
  }
  if (status === 'offline' && offline) {
    return <Message {...offline} />;
  }
  return <>{children}</>;
}

function DefaultSkeleton() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} testID="screen-skeleton" width="100%" height={70} />
      ))}
    </>
  );
}

function Message({
  title,
  message,
  retryLabel,
  onRetry,
  role,
}: {
  title: string;
  message?: string;
  role?: 'alert';
} & Partial<Retry>) {
  const styles = useStyles();
  return (
    <View style={styles.message}>
      <View
        accessible
        accessibilityRole={role}
        accessibilityLiveRegion="polite"
        style={styles.texts}
      >
        <Text variant="subtitle" style={styles.center}>
          {title}
        </Text>
        {message ? (
          <Text color="textSecondary" style={styles.center}>
            {message}
          </Text>
        ) : null}
      </View>
      {retryLabel && onRetry ? (
        <Button
          variant="secondary"
          label={retryLabel}
          accessibilityLabel={retryLabel}
          onPress={onRetry}
        />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  list: { gap: t.size.cardGap, padding: t.size.screenMargin },
  message: { alignItems: 'center', gap: t.space[16], padding: t.space[24] },
  texts: { alignItems: 'center', gap: t.space[8] },
  center: { textAlign: 'center' },
}));
