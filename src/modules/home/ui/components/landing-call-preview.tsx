"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { useInView } from "framer-motion";
import { MicIcon, MicOffIcon, PhoneIcon, VideoIcon, VideoOffIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { CallCountdownDisplay } from "@/modules/call/ui/components/call-countdown";
import MatrixOrb from "@/modules/call/ui/components/matrix-orb";

import { landingScenes } from "./landing-scenes";

const phaseEnds = [1050, 3650, 4700, 7300, 8350, 12650] as const;
const sceneDuration = phaseEnds[phaseEnds.length - 1];

type Playback = { sceneIndex: number; elapsed: number };
type CameraRequest = { stream: MediaStream | null };

function stopCameraStream(stream: MediaStream | null | undefined) {
  stream?.getTracks().forEach((track) => track.stop());
}

const motionPreference = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const preference = window.matchMedia(motionPreference);
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

export function LandingCallPreview() {
  const preview = useRef<HTMLDivElement>(null);
  const inView = useInView(preview, { amount: 0.2 });
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(motionPreference).matches,
    () => false,
  );
  const [microphoneOn, setMicrophoneOn] = useState(true);
  const cameraRequest = useRef<CameraRequest | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraPending, setCameraPending] = useState(false);
  const [cameraUnavailable, setCameraUnavailable] = useState(false);
  const cameraOn = cameraStream !== null;
  const attachCamera = useCallback((video: HTMLVideoElement | null) => {
    if (video) video.srcObject = cameraStream;
  }, [cameraStream]);
  const [playback, setPlayback] = useState<Playback>({ sceneIndex: 0, elapsed: 0 });
  const scene = landingScenes[playback.sceneIndex];
  const lines = [scene.you, scene.them, scene.youAgain];
  const step = phaseEnds.findIndex((end) => playback.elapsed < end);
  const remaining = 30 * 60 - Math.floor(playback.elapsed / 1000);
  const animating = inView && !reducedMotion;
  const completedTurns = reducedMotion ? lines.length : Math.ceil(step / 2);
  const speaking = !reducedMotion && step % 2 === 0;
  const userSpeaking = speaking && completedTurns % 2 === 0;
  const counterpartSpeaking = speaking && !userSpeaking;

  const releaseCamera = useCallback(() => {
    const request = cameraRequest.current;
    cameraRequest.current = null;
    stopCameraStream(request?.stream);
  }, []);

  useEffect(() => releaseCamera, [releaseCamera]);

  const closeCamera = useCallback(() => {
    releaseCamera();
    setCameraStream(null);
    setCameraPending(false);
    setCameraUnavailable(false);
  }, [releaseCamera]);

  async function toggleCamera() {
    if (cameraRequest.current) {
      closeCamera();
      return;
    }

    const request: CameraRequest = { stream: null };
    cameraRequest.current = request;
    setCameraUnavailable(false);
    setCameraPending(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (cameraRequest.current !== request) {
        stopCameraStream(stream);
        return;
      }

      request.stream = stream;
      for (const track of stream.getVideoTracks()) {
        track.addEventListener("ended", () => {
          if (cameraRequest.current === request) closeCamera();
        }, { once: true });
      }
      setCameraStream(stream);
      setCameraPending(false);
    } catch {
      if (cameraRequest.current !== request) return;
      closeCamera();
      setCameraUnavailable(true);
    }
  }

  function selectScene(id: string) {
    const sceneIndex = landingScenes.findIndex((item) => item.id === id);
    if (sceneIndex < 0) return;
    setPlayback((current) => current.sceneIndex === sceneIndex ? current : { sceneIndex, elapsed: 0 });
  }

  useEffect(() => {
    if (!animating) return;

    const nextSecond = (Math.floor(playback.elapsed / 1000) + 1) * 1000;
    const nextTick = Math.min(phaseEnds[step], nextSecond);
    const timer = window.setTimeout(() => {
      setPlayback((current) => {
        if (current !== playback) return current;
        return nextTick === sceneDuration
          ? { sceneIndex: (current.sceneIndex + 1) % landingScenes.length, elapsed: 0 }
          : { ...current, elapsed: nextTick };
      });
    }, nextTick - playback.elapsed);
    return () => window.clearTimeout(timer);
  }, [animating, playback, step]);

  return (
    <section id="product" aria-label="Practice scenarios" className="landing-shell scroll-mt-24 pb-16 md:pb-20">
      <Tabs.Root value={scene.id} onValueChange={selectScene} activationMode="manual">
        <Tabs.List
          aria-label="Practice scenario"
          className="mx-auto flex w-fit max-w-full flex-wrap justify-center shadow-[inset_0_-1px_0_var(--wiora-rule)]"
        >
          {landingScenes.map((item) => (
            <Tabs.Trigger
              key={item.id}
              value={item.id}
              onClick={() => selectScene(item.id)}
              className="relative shrink-0 rounded-sm px-1.5 py-2.5 text-[11px] text-[var(--wiora-mute)] outline-offset-2 hover:text-[var(--wiora-ink)] focus-visible:outline-2 sm:px-3.5 sm:text-[13px] md:px-4 md:text-sm data-[state=active]:text-[var(--wiora-ink)] data-[state=active]:after:absolute data-[state=active]:after:inset-x-1.5 data-[state=active]:after:bottom-0 data-[state=active]:after:h-px data-[state=active]:after:bg-current sm:data-[state=active]:after:inset-x-3"
            >
              {item.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value={scene.id} className="mt-3 rounded-sm outline-offset-2 focus-visible:outline-2">
          <ol className="sr-only" aria-label={`${scene.title} example transcript`}>
            {lines.map((line, index) => (
              <li key={line}>{index === 1 ? scene.counterpart : "You"}: {line}</li>
            ))}
          </ol>
          <div
            ref={preview}
            className="landing-call-preview landing-fade-frame wiora-interview grid grid-rows-[auto_minmax(min-content,1fr)_auto] gap-y-5"
          >
            <header aria-hidden className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-white/55">Live session</p>
                <p className="mt-0.5 text-base font-medium tracking-tight md:text-lg">{scene.title}</p>
              </div>
              <div className="shrink-0">
                <CallCountdownDisplay minutes={Math.floor(remaining / 60)} seconds={remaining % 60} compact />
              </div>
            </header>

            <div aria-hidden className="grid grid-cols-2 items-center gap-x-4 gap-y-4 self-center lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,0.85fr)] lg:gap-x-8 lg:gap-y-3">
              <div className="flex min-w-0 flex-col items-center gap-2 lg:contents">
                <div className="relative mx-auto aspect-square w-full max-w-[5rem] sm:max-w-24 lg:max-w-72">
                  <MatrixOrb
                    state={userSpeaking ? "listening" : counterpartSpeaking ? "thinking" : "idle"}
                    paused={!animating}
                    size={288}
                    color="#f5f5f4"
                    className="absolute inset-0 [&_canvas]:max-h-full [&_canvas]:max-w-full"
                  />
                </div>
                <p className="text-center text-xs text-white/55 lg:hidden">{scene.counterpart}</p>
              </div>

              <div className="mx-auto flex w-full max-w-[5rem] flex-col items-center gap-2 sm:max-w-24 lg:col-start-3 lg:row-start-1 lg:max-w-40">
                <div className={cn(
                  "relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-[20px] border border-white/10 bg-black/30 text-xl font-medium tracking-tight transition-colors motion-reduce:transition-none lg:rounded-[24px] lg:text-2xl",
                  userSpeaking && "border-[#c4a07a]/60",
                )}>
                  {cameraOn ? (
                    <video ref={attachCamera} autoPlay muted playsInline className="absolute inset-0 size-full -scale-x-100 object-cover" />
                  ) : "Y"}
                  <span className="absolute bottom-2 left-2 flex size-5 items-center justify-center rounded-full border border-white/10 bg-black/50 lg:bottom-3 lg:left-3 lg:size-7">
                    {cameraOn ? <VideoIcon className="size-3 lg:size-3.5" /> : <VideoOffIcon className="size-3 lg:size-3.5" />}
                  </span>
                </div>
                <p className="text-xs text-white/55">You</p>
              </div>

              <ol className="col-span-2 row-start-2 mx-auto grid w-full max-w-xl gap-1 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:min-h-[14rem] lg:grid-rows-3">
                {lines.map((line, index) => {
                  const own = index !== 1;
                  const visible = index < completedTurns;
                  const isSpeaking = speaking && index === completedTurns;
                  return (
                    <li key={line} className={cn("relative flex", own ? "justify-end text-right" : "justify-start text-left")}>
                      <div
                        className={cn(
                          "w-fit max-w-[92%] py-1 sm:max-w-[85%]",
                          !visible && !isSpeaking && "invisible",
                        )}
                      >
                        <p className="text-[11px] tracking-wide text-white/55">{own ? "You" : scene.counterpart}</p>
                        <p
                          className={cn(
                            "mt-1.5 text-sm leading-relaxed md:text-[15px]",
                            !visible && "invisible",
                            visible && index === completedTurns - 1 && !reducedMotion && "landing-call-line",
                          )}
                        >
                          {line}
                        </p>
                        {isSpeaking && (
                          <span className={cn("absolute top-7 flex gap-1", own ? "right-0" : "left-0")}>
                            {[0, 140, 280].map((delay) => (
                              <span
                                key={delay}
                                className={cn("size-1.5 rounded-full bg-white/80", animating && "call-bubble-dot")}
                                style={{ animationDelay: `${delay}ms` }}
                              />
                            ))}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-full border border-white/12 bg-[#1a1a1a]/80 px-2 py-1.5">
                <button
                  type="button"
                  aria-label={microphoneOn ? "Mute preview microphone" : "Unmute preview microphone"}
                  aria-pressed={microphoneOn}
                  onClick={() => setMicrophoneOn((value) => !value)}
                  className="wiora-glass-control outline-offset-2 focus-visible:outline-2 focus-visible:outline-white"
                >
                  {microphoneOn ? <MicIcon aria-hidden className="size-4" /> : <MicOffIcon aria-hidden className="size-4" />}
                </button>
                <button
                  type="button"
                  aria-label={cameraPending ? "Cancel camera request" : cameraOn ? "Turn preview camera off" : "Turn preview camera on"}
                  aria-pressed={cameraOn}
                  onClick={toggleCamera}
                  className="wiora-glass-control outline-offset-2 focus-visible:outline-2 focus-visible:outline-white"
                >
                  {cameraOn ? <VideoIcon aria-hidden className="size-4" /> : <VideoOffIcon aria-hidden className="size-4" />}
                </button>
                <button
                  type="button"
                  aria-label="End call preview"
                  onClick={closeCamera}
                  className="flex size-10 items-center justify-center rounded-full bg-[#e11d48] transition-colors hover:bg-[#be123c] active:bg-[#9f1239] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <PhoneIcon aria-hidden className="size-4 rotate-[135deg]" />
                </button>
              </div>
              {cameraUnavailable && (
                <p role="status" className="text-center text-xs text-white/75">
                  Camera unavailable. Check your browser’s camera permissions and try again.
                </p>
              )}
            </div>
          </div>
        </Tabs.Content>
      </Tabs.Root>
    </section>
  );
}
