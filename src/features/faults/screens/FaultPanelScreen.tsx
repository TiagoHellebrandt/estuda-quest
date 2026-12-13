import { useState } from 'react';
import { View } from 'react-native';

import { faultsText } from '../../../content/pt-BR.extras';
import { makeStyles } from '../../../theme/makeStyles';
import { Button } from '../../../ui/Button';
import { Card } from '../../../ui/Card';
import { Chip } from '../../../ui/Chip';
import { IconButton } from '../../../ui/IconButton';
import { Screen } from '../../../ui/Screen';
import { Text } from '../../../ui/Text';

export type FaultMode = 'auto' | 'on' | 'off';

// Porta do painel: o app liga ao getMock().faults do mock/core, e o teste passa um falso.
export type FaultSwitchboard = {
  keys: readonly string[];
  mode: (key: string) => FaultMode;
  set: (key: string, mode: FaultMode) => void;
};

export type FaultPanelScreenProps = {
  board: FaultSwitchboard;
  onClose: () => void;
};

const MODES: readonly FaultMode[] = ['auto', 'on', 'off'];

// S24 Painel de falhas, escondido no toque longo do logo. Cada chave chama set no mock.
export function FaultPanelScreen({ board, onClose }: FaultPanelScreenProps) {
  const styles = useStyles();
  // O mock não avisa mudança: o painel guarda uma versão para redesenhar depois de cada set.
  const [, setVersion] = useState(0);
  const change = (key: string, mode: FaultMode) => {
    board.set(key, mode);
    setVersion((v) => v + 1);
  };
  const resetAll = () => {
    board.keys.forEach((key) => board.set(key, 'auto'));
    setVersion((v) => v + 1);
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text variant="title" style={styles.title}>
          {faultsText.title}
        </Text>
        <IconButton icon="close" accessibilityLabel={faultsText.close} onPress={onClose} />
      </View>
      <Text color="textSecondary">{faultsText.lead}</Text>
      {board.keys.map((key) => {
        const current = board.mode(key);
        return (
          <Card key={key}>
            <View style={styles.texts}>
              <Text variant="bodyStrong">{faultsText.name(key)}</Text>
              {faultsText.effect(key) ? (
                <Text variant="caption" color="textSecondary">
                  {faultsText.effect(key)}
                </Text>
              ) : null}
            </View>
            <View style={styles.modes}>
              {MODES.map((mode) => (
                <Chip
                  key={mode}
                  label={faultsText.mode(mode)}
                  accessibilityLabel={faultsText.option(key, mode)}
                  selected={current === mode}
                  onPress={() => change(key, mode)}
                />
              ))}
            </View>
          </Card>
        );
      })}
      <Button
        variant="secondary"
        icon="refresh"
        label={faultsText.resetAll}
        accessibilityLabel={faultsText.resetAll}
        onPress={resetAll}
      />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  header: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
  title: { flex: 1 },
  texts: { gap: t.space[4], marginBottom: t.space[12] },
  modes: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space[8] },
}));
