// Componentes base do design system (ARCHITECTURE.md, seção 4). Só recebem props e devolvem
// eventos: não buscam dado, não leem store e não conhecem regra de negócio.
export { AnimatedNumber, formatNumber, type AnimatedNumberProps } from './AnimatedNumber';
export { Avatar, type AvatarProps, type Facing } from './Avatar';
export { Badge, type BadgeProps, type BadgeTone } from './Badge';
export { Button, type ButtonProps, type ButtonVariant } from './Button';
export { Card, type CardProps, type GameTone } from './Card';
export { Chip, type ChipProps } from './Chip';
export { ConfirmSheet, type ConfirmSheetProps } from './ConfirmSheet';
export { EmptyState, type EmptyStateProps } from './EmptyState';
export { ErrorBoundary, type ErrorBoundaryProps } from './ErrorBoundary';
export { ErrorPanel, type ErrorPanelProps } from './ErrorPanel';
<<<<<<< HEAD
export { Flame } from './Flame';
=======
export { FieldBackdrop, type FieldBackdropProps } from './FieldBackdrop';
>>>>>>> ccb81d8 (wip: F13-T04 - previous work)
export { GameHeader, type GameHeaderProps } from './GameHeader';
export { GameIcon, type GameIconProps } from './GameIcon';
export type { GameIconName } from './gameIcons';
export { Icon, type IconProps } from './Icon';
export { IconButton, type IconButtonProps } from './IconButton';
export type { IconName } from './icons';
export { OutfitArt, type OutfitArtProps } from './OutfitArt';
export { PixelArt, type PixelArtProps } from './PixelArt';
export { PixelCharacter, type PixelCharacterProps } from './PixelCharacter';
export { DROP_ROWS, STAR_ROWS } from './pixelSprites';
export { OfflineBanner, type OfflineBannerProps } from './OfflineBanner';
export { LockedItemArt } from './LockedItemArt';
export { ProgressBar, type ProgressBarProps } from './ProgressBar';
export { ProgressRing, type ProgressRingProps } from './ProgressRing';
export { Screen, type ScreenProps } from './Screen';
export { ScreenState, type ScreenStateProps, type ScreenStatus } from './ScreenState';
export { Sheet, type SheetProps } from './Sheet';
export { Skeleton, type SkeletonProps } from './Skeleton';
export { TabBar, type TabItem } from './TabBar';
export { Text, type TextProps } from './Text';
export { TextField, type TextFieldProps } from './TextField';
export { Timer, type TimerProps } from './Timer';
export { Toast, type ToastProps, type ToastTone } from './Toast';
export { useAnimatedNumber } from './useAnimatedNumber';
export { useReduceMotion } from './useReduceMotion';
