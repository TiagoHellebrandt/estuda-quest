import { Component, Fragment, type ErrorInfo, type ReactNode } from 'react';
import { View } from 'react-native';

import { tokens } from '../theme/tokens';
import { ErrorPanel } from './ErrorPanel';

export type ErrorBoundaryProps = {
  name: string;
  title: string;
  message?: string;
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
        <ErrorPanel
          title={this.props.title}
          message={this.props.message}
          retryLabel={this.props.retryLabel}
          onRetry={this.retry}
        />
      </View>
    );
  }
}

// Classe não usa hook: os estilos saem direto dos tokens, sem makeStyles.
const box = {
  flex: 1,
  justifyContent: 'center',
  padding: tokens.size.screenMargin,
  backgroundColor: tokens.color.background,
} as const;
