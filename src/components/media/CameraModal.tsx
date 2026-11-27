import React, { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, X } from "lucide-react";

interface CameraModalProps {
  onClose: () => void;
  onCapture: (dataUrl: string, fileName: string) => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({ onClose, onCapture }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [hasLiveCamera, setHasLiveCamera] = useState(false);
  const [statusMessage, setStatusMessage] = useState("جاري تهيئة الكاميرا الآمنة...");

  useEffect(() => {
    let mounted = true;
    async function initCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatusMessage("لا تتوفر كاميرا متصلة — يمكنك التقاط لقطة اختبارية لتحريرها وإرسالها.");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasLiveCamera(true);
        setStatusMessage("");
      } catch {
        setStatusMessage("تعذّر الوصول إلى الكاميرا؛ استخدم وضع الالتقاط التجريبي أو ارفع صورة.");
      }
    }
    initCamera();

    return () => {
      mounted = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const handleCapture = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 640;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (hasLiveCamera && videoRef.current && videoRef.current.videoWidth > 0) {
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      ctx.drawImage(videoRef.current, 0, 0);
    } else {
      // Clean studio gradient test frame when running without physical camera hardware
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, "#0F172A");
      grad.addColorStop(1, "#0284C7");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "600 32px 'IBM Plex Sans Arabic', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("لقطة كاميرا مشفرة · Zill Secure Cam", canvas.width / 2, canvas.height / 2);
      ctx.font = "400 18px 'JetBrains Mono', monospace";
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.fillText(new Date().toISOString(), canvas.width / 2, canvas.height / 2 + 42);
    }

    const url = canvas.toDataURL("image/jpeg", 0.9);
    onCapture(url, `cam_${Date.now()}.jpg`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col text-white">
      <div className="flex items-center justify-between px-6 h-14 border-b border-white/10">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[40px] px-3 rounded-xl text-sm text-slate-300 hover:bg-white/10 flex items-center gap-1.5"
        >
          <X className="w-4 h-4" />
          <span>إغلاق</span>
        </button>
        <span className="text-sm font-medium">الكاميرا المباشرة</span>
        <div className="w-16" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-4">
        <div className="w-full max-w-2xl aspect-video rounded-2xl bg-slate-900 border border-white/10 overflow-hidden flex items-center justify-center relative">
          {hasLiveCamera ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center p-6 space-y-2">
              <Camera className="w-10 h-10 text-sky-400 mx-auto" />
              <p className="text-sm text-slate-300">{statusMessage}</p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleCapture}
          className="min-h-[56px] px-8 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-medium text-sm flex items-center gap-2 shadow-xl shadow-sky-600/20"
        >
          <Camera className="w-5 h-5" />
          <span>التقاط وتحرير قبل الإرسال</span>
        </button>
      </div>
    </div>
  );
};
