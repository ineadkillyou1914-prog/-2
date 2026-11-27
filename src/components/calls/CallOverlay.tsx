import React, { useEffect, useRef, useState } from "react";
import {
  Mic,
  MicOff,
  PhoneOff,
  ShieldCheck,
  Video,
  VideoOff,
  Volume2,
} from "lucide-react";
import { Contact } from "../../types/app";

interface CallOverlayProps {
  contact: Contact;
  callType: "voice" | "video";
  sasCode: string;
  onEndCall: (durationSec: number) => void;
}

export const CallOverlay: React.FC<CallOverlayProps> = ({
  contact,
  callType,
  sasCode,
  onEndCall,
}) => {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(callType === "video");
  const [speaker, setSpeaker] = useState(true);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    async function setupStream() {
      if (!videoEnabled || !navigator.mediaDevices?.getUserMedia) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch {
        // Fallback silently to avatar presentation if camera permission unavailable
      }
    }
    setupStream();

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [videoEnabled]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#070A10]/95 backdrop-blur-xl text-white flex flex-col justify-between p-6">
      {/* Top Call Privacy Header */}
      <div className="flex flex-col items-center gap-2 pt-4">
        <div className="flex items-center gap-2 text-xs text-sky-400">
          <ShieldCheck className="w-4 h-4" />
          <span>مكالمة خاصة مؤمّنة</span>
        </div>
        <div className="text-xs text-slate-400 font-mono-tabular">
          {seconds < 2 ? "جاري إنشاء الاتصال الآمن..." : formatTimer(seconds)}
        </div>
      </div>

      {/* Center Participant Stage */}
      <div className="flex-1 flex flex-col items-center justify-center gap-5 relative">
        <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full overflow-hidden border-2 border-white/15 shadow-2xl">
          <img
            src={contact.avatar}
            alt={contact.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="text-center">
          <h2 className="font-display text-2xl font-semibold">{contact.name}</h2>
          <p className="text-sm text-slate-400 font-mono-tabular mt-1">
            {contact.username}
          </p>
        </div>

        {videoEnabled && (
          <div className="w-36 h-48 rounded-2xl overflow-hidden border border-white/15 bg-slate-900 shadow-2xl sm:absolute sm:bottom-4 sm:left-4">
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center justify-center gap-4 pb-6">
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label="كتم الميكروفون"
          className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
            muted ? "bg-white text-slate-900" : "bg-white/10 text-white hover:bg-white/20"
          }`}
        >
          {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <button
          type="button"
          onClick={() => setVideoEnabled((v) => !v)}
          aria-label="تبديل الكاميرا"
          className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
            !videoEnabled
              ? "bg-white/10 text-slate-300"
              : "bg-sky-600 text-white hover:bg-sky-500"
          }`}
        >
          {videoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </button>

        <button
          type="button"
          onClick={() => setSpeaker((s) => !s)}
          aria-label="مكبر الصوت"
          className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
            speaker ? "bg-white/20 text-white" : "bg-white/10 text-slate-400"
          }`}
        >
          <Volume2 className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onEndCall(Math.max(1, seconds))}
          aria-label="إنهاء المكالمة"
          className="w-16 h-14 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center transition-colors shadow-lg shadow-rose-600/30"
        >
          <PhoneOff className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
