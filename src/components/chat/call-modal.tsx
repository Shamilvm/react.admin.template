import * as React from "react";
import { createPortal } from "react-dom";
import { Lock, Mic, MicOff, PhoneOff, Video, VideoOff, Volume2, VolumeX } from "lucide-react";
import { useT } from "@/i18n";
import type { Conversation } from "@/lib/mock/chat";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { ConversationAvatar, UserAvatar } from "./chat-avatar";
import { formatDuration, toneGradient } from "./format";
import { conversationTitle } from "./helpers";

type Phase = "calling" | "ringing" | "connected" | "ended";

export interface CallModalProps {
  conversation: Conversation;
  kind: "voice" | "video";
  onClose: () => void;
}

function ControlButton({ label, active, danger, onClick, children }: {
  label: string;
  active?: boolean;
  danger?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={danger ? undefined : active}
      className={cn(
        "flex items-center justify-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 active:scale-95 [&_svg]:size-5",
        danger
          ? "size-14 bg-destructive text-destructive-foreground shadow-lg hover:bg-destructive/90"
          : active
            ? "size-12 bg-white text-slate-900"
            : "size-12 bg-white/15 text-white hover:bg-white/25",
      )}
    >
      {children}
    </button>
  );
}

export function CallModal({ conversation, kind, onClose }: CallModalProps) {
  const t = useT();
  const me = useAuthStore((s) => s.user);
  const [phase, setPhase] = React.useState<Phase>("calling");
  const [seconds, setSeconds] = React.useState(0);
  const [muted, setMuted] = React.useState(false);
  const [cameraOff, setCameraOff] = React.useState(kind === "voice");
  const [speaker, setSpeaker] = React.useState(kind === "video");
  const video = kind === "video";

  React.useEffect(() => {
    const ring = window.setTimeout(() => setPhase("ringing"), 1200);
    const connect = window.setTimeout(() => setPhase("connected"), 3200);
    return () => {
      window.clearTimeout(ring);
      window.clearTimeout(connect);
    };
  }, []);

  React.useEffect(() => {
    if (phase !== "connected") return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  React.useEffect(() => {
    if (phase !== "ended") return;
    const id = window.setTimeout(onClose, 1100);
    return () => window.clearTimeout(id);
  }, [phase, onClose]);

  const end = React.useCallback(() => setPhase("ended"), []);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") end();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [end]);

  const status =
    phase === "calling"
      ? t("chat.call.calling")
      : phase === "ringing"
        ? t("chat.call.ringing")
        : phase === "ended"
          ? t("chat.call.ended")
          : formatDuration(seconds);
  const showRemoteVideo = video && phase === "connected";

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-0 backdrop-blur-md animate-fade-in sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={video ? t("chat.call.video") : t("chat.call.voice")}
        className="relative flex h-full w-full flex-col items-center overflow-hidden bg-slate-900 text-white shadow-overlay sm:h-[min(40rem,90dvh)] sm:max-w-md sm:rounded-3xl"
      >
        <div
          className={cn("absolute inset-0 transition-opacity duration-700", showRemoteVideo ? "opacity-90" : "opacity-60")}
          style={{
            background:
              conversation.kind === "group"
                ? toneGradient(conversation.tone ?? 0)
                : "linear-gradient(160deg, hsl(var(--primary)), hsl(var(--primary) / 0.35) 55%, rgb(15 23 42))",
          }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/60" aria-hidden="true" />

        {video && (
          <div className="absolute end-4 top-16 z-10 flex h-36 w-24 flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border border-white/20 bg-slate-800/80 shadow-lg backdrop-blur">
            {cameraOff ? (
              <>
                <VideoOff className="size-5 text-white/70" />
                <span className="px-1 text-center text-[10px] text-white/70">{t("chat.call.cameraDisabled")}</span>
              </>
            ) : (
              <>
                <UserAvatar name={me?.name ?? t("chat.call.self")} src={me?.avatarUrl} size="lg" presence={null} />
                <span className="text-[10px] text-white/80">{t("chat.call.self")}</span>
              </>
            )}
          </div>
        )}

        <p className="relative mt-6 flex items-center gap-1.5 text-xs text-white/70">
          <Lock className="size-3" />
          {t("chat.call.encrypted")}
        </p>

        <div className="relative flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="relative">
            {(phase === "calling" || phase === "ringing") && (
              <>
                <span className="absolute inset-0 animate-ping rounded-full bg-white/20" />
                <span className="absolute -inset-4 animate-pulse rounded-full bg-white/10" />
              </>
            )}
            <ConversationAvatar conversation={conversation} size="3xl" showPresence={false} className="relative rounded-full ring-4 ring-white/20" />
          </div>
          <h2 className="mt-8 text-2xl font-semibold">{conversationTitle(conversation)}</h2>
          <p className={cn("numeric mt-1 text-sm", phase === "ended" ? "text-red-300" : "text-white/80")} aria-live="polite">
            {status}
          </p>
        </div>

        <div className="relative mb-10 flex items-center justify-center gap-4 sm:mb-8">
          <ControlButton label={muted ? t("chat.call.unmute") : t("chat.call.mute")} active={muted} onClick={() => setMuted((m) => !m)}>
            {muted ? <MicOff /> : <Mic />}
          </ControlButton>
          {video && (
            <ControlButton label={cameraOff ? t("chat.call.cameraOn") : t("chat.call.cameraOff")} active={cameraOff} onClick={() => setCameraOff((c) => !c)}>
              {cameraOff ? <VideoOff /> : <Video />}
            </ControlButton>
          )}
          <ControlButton label={speaker ? t("chat.call.speakerOff") : t("chat.call.speakerOn")} active={speaker} onClick={() => setSpeaker((s) => !s)}>
            {speaker ? <Volume2 /> : <VolumeX />}
          </ControlButton>
          <ControlButton label={t("chat.call.end")} danger onClick={end}>
            <PhoneOff />
          </ControlButton>
        </div>
      </div>
    </div>,
    document.body,
  );
}
