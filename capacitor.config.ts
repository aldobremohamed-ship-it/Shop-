/**
 * Capacitor Configuration for "دفتر جيبي" (Daftar Jaybi)
 * Ready for Android APK / AAB export via:
 *   npm run build && npx cap sync android && npx cap open android
 */
const config = {
  appId: 'com.daftarjaybi.app',
  appName: 'دفتر جيبي',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
    backgroundColor: '#F8FAFC',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1400,
      launchAutoHide: true,
      backgroundColor: '#0F766E',
      androidSplashResourceName: 'splash',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0F766E',
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_daftar',
      iconColor: '#0F766E',
    },
  },
};

export default config;
