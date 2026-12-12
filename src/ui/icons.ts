import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

// Ícones da interface: o conjunto Ionicons do @expo/vector-icons, que roda no Expo Go.
export type IconName = ComponentProps<typeof Ionicons>['name'];
