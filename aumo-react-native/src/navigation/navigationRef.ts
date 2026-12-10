import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from './routes';

// Akses navigasi dari luar komponen (mis. sessionExpiredHandler).
export const navigationRef = createNavigationContainerRef<RootStackParamList>();
