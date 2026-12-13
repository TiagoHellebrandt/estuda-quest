import { screen } from '@testing-library/react-native';
import { StyleSheet, type Insets, type StyleProp, type ViewStyle } from 'react-native';

import { tokens } from '../src/theme/tokens';

// Auditoria de acessibilidade das telas (R13): toda ação tem label e área de toque de 48 dp.

type HostNode = {
  type: string;
  props: Record<string, unknown>;
  children: (HostNode | string)[];
};

const TOUCH = tokens.touchTarget;

/** Ação = o que recebe toque (Pressable, Touchable) ou texto (TextInput). */
function isAction(node: HostNode): boolean {
  const { props } = node;
  return (
    typeof props.onClick === 'function' ||
    typeof props.onPress === 'function' ||
    typeof props.onResponderRelease === 'function' ||
    typeof props.onChangeText === 'function'
  );
}

function slop(hitSlop: unknown, a: keyof Insets, b: keyof Insets): number {
  if (typeof hitSlop === 'number') return hitSlop * 2;
  if (hitSlop && typeof hitSlop === 'object') {
    const insets = hitSlop as Insets;
    return (insets[a] ?? 0) + (insets[b] ?? 0);
  }
  return 0;
}

function size(value: unknown): number | undefined {
  return typeof value === 'number' ? value : undefined;
}

function describeNode(node: HostNode): string {
  const label = node.props.accessibilityLabel;
  return `${node.type}${typeof label === 'string' ? ` "${label}"` : ''} (testID: ${String(node.props.testID ?? '-')})`;
}

/**
 * Problemas de uma ação: sem label ou menor que 48 dp na altura (e na largura, quando ela é fixa).
 * Limites: a medida vem do estilo, não do layout. A altura é lida só de minHeight ou height, então
 * o padrão do projeto é minHeight explícito (um alvo que chega a 48 dp só pelo padding ou pelo
 * conteúdo é apontado como erro). A largura só é conferida quando é fixa: um botão encolhido por
 * flex numa linha passa sem aviso.
 */
function problemsOf(node: HostNode): string[] {
  const problems: string[] = [];
  const label = node.props.accessibilityLabel;
  if (typeof label !== 'string' || label.trim() === '') {
    problems.push(`${describeNode(node)}: sem accessibilityLabel`);
  }
  const style = StyleSheet.flatten(node.props.style as StyleProp<ViewStyle>) ?? {};
  const height = size(style.minHeight) ?? size(style.height);
  const width = size(style.minWidth) ?? size(style.width);
  const slopV = slop(node.props.hitSlop, 'top', 'bottom');
  const slopH = slop(node.props.hitSlop, 'left', 'right');
  if (height === undefined || height + slopV < TOUCH) {
    problems.push(`${describeNode(node)}: altura de toque ${String(height)} < ${TOUCH} dp`);
  }
  if (width !== undefined && width + slopH < TOUCH) {
    problems.push(`${describeNode(node)}: largura de toque ${width} < ${TOUCH} dp`);
  }
  return problems;
}

function walk(node: HostNode, found: HostNode[]) {
  // fora da árvore de acessibilidade de propósito (ex.: o fundo da folha, que tem botão "Fechar"):
  // no Android, importantForAccessibility; no iOS, accessibilityElementsHidden
  if (
    (node.props.accessible === false &&
      node.props.importantForAccessibility === 'no-hide-descendants') ||
    node.props.accessibilityElementsHidden === true
  ) {
    return;
  }
  if (isAction(node)) found.push(node);
  for (const child of node.children) {
    if (typeof child !== 'string') walk(child, found);
  }
}

/** As ações da tela agora, fora as escondidas do leitor de tela. */
function actionsOnScreen(): HostNode[] {
  const actions: HostNode[] = [];
  walk(screen.container as unknown as HostNode, actions);
  return actions;
}

/** Lista toda ação na tela que não tem label ou não tem 48 dp. Vazio = tudo certo. */
export function inaccessibleActions(): string[] {
  return actionsOnScreen().flatMap(problemsOf);
}

/** Quantas ações há na tela agora (para o teste provar que a auditoria viu alguma coisa). */
export function countActions(): number {
  return actionsOnScreen().length;
}

/** Toda ação da tela tem label e 48 dp; e havia ação para conferir. */
export function expectEveryActionAccessible() {
  expect(countActions()).toBeGreaterThan(0);
  expect(inaccessibleActions()).toEqual([]);
}
