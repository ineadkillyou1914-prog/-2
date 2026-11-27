import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const PLAYBACK_SPEEDS = [1, 1.25, 1.5, 2, 0.75] as const;

function formatAudioClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const WAVE_HEIGHTS = [35, 62, 48, 88, 70, 42, 95, 65, 52, 82, 46, 74, 90, 58, 40, 78, 64, 50];

interface VoiceMessagePlayerProps {
  url: string;
  durationSec?: number;
  isMe?: boolean;
}

export const VoiceMessagePlayer: React.FC<VoiceMessagePlayerProps> = ({
  url,
  durationSec = 4,
  isMe = false,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const simTimerRef = useRef<number | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);

  const hasRealAudio = Boolean(url && url !== "#voice-note");

  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(Math.max(1, durationSec));
  const [showSpeedBar, setShowSpeedBar] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = speed;
  }, [speed]);

  useEffect(() => {
    return () => {
      if (simTimerRef.current !== null) window.clearInterval(simTimerRef.current);
      if (longPressTimerRef.current !== null) window.clearTimeout(longPressTimerRef.current);
      audioRef.current?.pause();
    };
  }, []);

  // Fallback progress simulation when audio URL is a simulated placeholder (#voice-note)
  useEffect(() => {
    if (hasRealAudio || !isPlaying) {
      if (simTimerRef.current !== null) {
        window.clearInterval(simTimerRef.current);
        simTimerRef.current = null;
      }
      return;
    }

    simTimerRef.current = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.1 * speed;
        if (next >= totalDuration) {
          setIsPlaying(false);
          return 0;
        }
        return next;
      });
    }, 100);

    return () => {
      if (simTimerRef.current !== null) {
        window.clearInterval(simTimerRef.current);
        simTimerRef.current = null;
      }
    };
  }, [hasRealAudio, isPlaying, speed, totalDuration]);

  const togglePlay = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }

    if (!hasRealAudio) {
      setIsPlaying((v) => !v);
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;
    try {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        audio.playbackRate = speed;
        await audio.play();
        setIsPlaying(true);
      }
    } catch {
      setIsPlaying((v) => !v);
    }
  };

  const handleSeek = (ratio: number) => {
    const target = Math.max(0, Math.min(totalDuration, ratio * totalDuration));
    setCurrentTime(target);
    if (audioRef.current && hasRealAudio && Number.isFinite(audioRef.current.duration)) {
      audioRef.current.currentTime = target;
    }
  };

  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const startLongPress = (e: React.PointerEvent) => {
    e.stopPropagation();
    clearLongPress();
    longPressTriggeredRef.current = false;
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      setShowSpeedBar(true);
    }, 360);
  };

  const cycleSpeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    const idx = PLAYBACK_SPEEDS.indexOf(speed as (typeof PLAYBACK_SPEEDS)[number]);
    const next = PLAYBACK_SPEEDS[(idx + 1) % PLAYBACK_SPEEDS.length];
    setSpeed(next);
  };

  const progressRatio = totalDuration > 0 ? Math.min(1, currentTime / totalDuration) : 0;

  return (
    <div
      onPointerDown={startLongPress}
      onPointerUp={clearLongPress}
      onPointerLeave={clearLongPress}
      onPointerCancel={clearLongPress}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setShowSpeedBar((v) => !v);
      }}
      onClick={(e) => e.stopPropagation()}
      className="relative flex flex-col gap-1.5 min-w-[215px] max-w-[260px] py-1 select-none"
    >
      {hasRealAudio && (
        <audio
          ref={audioRef}
          src={url}
          preload="metadata"
          onLoadedMetadata={() => {
            if (
              audioRef.current &&
              Number.isFinite(audioRef.current.duration) &&
              audioRef.current.duration > 0
            ) {
              setTotalDuration(audioRef.current.duration);
            }
          }}
          onTimeUpdate={() => {
            if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
          }}
          onEnded={() => {
            setIsPlaying(false);
            setCurrentTime(0);
          }}
        />
      )}

      {/* Long-Press Playback Speed Selector */}
      {showSpeedBar && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-between gap-1 p-1 rounded-xl bg-slate-950/90 text-white border border-white/15 shadow-lg"
        >
          <span className="text-[10px] text-slate-300 px-1.5 whitespace-nowrap">
            السرعة:
          </span>
          <div className="flex items-center gap-0.5">
            {PLAYBACK_SPEEDS.map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => {
                  setSpeed(sp);
                  setShowSpeedBar(false);
                }}
                className={`px-1.5 py-0.5 rounded-lg text-[10px] font-mono-tabular font-semibold transition-colors ${
                  speed === sp
                    ? "bg-sky-500 text-white"
                    : "text-slate-300 hover:bg-white/10"
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2.5">
        {/* Crisp Large Play / Pause Button */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "إيقاف الرسالة الصوتية" : "تشغيل الرسالة الصوتية"}
          className={`w-12 h-12 min-w-[48px] min-h-[48px] rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 shadow-sm ${
            isMe
              ? "bg-white/25 hover:bg-white/35 text-current"
              : "bg-sky-600 hover:bg-sky-500 text-white"
          }`}
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-5 h-5 fill-current translate-x-[1px]" />
          )}
        </button>

        {/* Interactive Waveform Bars */}
        <div className="flex-1 flex flex-col gap-1 min-w-0">
          <div
            onClick={(e) => {
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = (e.clientX - rect.left) / rect.width;
              handleSeek(ratio);
            }}
            className="h-6 flex items-center gap-[2.5px] cursor-pointer"
          >
            {WAVE_HEIGHTS.map((h, i) => {
              const barRatio = (i + 1) / WAVE_HEIGHTS.length;
              const active = barRatio <= progressRatio;
              return (
                <span
                  key={i}
                  style={{ height: `${h}%` }}
                  className={`flex-1 rounded-full transition-colors ${
                    active
                      ? isMe
                        ? "bg-white"
                        : "bg-sky-500"
                      : isMe
                      ? "bg-current opacity-30"
                      : "bg-slate-400/40"
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono-tabular opacity-80 leading-none">
            <span>
              {isPlaying || currentTime > 0
                ? `${formatAudioClock(currentTime)} / ${formatAudioClock(totalDuration)}`
                : formatAudioClock(totalDuration)}
            </span>

            <button
              type="button"
              onClick={cycleSpeed}
              onPointerDown={(e) => e.stopPropagation()}
              title="اضغط مطولاً على الرسالة الصوتية أو انقر لتغيير سرعة العرض"
              className={`px-1.5 py-0.5 rounded-md font-semibold transition-colors ${
                speed !== 1
                  ? "bg-sky-500 text-white opacity-100"
                  : isMe
                  ? "bg-black/20 hover:bg-black/30"
                  : "bg-slate-200 dark:bg-slate-800 hover:bg-sky-500/20"
              }`}
            >
              {speed}x
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
