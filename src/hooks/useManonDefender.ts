import { useCallback, useEffect, useState } from "react";
import {
  DefenderDomIncident,
  DefenderHashRecord,
  ManonDefenderState,
} from "../types/app";
import {
  computeOutgoingIntegrityHash,
  obfuscatePreviewText,
  rotateSessionAesKey,
} from "../utils/crypto";
import { subscribeCleanRoomEvents } from "../utils/memorySandbox";

const DANGEROUS_ATTR_RE = /^on(abort|blur|change|click|dblclick|error|focus|input|keydown|keypress|keyup|load|mousedown|mousemove|mouseout|mouseover|mouseup|reset|resize|scroll|select|submit|unload|pointerdown|animationstart|toggle)$/i;
const SUSPICIOUS_URI_RE = /^\s*(javascript:|vbscript:|data:text\/html)/i;
const TRUSTED_SCRIPT_ATTR = "data-nadhir-trusted";

function generateEphemeralShieldId(): string {
  const bytes = new Uint8Array(4);
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 4; i++) bytes[i] = Math.floor(Math.random() * 255);
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

function isTrustedAppScript(el: HTMLScriptElement): boolean {
  if (el.hasAttribute(TRUSTED_SCRIPT_ATTR)) return true;
  const src = el.getAttribute("src") || "";
  if (
    src.startsWith("/src/") ||
    src.startsWith("/@vite/") ||
    src.startsWith("/@react-refresh") ||
    src.startsWith("/assets/") ||
    src.includes("registerSW.js") ||
    src.includes("workbox")
  ) {
    return true;
  }
  return false;
}

export function useManonDefender() {
  const [defender, setDefender] = useState<ManonDefenderState>(() => ({
    isMonitoring: true,
    obfuscationActive: false,
    obfuscationKeyId: generateEphemeralShieldId(),
    obfuscationTriggeredAt: null,
    obfuscationReason: null,
    totalMutationsScanned: 0,
    blockedInjectionsCount: 0,
    verifiedHashesCount: 0,
    tamperAttemptsCount: 0,
    lastSweepAt: Date.now(),
    incidents: [],
    hashLogs: [],
    sandboxProxiedCount: 0,
    sandboxStrippedCount: 0,
    sandboxEvents: [],
  }));

  useEffect(() => {
    return subscribeCleanRoomEvents((evt) => {
      setDefender((prev) => ({
        ...prev,
        sandboxProxiedCount: prev.sandboxProxiedCount + 1,
        sandboxStrippedCount: prev.sandboxStrippedCount + evt.strippedCount,
        sandboxEvents: [evt, ...prev.sandboxEvents].slice(0, 30),
      }));
    });
  }, []);

  const triggerProactiveObfuscation = useCallback((reason: string) => {
    rotateSessionAesKey();
    const nextShieldId = generateEphemeralShieldId();
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-manon-obfuscation", "active");
      document.documentElement.setAttribute("data-manon-shield-key", nextShieldId);
    }
    setDefender((prev) => ({
      ...prev,
      obfuscationActive: true,
      obfuscationKeyId: nextShieldId,
      obfuscationTriggeredAt: Date.now(),
      obfuscationReason: reason,
    }));
  }, []);

  const recordDomIncident = useCallback(
    (incident: Omit<DefenderDomIncident, "id" | "timestamp">) => {
      const full: DefenderDomIncident = {
        ...incident,
        id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
      };
      rotateSessionAesKey();
      const nextShieldId = generateEphemeralShieldId();
      if (typeof document !== "undefined") {
        document.documentElement.setAttribute("data-manon-obfuscation", "active");
        document.documentElement.setAttribute("data-manon-shield-key", nextShieldId);
      }
      setDefender((prev) => ({
        ...prev,
        blockedInjectionsCount: prev.blockedInjectionsCount + 1,
        obfuscationActive: true,
        obfuscationKeyId: nextShieldId,
        obfuscationTriggeredAt: Date.now(),
        obfuscationReason: `${incident.vector} (${incident.tagName})`,
        incidents: [full, ...prev.incidents].slice(0, 40),
      }));
    },
    []
  );

  const inspectAndNeutralizeElement = useCallback(
    (el: Element): DefenderDomIncident[] => {
      const found: DefenderDomIncident[] = [];
      const tag = el.tagName.toUpperCase();

      // 1. Unauthorized <script> node injection
      if (tag === "SCRIPT") {
        const scriptEl = el as HTMLScriptElement;
        if (!isTrustedAppScript(scriptEl)) {
          const snippet =
            (scriptEl.getAttribute("src") || scriptEl.textContent || "<script>")
              .trim()
              .slice(0, 90);
          scriptEl.remove();
          found.push({
            id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            timestamp: Date.now(),
            vector: "حقن وسم Script غير مصرح به",
            tagName: "<SCRIPT>",
            snippet,
            actionTaken: "عزل وحذف العقدة + تفعيل التمويه الاستباقي",
            severity: "critical",
          });
          return found;
        }
      }

      // 2. Unauthorized external <iframe> / <object> / <embed>
      if ((tag === "IFRAME" || tag === "OBJECT" || tag === "EMBED") && !el.hasAttribute(TRUSTED_SCRIPT_ATTR)) {
        const src = el.getAttribute("src") || el.getAttribute("data") || "";
        const snippet = `${tag.toLowerCase()} ${src}`.trim().slice(0, 90);
        el.remove();
        found.push({
          id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          timestamp: Date.now(),
          vector: "إطار مدمج مشبوه (DOM Injection)",
          tagName: `<${tag}>`,
          snippet,
          actionTaken: "إزالة الإطار فوراً + تدوير مفتاح الجلسة",
          severity: "high",
        });
        return found;
      }

      // 3. Dangerous inline event handler attributes (onerror=, onload=, onclick=, ...)
      const attrs = Array.from(el.attributes);
      for (const attr of attrs) {
        if (DANGEROUS_ATTR_RE.test(attr.name)) {
          const snippet = `${attr.name}="${attr.value.slice(0, 55)}"`;
          el.removeAttribute(attr.name);
          found.push({
            id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            timestamp: Date.now(),
            vector: "حقن معالج أحداث XSS في الخصائص",
            tagName: `<${tag}>`,
            snippet,
            actionTaken: "تعقيم الخاصية + تفعيل التمويه الاستباقي",
            severity: "critical",
          });
        } else if (
          (attr.name === "href" || attr.name === "src" || attr.name === "action") &&
          SUSPICIOUS_URI_RE.test(attr.value)
        ) {
          const snippet = `${attr.name}="${attr.value.slice(0, 60)}"`;
          el.removeAttribute(attr.name);
          found.push({
            id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            timestamp: Date.now(),
            vector: "رابط تنفيذ برمجي (javascript:/data:html)",
            tagName: `<${tag}>`,
            snippet,
            actionTaken: "تحييد الرابط الخبيث + تدوير المفاتيح",
            severity: "high",
          });
        }
      }

      return found;
    },
    []
  );

  // Continuous Real-Time DOM MutationObserver
  useEffect(() => {
    if (!defender.isMonitoring || typeof document === "undefined") return;

    const observer = new MutationObserver((mutations) => {
      let scannedDelta = 0;
      const newIncidents: DefenderDomIncident[] = [];

      for (const m of mutations) {
        scannedDelta += 1;
        if (m.type === "childList") {
          m.addedNodes.forEach((node) => {
            if (node.nodeType !== Node.ELEMENT_NODE) return;
            const rootEl = node as Element;
            newIncidents.push(...inspectAndNeutralizeElement(rootEl));
            if (rootEl.isConnected) {
              rootEl.querySelectorAll("*").forEach((child) => {
                newIncidents.push(...inspectAndNeutralizeElement(child));
              });
            }
          });
        } else if (m.type === "attributes" && m.target.nodeType === Node.ELEMENT_NODE) {
          const targetEl = m.target as Element;
          const attrName = m.attributeName || "";
          if (
            DANGEROUS_ATTR_RE.test(attrName) ||
            attrName === "src" ||
            attrName === "href"
          ) {
            newIncidents.push(...inspectAndNeutralizeElement(targetEl));
          }
        }
      }

      if (newIncidents.length > 0) {
        rotateSessionAesKey();
        const nextShieldId = generateEphemeralShieldId();
        document.documentElement.setAttribute("data-manon-obfuscation", "active");
        document.documentElement.setAttribute("data-manon-shield-key", nextShieldId);

        setDefender((prev) => ({
          ...prev,
          totalMutationsScanned: prev.totalMutationsScanned + scannedDelta,
          blockedInjectionsCount: prev.blockedInjectionsCount + newIncidents.length,
          obfuscationActive: true,
          obfuscationKeyId: nextShieldId,
          obfuscationTriggeredAt: Date.now(),
          obfuscationReason: newIncidents[0].vector,
          incidents: [...newIncidents, ...prev.incidents].slice(0, 40),
        }));
      } else if (scannedDelta > 0) {
        setDefender((prev) => ({
          ...prev,
          totalMutationsScanned: prev.totalMutationsScanned + scannedDelta,
        }));
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        "src",
        "href",
        "action",
        "onerror",
        "onload",
        "onclick",
        "onmouseover",
        "onfocus",
      ],
    });

    return () => observer.disconnect();
  }, [defender.isMonitoring, inspectAndNeutralizeElement]);

  // Manual Deep DOM Sweep across full document tree
  const runDeepDomSweep = useCallback(() => {
    if (typeof document === "undefined") return 0;
    const allEls = Array.from(document.querySelectorAll("*"));
    const newIncidents: DefenderDomIncident[] = [];
    for (const el of allEls) {
      newIncidents.push(...inspectAndNeutralizeElement(el));
    }
    setDefender((prev) => ({
      ...prev,
      lastSweepAt: Date.now(),
      totalMutationsScanned: prev.totalMutationsScanned + allEls.length,
      ...(newIncidents.length > 0
        ? {
            blockedInjectionsCount: prev.blockedInjectionsCount + newIncidents.length,
            obfuscationActive: true,
            obfuscationKeyId: generateEphemeralShieldId(),
            obfuscationTriggeredAt: Date.now(),
            obfuscationReason: newIncidents[0].vector,
            incidents: [...newIncidents, ...prev.incidents].slice(0, 40),
          }
        : {}),
    }));
    return newIncidents.length;
  }, [inspectAndNeutralizeElement]);

  // Validates outgoing message SHA-256 hash before dispatch to detect mid-flight tampering
  const validateOutgoingMessageHash = useCallback(
    async (params: {
      messageId: string;
      contactId: string;
      kind: string;
      text: string;
      mediaHint?: string;
      nonce: string;
      expectedHash: string;
      actualOutboundText?: string;
    }): Promise<{ valid: boolean; record: DefenderHashRecord }> => {
      const computedHash = await computeOutgoingIntegrityHash({
        contactId: params.contactId,
        kind: params.kind,
        text: params.actualOutboundText ?? params.text,
        mediaHint: params.mediaHint,
        nonce: params.nonce,
      });

      const isValid = computedHash === params.expectedHash;
      const rawPreview = params.text || params.mediaHint || params.kind;
      const record: DefenderHashRecord = {
        id: `hchk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        messageId: params.messageId,
        preview: isValid
          ? rawPreview.slice(0, 36)
          : obfuscatePreviewText(rawPreview),
        expectedHash: params.expectedHash,
        computedHash,
        status: isValid ? "verified" : "tampered",
        timestamp: Date.now(),
      };

      if (!isValid) {
        rotateSessionAesKey();
        const nextShieldId = generateEphemeralShieldId();
        if (typeof document !== "undefined") {
          document.documentElement.setAttribute("data-manon-obfuscation", "active");
          document.documentElement.setAttribute("data-manon-shield-key", nextShieldId);
        }
        setDefender((prev) => ({
          ...prev,
          tamperAttemptsCount: prev.tamperAttemptsCount + 1,
          obfuscationActive: true,
          obfuscationKeyId: nextShieldId,
          obfuscationTriggeredAt: Date.now(),
          obfuscationReason: `اكتشاف تلاعب في تجزئة الرسالة الصادرة (${params.messageId})`,
          hashLogs: [record, ...prev.hashLogs].slice(0, 40),
        }));
      } else {
        setDefender((prev) => ({
          ...prev,
          verifiedHashesCount: prev.verifiedHashesCount + 1,
          hashLogs: [record, ...prev.hashLogs].slice(0, 40),
        }));
      }

      return { valid: isValid, record };
    },
    []
  );

  // Interactive drill: injects a real inert DOM XSS probe element so the MutationObserver intercepts & neutralizes it live
  const simulateDomInjectionDrill = useCallback(() => {
    if (typeof document === "undefined") return;
    const probe = document.createElement("img");
    probe.setAttribute("src", "invalid://xss-probe");
    probe.setAttribute("onerror", "window.__manon_xss_probe__=1");
    probe.style.display = "none";
    document.body.appendChild(probe);

    const scriptProbe = document.createElement("script");
    scriptProbe.textContent = "/* manon-defender-live-xss-drill */";
    document.body.appendChild(scriptProbe);

    // Clean up empty inert <img> shell safely after MutationObserver catches attribute
    setTimeout(() => {
      if (probe.isConnected) probe.remove();
    }, 50);
  }, []);

  // Interactive drill: tests mid-flight outgoing message hash tampering detection
  const simulateHashTamperDrill = useCallback(async () => {
    const nonce = `drill-${Date.now()}`;
    const originalText = "تحويل مفتاح الجلسة الآمن رقم 4401";
    const expectedHash = await computeOutgoingIntegrityHash({
      contactId: "c-drill",
      kind: "text",
      text: originalText,
      nonce,
    });
    return await validateOutgoingMessageHash({
      messageId: `DRILL-${Date.now().toString(36).toUpperCase()}`,
      contactId: "c-drill",
      kind: "text",
      text: originalText,
      actualOutboundText: originalText + " [MODIFIED_PAYLOAD]",
      nonce,
      expectedHash,
    });
  }, [validateOutgoingMessageHash]);

  const toggleMonitoring = useCallback(() => {
    setDefender((prev) => ({ ...prev, isMonitoring: !prev.isMonitoring }));
  }, []);

  const resetObfuscationShield = useCallback(() => {
    const nextShieldId = generateEphemeralShieldId();
    if (typeof document !== "undefined") {
      document.documentElement.removeAttribute("data-manon-obfuscation");
      document.documentElement.setAttribute("data-manon-shield-key", nextShieldId);
    }
    setDefender((prev) => ({
      ...prev,
      obfuscationActive: false,
      obfuscationKeyId: nextShieldId,
      obfuscationReason: null,
    }));
  }, []);

  return {
    defender,
    runDeepDomSweep,
    validateOutgoingMessageHash,
    simulateDomInjectionDrill,
    simulateHashTamperDrill,
    triggerProactiveObfuscation,
    recordDomIncident,
    toggleMonitoring,
    resetObfuscationShield,
  };
}
