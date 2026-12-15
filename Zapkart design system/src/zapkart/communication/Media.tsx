import { useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Mic, MicOff, Pause, PhoneOff, Play, Video, VideoOff } from 'lucide-react';
import { cx, useControllable } from '../core/utils';
import { Avatar } from '../primitives/Avatar';
import { Button } from '../primitives/Button';

/* Audio ------------------------------------------------------------------- */

const SAMPLE_PEAKS = [30, 55, 80, 45, 70, 95, 60, 40, 75, 50, 85, 35, 65, 90, 55, 30, 70, 45, 60, 40, 80, 50, 35, 25];

function clock(s: number): string {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}

export interface AudioPlayerProps extends HTMLAttributes<HTMLDivElement> {
  /** Audio file URL. Without it the player simulates playback (for previews and docs). */
  src?: string;
  /** Length in seconds. Read from the file when `src` is set. */
  duration?: number;
  /** Waveform bar heights, 0–100. */
  peaks?: number[];
  /** Start position in seconds. */
  defaultTime?: number;
  /** Accessible name, e.g. "Voice message from Maria Delgado". */
  label?: string;
  onPlayChange?: (playing: boolean) => void;
}

/** Voice message / dictation player: play button, waveform you can scrub, and elapsed / total time. */
export function AudioPlayer({
  src, duration: durationProp = 12, peaks = SAMPLE_PEAKS, defaultTime = 0, label = 'Voice message', onPlayChange, className, ...rest
}: AudioPlayerProps) {
  const audio = useRef<HTMLAudioElement>(null);
  const [duration, setDuration] = useState(durationProp);
  const [time, setTime] = useState(defaultTime);
  const [playing, setPlaying] = useState(false);

  const setPlay = (next: boolean) => {
    setPlaying(next);
    onPlayChange?.(next);
    const el = audio.current;
    if (el) {
      if (next) void el.play();
      else el.pause();
    }
  };

  // Simulated playback when there is no file.
  useEffect(() => {
    if (src || !playing) return;
    const id = window.setInterval(() => setTime((t) => Math.min(t + 0.25, duration)), 250);
    return () => window.clearInterval(id);
  }, [src, playing, duration]);

  useEffect(() => {
    if (src || !playing || time < duration) return;
    setPlaying(false);
    setTime(0);
    onPlayChange?.(false);
  }, [src, playing, time, duration, onPlayChange]);

  const seek = (s: number) => {
    const next = Math.min(Math.max(0, s), duration);
    setTime(next);
    if (audio.current) audio.current.currentTime = next;
  };

  const onWaveDown = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    seek(((e.clientX - box.left) / box.width) * duration);
  };
  const onWaveKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (step) {
      e.preventDefault();
      seek(time + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      seek(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      seek(duration);
    }
  };

  const played = Math.round((time / (duration || 1)) * peaks.length);

  return (
    <div className={cx('mn-audio', className)} role="group" aria-label={label} {...rest}>
      {src && (
        <audio
          ref={audio}
          src={src}
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || durationProp)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onEnded={() => {
            setPlaying(false);
            onPlayChange?.(false);
          }}
        />
      )}
      <Button
        variant="primary"
        size="sm"
        iconOnly
        icon={playing ? Pause : Play}
        aria-label={playing ? 'Pause' : 'Play'}
        onClick={() => setPlay(!playing)}
      />
      <div
        className="mn-wave"
        role="slider"
        tabIndex={0}
        aria-label="Seek"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(time)}
        aria-valuetext={`${clock(time)} of ${clock(duration)}`}
        onPointerDown={onWaveDown}
        onKeyDown={onWaveKey}
      >
        {peaks.map((h, i) => (
          <i key={i} className={cx(i < played && 'is-played')} style={{ '--h': `${h}%` } as CSSProperties} />
        ))}
      </div>
      <span>
        {clock(time)} / {clock(duration)}
      </span>
    </div>
  );
}

/* Video ------------------------------------------------------------------- */

export interface VideoTileProps extends HTMLAttributes<HTMLDivElement> {
  /** The remote participant's full name. */
  name: string;
  /** The remote participant has muted their microphone. */
  muted?: boolean;
  /** Show the self-view inset. Pass a node (e.g. your own <video>) to fill it. Default true. */
  selfView?: boolean | ReactNode;
  /** Your camera is off: the self-view shows an icon instead. */
  selfCameraOff?: boolean;
  /** The remote video (e.g. a <video> element). Without it the participant's portrait shows. */
  children?: ReactNode;
}

/** A video-call tile: remote video (or portrait), name tag with mic state and a self-view inset. */
export function VideoTile({ name, muted, selfView = true, selfCameraOff, className, children, ...rest }: VideoTileProps) {
  const MicIcon = muted ? MicOff : Mic;
  return (
    <div className={cx('mn-video', className)} role="group" aria-label={`Video call with ${name}`} {...rest}>
      {children ?? <Avatar name={name} size="2xl" />}
      {selfView && (
        <span className="mn-video-self" role="img" aria-label={selfCameraOff ? 'Your camera is off' : 'Your camera'}>
          {selfView === true ? selfCameraOff && <VideoOff aria-hidden /> : selfView}
        </span>
      )}
      <span className="mn-video-name">
        <MicIcon role="img" aria-label={muted ? 'Muted' : 'Microphone on'} />
        {name}
      </span>
    </div>
  );
}

export interface VideoCallProps extends Omit<VideoTileProps, 'selfCameraOff'> {
  /** Your microphone. Controlled with onMicChange, or uncontrolled via defaultMicOn. */
  micOn?: boolean;
  defaultMicOn?: boolean;
  onMicChange?: (on: boolean) => void;
  cameraOn?: boolean;
  defaultCameraOn?: boolean;
  onCameraChange?: (on: boolean) => void;
  onEnd?: () => void;
  /** Extra control buttons (share screen, chat) between camera and end call. */
  controls?: ReactNode;
}

/** A video tile with mic, camera and end-call controls underneath. */
export function VideoCall({
  micOn, defaultMicOn = true, onMicChange, cameraOn, defaultCameraOn = true, onCameraChange, onEnd, controls,
  className, style, ...tile
}: VideoCallProps) {
  const [mic, setMic] = useControllable(micOn, defaultMicOn, onMicChange);
  const [cam, setCam] = useControllable(cameraOn, defaultCameraOn, onCameraChange);
  return (
    <div className={cx('mn-video-call', className)} style={style}>
      <VideoTile {...tile} selfCameraOff={!cam} />
      <div className="mn-video-controls">
        <Button iconOnly icon={mic ? Mic : MicOff} aria-label={mic ? 'Mute' : 'Unmute'} aria-pressed={!mic} onClick={() => setMic(!mic)} />
        <Button iconOnly icon={cam ? Video : VideoOff} aria-label={cam ? 'Turn camera off' : 'Turn camera on'} aria-pressed={!cam} onClick={() => setCam(!cam)} />
        {controls}
        <Button variant="danger" iconOnly icon={PhoneOff} aria-label="End call" onClick={onEnd} />
      </div>
    </div>
  );
}
