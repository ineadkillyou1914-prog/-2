import { useCallback, useEffect, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { AppReleaseConfig } from "../types/app";

const STORAGE_CLIENT_BUILD_KEY = "zill_client_build_v1";

function readClientBuild(): number {
  try {
    const raw = localStorage.getItem(STORAGE_CLIENT_BUILD_KEY);
    const num = raw ? Number(raw) : 1;
    return Number.isFinite(num) && num >= 1 ? Math.floor(num) : 1;
  } catch {
    return 1;
  }
}

export interface AssetLinksCheckResult {
  ok: boolean;
  status: number;
  statementsCount: number;
  packageName?: string;
  fingerprintsCount: number;
  rawText: string;
}

export function useAppReleaseControl() {
  const [release, setRelease] = useState<AppReleaseConfig | null>(null);
  const [clientBuild, setClientBuild] = useState<number>(() => readClientBuild());
  const [dismissedBuild, setDismissedBuild] = useState<number | null>(null);
  const [dismissedBannerText, setDismissedBannerText] = useState<string>("");
  const [applyingUpdate, setApplyingUpdate] = useState(false);

  const {
    needRefresh: [swNeedRefresh, setSwNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      window.setInterval(() => {
        registration.update().catch(() => {});
      }, 30 * 60 * 1000);
    },
    onRegisterError() {},
  });

  const refreshRelease = useCallback(async () => {
    try {
      const res = await fetch("/api/app/release", { cache: "no-store" });
      if (!res.ok) return null;
      const data = (await res.json()) as AppReleaseConfig;
      setRelease(data);
      return data;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    void refreshRelease();
    const id = window.setInterval(() => {
      void refreshRelease();
    }, 45 * 1000);
    const onFocus = () => {
      void refreshRelease();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
    };
  }, [refreshRelease]);

  const applyUpdate = useCallback(async () => {
    setApplyingUpdate(true);
    try {
      const targetBuild = release?.buildNumber ?? clientBuild;
      localStorage.setItem(STORAGE_CLIENT_BUILD_KEY, String(targetBuild));
      setClientBuild(targetBuild);
      setDismissedBuild(null);

      if ("caches" in window) {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((k) => window.caches.delete(k)));
      }

      if (swNeedRefresh) {
        await updateServiceWorker(true);
      }
      setSwNeedRefresh(false);
    } catch {
    } finally {
      window.location.reload();
    }
  }, [release, clientBuild, swNeedRefresh, updateServiceWorker, setSwNeedRefresh]);

  // Auto-apply silent updates when configured by the developer
  useEffect(() => {
    if (
      release &&
      release.updateMode === "silent" &&
      release.buildNumber > clientBuild &&
      !applyingUpdate
    ) {
      localStorage.setItem(STORAGE_CLIENT_BUILD_KEY, String(release.buildNumber));
      setClientBuild(release.buildNumber);
      if (swNeedRefresh) {
        void updateServiceWorker(true);
      }
    }
  }, [release, clientBuild, applyingUpdate, swNeedRefresh, updateServiceWorker]);

  const publishReleaseUpdate = useCallback(
    async (
      nextConfig: Partial<AppReleaseConfig>,
      devKey = "LucidAbyss"
    ): Promise<{ ok: boolean; release?: AppReleaseConfig; error?: string }> => {
      try {
        const res = await fetch("/api/app/release", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-dev-key": devKey,
          },
          body: JSON.stringify(nextConfig),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          release?: AppReleaseConfig;
          error?: string;
        };
        if (!res.ok || !data.release) {
          return {
            ok: false,
            error: data.error || "تعذر حفظ ونشر التحديث على الخادم.",
          };
        }
        setRelease(data.release);
        // Acknowledge newly published build for the developer's active console session
        localStorage.setItem(
          STORAGE_CLIENT_BUILD_KEY,
          String(data.release.buildNumber)
        );
        setClientBuild(data.release.buildNumber);
        return { ok: true, release: data.release };
      } catch (err) {
        return {
          ok: false,
          error:
            err instanceof Error
              ? err.message
              : "تعذر الاتصال بالخادم أثناء نشر التحديث.",
        };
      }
    },
    []
  );

  const verifyAssetLinks = useCallback(async (): Promise<AssetLinksCheckResult> => {
    try {
      const res = await fetch("/.well-known/assetlinks.json", {
        cache: "no-store",
      });
      const text = await res.text();
      let parsed: Array<{
        target?: { package_name?: string; sha256_cert_fingerprints?: string[] };
      }> = [];
      try {
        parsed = JSON.parse(text);
      } catch {}
      const first = Array.isArray(parsed) ? parsed[0] : undefined;
      const fpCount = first?.target?.sha256_cert_fingerprints?.length ?? 0;
      return {
        ok: res.ok && Array.isArray(parsed) && parsed.length > 0 && fpCount > 0,
        status: res.status,
        statementsCount: Array.isArray(parsed) ? parsed.length : 0,
        packageName: first?.target?.package_name,
        fingerprintsCount: fpCount,
        rawText: text,
      };
    } catch {
      return {
        ok: false,
        status: 0,
        statementsCount: 0,
        fingerprintsCount: 0,
        rawText: "",
      };
    }
  }, []);

  const hasNewBuild = Boolean(
    release &&
      release.buildNumber > clientBuild &&
      release.updateMode !== "silent" &&
      dismissedBuild !== release.buildNumber
  );
  const isForceUpdate = Boolean(
    release &&
      ((release.updateMode === "force" && release.buildNumber > clientBuild) ||
        clientBuild < release.minSupportedBuild)
  );
  const hasUpdate = Boolean(swNeedRefresh || hasNewBuild || isForceUpdate);

  const activeAnnouncement =
    release?.announcementBanner &&
    release.announcementBanner !== dismissedBannerText
      ? release.announcementBanner
      : "";

  return {
    release,
    clientBuild,
    swNeedRefresh,
    hasUpdate,
    isForceUpdate,
    applyingUpdate,
    activeAnnouncement,
    dismissUpdate: () => {
      if (release) setDismissedBuild(release.buildNumber);
      setSwNeedRefresh(false);
    },
    dismissAnnouncement: () => {
      if (release?.announcementBanner) {
        setDismissedBannerText(release.announcementBanner);
      }
    },
    applyUpdate,
    refreshRelease,
    publishReleaseUpdate,
    verifyAssetLinks,
  };
}
