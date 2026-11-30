/**
 * Monetization & Google Play Billing / AdMob Abstraction Layer
 * Designed for direct integration with:
 *   - @capacitor-community/admob
 *   - cordova-plugin-purchase / RevenueCat
 * Keeps ad & IAP logic decoupled from UI screens.
 */

export const MONETIZATION_CONFIG = {
  // Replace with your real Google AdMob unit IDs before Play Store release
  admob: {
    androidAppId: 'ca-app-pub-3940256099942544~3347511713', // Google Test App ID
    bannerAdUnitId: 'ca-app-pub-3940256099942544/6300978111', // Google Test Banner
    interstitialAdUnitId: 'ca-app-pub-3940256099942544/1033173712', // Google Test Interstitial
    minInterstitialIntervalMs: 180_000, // At most 1 interstitial every 3 minutes to protect UX
  },
  products: {
    monthly: {
      id: 'daftar_pro_monthly',
      title: 'الاشتراك الشهري — دفتر جيبي بلس',
      priceLabel: '$2.99 / شهرياً',
    },
    lifetime: {
      id: 'daftar_pro_lifetime',
      title: 'الترقية الدائمة — مدى الحياة',
      priceLabel: '$14.99 / مرة واحدة',
    },
  },
} as const;

class MonetizationService {
  private lastInterstitialAt = 0;

  shouldShowAds(isPro: boolean): boolean {
    return !isPro;
  }

  async showBannerIfNative(isPro: boolean): Promise<void> {
    if (isPro) return;
    const cap = (window as unknown as { Capacitor?: { Plugins?: { AdMob?: unknown } } }).Capacitor;
    if (cap?.Plugins?.AdMob) {
      // Native AdMob hook ready for @capacitor-community/admob.showBanner(...)
    }
  }

  async triggerInterstitialSafe(isPro: boolean): Promise<boolean> {
    if (isPro) return false;
    const now = Date.now();
    if (now - this.lastInterstitialAt < MONETIZATION_CONFIG.admob.minInterstitialIntervalMs) {
      return false;
    }
    this.lastInterstitialAt = now;
    // Ready for AdMob.prepareInterstitial + AdMob.showInterstitial on native Android
    return true;
  }
}

export const monetizationService = new MonetizationService();
