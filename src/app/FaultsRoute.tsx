import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { FaultPanelScreen } from '@/features/faults/screens/FaultPanelScreen';
import type { RootStackParams } from '@/lib/navigation';

import { mockFaultBoard } from './faultBoard';

/** S24: o painel do PR #4 ligado ao mock do app; fechar volta para a tela de onde veio. */
export function FaultsRoute({ navigation }: NativeStackScreenProps<RootStackParams, 'Faults'>) {
  return <FaultPanelScreen board={mockFaultBoard} onClose={() => navigation.goBack()} />;
}
