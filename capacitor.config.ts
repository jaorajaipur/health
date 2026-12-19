import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.arogyapulse.app',
  appName: 'ArogyaPulse',
  webDir: 'dist',
  backgroundColor: '#0B245B',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    backgroundColor: '#0B245B',
  },
};

export default config;
