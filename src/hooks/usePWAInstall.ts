import { useEffect, useState } from "react";
import { DisguiseMode } from "../types/app";
import {
  getAppIconSvgDataUrl,
  getAppIconSvgString,
  getIconOptionById,
} from "../data/calculatorIcons";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export interface DeviceEnvironmentProfile {
  os: "ios" | "android" | "macos" | "windows" | "linux";
  prefersDark: boolean;
  isTouch: boolean;
  systemFontClass: string;
}

export function detectDeviceProfile(): DeviceEnvironmentProfile {
  if (typeof window === "undefined") {
    return {
      os: "android",
      prefersDark: true,
      isTouch: false,
      systemFontClass: "font-sans",
    };
  }
  const ua = window.navigator.userAgent.toLowerCase();
  let os: DeviceEnvironmentProfile["os"] = "linux";
  if (/iphone|ipad|ipod/.test(ua)) os = "ios";
  else if (/android/.test(ua)) os = "android";
  else if (/macintosh|mac os x/.test(ua)) os = "macos";
  else if (/windows/.test(ua)) os = "windows";

  const prefersDark =
    window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ?? true;
  const isTouch =
    "ontouchstart" in window || (window.navigator.maxTouchPoints ?? 0) > 0;

  return {
    os,
    prefersDark,
    isTouch,
    systemFontClass:
      os === "ios" || os === "macos"
        ? "font-[-apple-system,BlinkMacSystemFont,sans-serif]"
        : "font-sans",
  };
}

export const DISGUISE_DEVICE_META: Record<
  DisguiseMode,
  {
    appName: string;
    shortName: string;
    themeColor: string;
    svgIcon: string;
    appleIcon: string;
    manifestUrl: string;
  }
> = {
  calculator: {
    appName: "الحاسبة",
    shortName: "الحاسبة",
    themeColor: "#111827",
    svgIcon: "/icon-calculator.svg",
    appleIcon: "/apple-touch-calculator.png",
    manifestUrl: "/manifest-calculator.webmanifest",
  },
  notes: {
    appName: "الملاحظات",
    shortName: "الملاحظات",
    themeColor: "#d97706",
    svgIcon: "/icon-notes.svg",
    appleIcon: "/apple-touch-notes.png",
    manifestUrl: "/manifest-notes.webmanifest",
  },
  converter: {
    appName: "الطقس",
    shortName: "الطقس",
    themeColor: "#0ea5e9",
    svgIcon: "/icon-converter.svg",
    appleIcon: "/apple-touch-converter.png",
    manifestUrl: "/manifest-converter.webmanifest",
  },
  pdf: {
    appName: "عارض PDF",
    shortName: "عارض PDF",
    themeColor: "#e11d48",
    svgIcon: "/icon-pdf.svg",
    appleIcon: "/apple-touch-pdf.png",
    manifestUrl: "/manifest-pdf.webmanifest",
  },
};

function renderSvgToApplePngDataUrl(svgText: string, onReady: (pngDataUrl: string) => void) {
  if (typeof document === "undefined") return;
  const img = new Image();
  const blobUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
  img.onload = () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 180;
      canvas.height = 180;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, 180, 180);
        onReady(canvas.toDataURL("image/png"));
      }
    } catch {}
  };
  img.src = blobUrl;
}

export function applyDeviceDisguiseIdentity(
  disguise: DisguiseMode,
  isUnlocked: boolean,
  customAppName?: string,
  customAppIconId?: string
) {
  const meta = DISGUISE_DEVICE_META[disguise] ?? DISGUISE_DEVICE_META.calculator;
  const cleanCustomName = customAppName?.trim();
  const displayTitle = cleanCustomName || meta.appName;
  const displayShortName = cleanCustomName || meta.shortName;
  const customIconMeta = customAppIconId
    ? getIconOptionById(customAppIconId, disguise)
    : null;

  // Device/Browser tab & home screen identity strictly reflects the chosen tool / custom disguise name
  document.title = isUnlocked ? `نذير · ${displayShortName}` : displayTitle;

  const manifestParams = new URLSearchParams();
  if (cleanCustomName) manifestParams.set("name", cleanCustomName);
  if (customAppIconId) manifestParams.set("icon", customAppIconId);
  const queryStr = manifestParams.toString();

  const manifestLink = document.getElementById("dynamic-manifest") as HTMLLinkElement | null;
  if (manifestLink) {
    manifestLink.href = queryStr ? `${meta.manifestUrl}?${queryStr}` : meta.manifestUrl;
  }

  const favicon = document.getElementById("dynamic-favicon") as HTMLLinkElement | null;
  if (favicon) {
    favicon.href = customAppIconId
      ? getAppIconSvgDataUrl(customAppIconId, disguise)
      : meta.svgIcon;
  }

  const appleIcon = document.getElementById("dynamic-apple-icon") as HTMLLinkElement | null;
  if (appleIcon) {
    if (customAppIconId) {
      const svgText = getAppIconSvgString(customAppIconId, disguise);
      renderSvgToApplePngDataUrl(svgText, (pngUrl) => {
        appleIcon.href = pngUrl;
      });
    } else {
      appleIcon.href = meta.appleIcon;
    }
  }

  const appleTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
  if (appleTitle) {
    appleTitle.setAttribute("content", displayShortName);
  }

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute("content", customIconMeta?.themeColor || meta.themeColor);
  }
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const up = () => setIsOnline(true);
    const down = () => setIsOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);

  return isOnline;
}
