/**
 * Native Capacitor Bridge for Android APK runtime
 * Gracefully falls back to standard Web / PWA APIs when running in a browser.
 */

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  Plugins?: {
    Haptics?: {
      impact: (options: { style: 'LIGHT' | 'MEDIUM' | 'HEAVY' }) => Promise<void>;
    };
    StatusBar?: {
      setStyle: (options: { style: 'DARK' | 'LIGHT' }) => Promise<void>;
      setBackgroundColor: (options: { color: string }) => Promise<void>;
    };
  };
}

function getCapacitor(): CapacitorGlobal | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
}

export const nativeBridge = {
  isNativeAndroid(): boolean {
    return Boolean(getCapacitor()?.isNativePlatform?.());
  },

  async hapticTap(style: 'LIGHT' | 'MEDIUM' | 'HEAVY' = 'LIGHT'): Promise<void> {
    try {
      const cap = getCapacitor();
      if (cap?.Plugins?.Haptics) {
        await cap.Plugins.Haptics.impact({ style });
        return;
      }
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(style === 'HEAVY' ? 24 : style === 'MEDIUM' ? 14 : 8);
      }
    } catch {
      // ignore haptic errors on unsupported devices
    }
  },

  async syncStatusBar(theme: 'light' | 'dark'): Promise<void> {
    try {
      const cap = getCapacitor();
      if (cap?.Plugins?.StatusBar) {
        await cap.Plugins.StatusBar.setStyle({ style: theme === 'dark' ? 'DARK' : 'LIGHT' });
        await cap.Plugins.StatusBar.setBackgroundColor({
          color: theme === 'dark' ? '#0B1120' : '#0F766E',
        });
      }
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', theme === 'dark' ? '#0B1120' : '#0F766E');
      }
    } catch {
      // ignore
    }
  },

  async shareText(title: string, text: string): Promise<'shared' | 'copied'> {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, text });
        return 'shared';
      } catch {
        // user cancelled or unavailable, fallback to clipboard
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
    }
    return 'copied';
  },
};
