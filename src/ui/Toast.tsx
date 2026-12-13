import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import Animated, { FadeInUp, FadeOutDown } from 'react-native-reanimated';

import type { ColorToken } from '../theme/tokens';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import type { IconName } from './icons';
import { Text } from './Text';
import { useReduceMotion } from './useReduceMotion';

export type ToastTone = 'info' | 'success' | 'danger' | 'inverse';

export type ToastProps = {
  visible: boolean;
  message: string;
  onHide: () => void;
  tone?: ToastTone;
  duration?: number;
};

type Look = { icon?: IconName; text: ColorToken; surface: ColorToken };

const LOOK: Record<ToastTone, Look> = {
  info: { icon: 'information-circle', text: 'text', surface: 'surface' },
  success: { icon: 'checkmark-circle', text: 'success', surface: 'successSurface' },
  danger: { icon: 'close-circle', text: 'danger', surface: 'dangerSurface' },
  // o aviso marinho dos protótipos do jogo, sem ícone
  inverse: { text: 'onCelebration', surface: 'text' },
};

export function Toast({ visible, message, onHide, tone = 'info', duration = 3000 }: ToastProps) {
  const styles = useStyles();
  const theme = useTheme();
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    if (!visible) return;
    const id = setTimeout(onHide, duration);
    return () => clearTimeout(id);
  }, [visible, message, duration, onHide]);

  if (!visible) return null;
  const look = LOOK[tone];
  return (
    <Animated.View
      entering={reduceMotion ? undefined : FadeInUp.duration(theme.motion.medium)}
      exiting={reduceMotion ? undefined : FadeOutDown.duration(theme.motion.fast)}
      accessible
      accessibilityRole="alert"
      accessibilityLabel={message}
      accessibilityLiveRegion="polite"
      style={[
        styles.box,
        tone === 'inverse' && styles.inverse,
        { backgroundColor: theme.color[look.surface] },
      ]}
    >
      {look.icon ? (
        <Ionicons
          testID={`toast-icon-${tone}`}
          name={look.icon}
          size={20}
          color={theme.color[look.text]}
          accessible={false}
        />
      ) : null}
      <Text
        variant={tone === 'inverse' ? 'noteBold' : 'bodyStrong'}
        color={look.text}
        style={styles.text}
      >
        {message}
      </Text>
    </Animated.View>
  );
}

const useStyles = makeStyles((t) => ({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[8],
    minHeight: t.touchTarget,
    marginHorizontal: t.size.screenMargin,
    paddingHorizontal: t.space[16],
    paddingVertical: t.space[12],
    borderRadius: t.radius.card,
    boxShadow: t.shadow.card,
  },
  inverse: {
    marginHorizontal: t.space[16],
    paddingVertical: t.size.panelPaddingV,
    borderRadius: t.radius.alternative,
  },
  text: { flex: 1 },
}));
