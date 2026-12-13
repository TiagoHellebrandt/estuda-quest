import { Component, Fragment, type ErrorInfo, type ReactNode } from 'react';
import { View } from 'react-native';

import { tokens } from '../theme/tokens';
import { Button } from './Button';
import { Text } from './Text';

export type ErrorBoundaryProps = {
  name: string;
  title: string;
  retryLabel: string;
  // Liga ao reporter.report do app (pronto para o Sentry); src/ui não importa src/lib.
  onError: (error: unknown, context: { screen: string; componentStack: string }) => void;
  children: ReactNode;
};

type State = { failed: boolean; attempt: number };

// Um por tela: o erro fica preso na tela que quebrou, e o resto do app segue.
// Classe porque o React só captura erro de renderização com componentDidCatch.
export class ErrorBoundary extends Component<ErrorBoundaryProps, State> {
  state: State = { failed: false, attempt: 0 };

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    this.props.onError(error, {
      screen: this.props.name,
      componentStack: info.componentStack ?? '',
    });
  }

  private retry = () => {
    this.setState((s) => ({ failed: false, attempt: s.attempt + 1 }));
  };

  render() {
    if (!this.state.failed) {
      return <Fragment key={this.state.attempt}>{this.props.children}</Fragment>;
    }
    return (
      <View style={box}>
        <View accessible accessibilityRole="alert" accessibilityLabel={this.props.title}>
          <Text variant="subtitle" style={center}>
            {this.props.title}
          </Text>
        </View>
        <Button
          variant="secondary"
          icon="refresh"
          label={this.props.retryLabel}
          accessibilityLabel={this.props.retryLabel}
          onPress={this.retry}
        />
      </View>
    );
  }
}

// Classe não usa hook: os estilos saem direto dos tokens, sem makeStyles.
const box = {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
  gap: tokens.space[16],
  padding: tokens.space[24],
  backgroundColor: tokens.color.background,
} as const;
const center = { textAlign: 'center' } as const;
