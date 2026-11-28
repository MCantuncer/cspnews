/**
 * Plays exact slices of a 30-second preview, down to 0.1 s (docs/song-game.md, "Clips").
 *
 * The preview is fetched and decoded once with Web Audio, so a clip starts and stops on the
 * sample: `AudioBufferSourceNode.start(when, offset, duration)` is exact, where an <audio>
 * element paused by a timer drifts by tens of milliseconds, which is most of a 0.1 s clip. Short
 * fades (4 ms) keep the cut from clicking. If the preview cannot be read by script (no CORS), it
 * falls back to an <audio> element stopped by watching its clock on every frame.
 */

export interface Clip {
  /** Plays `seconds` from `from` (seconds into the preview). `onTick` gets 0..1 while it plays. */
  play(from: number, seconds: number, onTick: (done: number) => void, onEnd: () => void): void;
  stop(): void;
  /**
   * Lets the clip that is playing run on to `seconds` in all, without a break (a skip or a wrong
   * guess while it plays). False when nothing is playing.
   */
  extend(seconds: number): boolean;
  readonly ready: Promise<void>;
  /**
   * The loudness of the clip window as `bars` values from 0 to 1, bar i covering the time from
   * `(i / bars)² · seconds` to `((i + 1) / bars)² · seconds` after `from` (the clip bar's
   * square-root scale). Undefined until decoded, or when the fallback element plays.
   */
  levels(from: number, seconds: number, bars: number): number[] | undefined;
}

const FADE = 0.004;

type AudioContextClass = typeof AudioContext;

function audioContextClass(): AudioContextClass | undefined {
  const scope = window as unknown as {
    AudioContext?: AudioContextClass;
    webkitAudioContext?: AudioContextClass;
  };
  return scope.AudioContext ?? scope.webkitAudioContext;
}

let sharedContext: AudioContext | undefined;
function context(): AudioContext | undefined {
  const Context = audioContextClass();
  if (!Context) return undefined;
  sharedContext ??= new Context();
  return sharedContext;
}

/** A clip player for one preview. Decoding starts at once; `ready` settles when it can play. */
export function loadClip(url: string): Clip {
  let buffer: AudioBuffer | undefined;
  let element: HTMLAudioElement | undefined;
  let stopCurrent: (() => void) | undefined;
  let extendCurrent: ((seconds: number) => void) | undefined;

  const ready = (async () => {
    const ctx = context();
    if (ctx) {
      try {
        const response = await fetch(url, { mode: 'cors' });
        if (!response.ok) throw new Error(String(response.status));
        const data = await response.arrayBuffer();
        buffer = await new Promise<AudioBuffer>((done, fail) => {
          // The callback form, for older Safari, which returns no promise.
          const pending = ctx.decodeAudioData(data, done, fail) as Promise<AudioBuffer> | undefined;
          pending?.catch(fail);
        });
        return;
      } catch {
        // Fall through to the element.
      }
    }
    const audio = new Audio();
    audio.preload = 'auto';
    audio.src = url;
    element = audio;
    await new Promise<void>((done, fail) => {
      if (audio.readyState >= 3) {
        done();
        return;
      }
      audio.addEventListener(
        'canplay',
        () => {
          done();
        },
        { once: true },
      );
      audio.addEventListener(
        'error',
        () => {
          fail(new Error('preview did not load'));
        },
        { once: true },
      );
      audio.load();
    });
  })();

  function playBuffer(
    ctx: AudioContext,
    audio: AudioBuffer,
    from: number,
    seconds: number,
    onTick: (done: number) => void,
    onEnd: () => void,
  ): void {
    let length = Math.max(0.02, Math.min(seconds, audio.duration - from));
    const at = ctx.currentTime + 0.02;
    let frame = 0;
    let over = false;
    let source: AudioBufferSourceNode;
    let gain: GainNode;

    /** One stretch of sound from `start` (context time) to the clip's end, faded at both ends. */
    const sound = (start: number, fadeIn: boolean) => {
      const node = ctx.createBufferSource();
      node.buffer = audio;
      const level = ctx.createGain();
      node.connect(level).connect(ctx.destination);
      const end = at + length;
      if (fadeIn) {
        level.gain.setValueAtTime(0, start);
        level.gain.linearRampToValueAtTime(1, start + FADE);
      } else {
        level.gain.setValueAtTime(1, start);
      }
      level.gain.setValueAtTime(1, end - FADE);
      level.gain.linearRampToValueAtTime(0, end);
      node.start(start, from + (start - at), end - start);
      node.onended = () => {
        if (node === source) finish();
      };
      source = node;
      gain = level;
    };

    const tick = () => {
      onTick(Math.min(1, Math.max(0, (ctx.currentTime - at) / length)));
      if (!over) frame = requestAnimationFrame(tick);
    };
    const finish = () => {
      if (over) return;
      over = true;
      cancelAnimationFrame(frame);
      stopCurrent = undefined;
      extendCurrent = undefined;
      onTick(1);
      onEnd();
    };
    sound(at, true);
    stopCurrent = () => {
      try {
        source.stop();
      } catch {
        // Already stopped.
      }
      finish();
    };
    // Run on: the old stretch fades out over 4 ms while a new one carries on from the same spot.
    extendCurrent = (more) => {
      const next = Math.max(0.02, Math.min(more, audio.duration - from));
      if (next <= length) return;
      const swap = Math.max(ctx.currentTime + 0.01, at);
      if (swap >= at + length - FADE) return;
      const old = source;
      const oldGain = gain;
      oldGain.gain.cancelScheduledValues(swap);
      oldGain.gain.setValueAtTime(1, swap);
      oldGain.gain.linearRampToValueAtTime(0, swap + FADE);
      old.stop(swap + FADE);
      length = next;
      sound(swap, false);
    };
    frame = requestAnimationFrame(tick);
  }

  function playElement(
    audio: HTMLAudioElement,
    from: number,
    seconds: number,
    onTick: (done: number) => void,
    onEnd: () => void,
  ): void {
    let frame = 0;
    let over = false;
    let startedAt = 0;
    let limit = seconds;
    const finish = () => {
      if (over) return;
      over = true;
      audio.pause();
      cancelAnimationFrame(frame);
      stopCurrent = undefined;
      extendCurrent = undefined;
      onTick(1);
      onEnd();
    };
    const tick = () => {
      // The element's clock moves in steps on some browsers; the wall clock keeps short clips short.
      const byClock = audio.currentTime - from;
      const byWall = startedAt ? (performance.now() - startedAt) / 1000 : 0;
      const heard = Math.max(byClock, byWall);
      onTick(Math.min(1, heard / limit));
      if (heard >= limit) finish();
      else frame = requestAnimationFrame(tick);
    };
    audio.currentTime = from;
    audio.addEventListener('playing', () => (startedAt = performance.now()), { once: true });
    stopCurrent = finish;
    extendCurrent = (more) => {
      limit = Math.max(limit, more);
    };
    audio.play().then(() => (frame = requestAnimationFrame(tick)), finish);
  }

  return {
    ready,
    play(from, seconds, onTick, onEnd) {
      stopCurrent?.();
      const ctx = sharedContext;
      if (buffer && ctx) {
        // Resuming must happen inside the tap, or mobile browsers keep the sound off.
        void ctx.resume();
        playBuffer(ctx, buffer, from, seconds, onTick, onEnd);
      } else if (element) {
        playElement(element, from, seconds, onTick, onEnd);
      } else {
        onEnd();
      }
    },
    stop() {
      stopCurrent?.();
    },
    extend(seconds) {
      if (!extendCurrent) return false;
      extendCurrent(seconds);
      return true;
    },
    levels(from, seconds, bars) {
      if (!buffer) return undefined;
      const data = buffer.getChannelData(0);
      const rate = buffer.sampleRate;
      const raw = Array.from({ length: bars }, (_, index) => {
        const begin = Math.floor((from + (index / bars) ** 2 * seconds) * rate);
        const end = Math.max(
          begin + 64,
          Math.floor((from + ((index + 1) / bars) ** 2 * seconds) * rate),
        );
        let sum = 0;
        let count = 0;
        // Every few samples is plenty for a picture of loudness.
        for (let at = begin; at < Math.min(end, data.length); at += 8) {
          const value = data[at] ?? 0;
          sum += value * value;
          count += 1;
        }
        return count ? Math.sqrt(sum / count) : 0;
      });
      const loudest = Math.max(...raw, 1e-6);
      return raw.map((value) => value / loudest);
    },
  };
}
