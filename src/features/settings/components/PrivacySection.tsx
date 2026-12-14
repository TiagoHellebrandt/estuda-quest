import { Pressable, View } from 'react-native';

import { settingsText } from '@/content/pt-BR.extras';
import { makeStyles, useTheme } from '@/theme';
import { Text, ToggleSwitch } from '@/ui';
import { SettingRow } from './SettingRow';
import { SettingsSection } from './SettingsSection';

// Sem rota de privacidade no contrato: mostra o que vale hoje (todos aparecem e podem ser
// seguidos) e, no toque, avisa que ainda não dá para mudar.
export function PrivacySection({ onUnavailable }: { onUnavailable: () => void }) {
  const styles = useStyles();
  const theme = useTheme();
  const options = [settingsText.followEveryone, settingsText.followNobody];
  return (
    <SettingsSection title={settingsText.privacy}>
      <SettingRow
        icon="achievements"
        title={settingsText.showInRanking}
        sub={settingsText.showInRankingHint}
        trailing={
          <ToggleSwitch
            value
            onChange={onUnavailable}
            accessibilityLabel={settingsText.showInRanking}
          />
        }
      />
      <View style={styles.follow}>
        <Text variant="rowName">{settingsText.whoCanFollow}</Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={settingsText.whoCanFollow}
          style={styles.segments}
        >
          {options.map((label, i) => (
            <Pressable
              key={label}
              accessibilityRole="radio"
              accessibilityLabel={label}
              accessibilityState={{ checked: i === 0 }}
              aria-checked={i === 0}
              onPress={i === 0 ? undefined : onUnavailable}
              hitSlop={(theme.touchTarget - theme.size.segmentHeight) / 2}
              style={[styles.segment, i === 0 && styles.chosen]}
            >
              <Text variant="noteBold">{label}</Text>
            </Pressable>
          ))}
        </View>
        <Text variant="fine" color="textSecondary">
          {settingsText.whatOthersSee}
        </Text>
      </View>
      <SettingRow
        icon="cross"
        title={settingsText.blocked}
        sub={settingsText.blockedNone}
        onPress={onUnavailable}
      />
    </SettingsSection>
  );
}

const useStyles = makeStyles((t) => ({
  follow: { paddingVertical: t.space[8], gap: t.space[8] },
  segments: {
    flexDirection: 'row',
    gap: t.space[4],
    padding: t.space[4],
    borderRadius: t.radius.button,
    backgroundColor: t.color.background,
  },
  segment: {
    flex: 1,
    minHeight: t.size.segmentHeight,
    borderRadius: t.radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chosen: { backgroundColor: t.color.surface, boxShadow: t.shadow.card },
}));
