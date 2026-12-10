/**
 * 比特电台: an original, generative 8-bit music engine built on the Web Audio API.
 *
 * No audio files are shipped. Each track is a small recipe (tempo, key, chord loop, lead
 * waveform and a seed); melodies are generated deterministically from the seed, so every track
 * is original and sounds the same on every visit. Loaded lazily on the first press of play.
 */

export interface ChipTrack {
  id: string;
  name: string;
  mood: string;
  bpm: number;
  /** MIDI note of the key's tonic in the lead octave. */
  root: number;
  /** Scale degrees in semitones used for passing notes. */
  scale: readonly number[];
  /** One chord per bar, as semitone offsets from the root. */
  chords: readonly (readonly number[])[];
  lead: OscillatorType;
  arp: boolean;
  swing: number;
  seed: number;
}

const major = [0, 2, 4, 5, 7, 9, 11] as const;
const minor = [0, 2, 3, 5, 7, 8, 10] as const;

export const tracks: readonly ChipTrack[] = [
  {
    id: "dawn",
    name: "小屋晨光",
    mood: "清晨 · 轻快",
    bpm: 108,
    root: 72,
    scale: major,
    chords: [
      [0, 4, 7],
      [-3, 0, 4],
      [-7, -3, 0],
      [-5, -1, 2],
    ],
    lead: "square",
    arp: false,
    swing: 0,
    seed: 20261210,
  },
  {
    id: "terminal",
    name: "深夜终端",
    mood: "夜晚 · 专注",
    bpm: 92,
    root: 69,
    scale: minor,
    chords: [
      [0, 3, 7],
      [-4, 0, 3],
      [-9, -5, -2],
      [-2, 2, 5],
    ],
    lead: "triangle",
    arp: true,
    swing: 0.12,
    seed: 4242,
  },
  {
    id: "deploy",
    name: "部署成功",
    mood: "热血 · 冲刺",
    bpm: 132,
    root: 74,
    scale: major,
    chords: [
      [0, 4, 7],
      [-5, -1, 2],
      [-3, 0, 4],
      [-7, -3, 0],
    ],
    lead: "square",
    arp: true,
    swing: 0,
    seed: 777,
  },
  {
    id: "rain",
    name: "雨天读文档",
    mood: "慵懒 · 放松",
    bpm: 80,
    root: 67,
    scale: major,
    chords: [
      [0, 4, 7, 11],
      [-3, 0, 4, 7],
      [2, 5, 9, 12],
      [-5, -1, 2, 5],
    ],
    lead: "sine",
    arp: true,
    swing: 0.18,
    seed: 31415,
  },
];

const stepsPerBar = 16;

function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lead line for one pass of the chord loop: a MIDI note or null for each 16th step. */
function composeLead(track: ChipTrack, variation: number): (number | null)[][] {
  const next = random(track.seed + variation * 9973);
  let previous = track.root;
  return track.chords.map((chord, bar) => {
    const steps: (number | null)[] = Array.from({ length: stepsPerBar }, () => null);
    const cadence = bar === track.chords.length - 1;
    for (let step = 0; step < stepsPerBar; step += 2) {
      const strong = step % 4 === 0;
      if (step > 0 && next() < (strong ? 0.12 : 0.34)) continue;
      let note: number;
      if (strong || next() < 0.55) {
        const tone = chord[Math.floor(next() * chord.length)]!;
        const options = [tone, tone + 12].map((offset) => track.root + offset);
        note = options.reduce((best, option) =>
          Math.abs(option - previous) < Math.abs(best - previous) ? option : best,
        );
      } else {
        const degree = track.scale[Math.floor(next() * track.scale.length)]!;
        note =
          track.root + degree + (previous - track.root > 9 ? 0 : 12 * Math.round(next() - 0.3));
      }
      if (cadence && step >= 12) note = track.root + chord[0]!;
      steps[step] = note;
      if (!strong && next() < 0.2 && step + 1 < stepsPerBar) {
        steps[step + 1] = note + (next() < 0.5 ? 2 : -1);
      }
      previous = note;
    }
    return steps;
  });
}

const frequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export interface PlayerState {
  playing: boolean;
  track: ChipTrack;
  index: number;
  volume: number;
}

export class ChipPlayer {
  #context: AudioContext | null = null;
  #master: GainNode | null = null;
  #noise: AudioBuffer | null = null;
  #timer = 0;
  #nextTime = 0;
  #step = 0;
  #loop = 0;
  #lead: (number | null)[][] = [];
  #listeners = new Set<(state: PlayerState) => void>();
  index = 0;
  volume = 0.5;
  playing = false;

  get track() {
    return tracks[this.index]!;
  }

  subscribe(listener: (state: PlayerState) => void) {
    this.#listeners.add(listener);
    listener(this.#state());
    return () => this.#listeners.delete(listener);
  }

  #state(): PlayerState {
    return { playing: this.playing, track: this.track, index: this.index, volume: this.volume };
  }

  #emit() {
    for (const listener of this.#listeners) listener(this.#state());
  }

  #ensure() {
    if (this.#context) return this.#context;
    const context = new AudioContext();
    const master = context.createGain();
    master.gain.value = this.volume * 0.3;
    const compressor = context.createDynamicsCompressor();
    master.connect(compressor).connect(context.destination);
    const noise = context.createBuffer(1, context.sampleRate * 0.5, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let index = 0; index < data.length; index += 1) data[index] = Math.random() * 2 - 1;
    this.#context = context;
    this.#master = master;
    this.#noise = noise;
    return context;
  }

  async play() {
    const context = this.#ensure();
    await context.resume();
    if (this.playing) return;
    this.playing = true;
    this.#step = 0;
    this.#loop = 0;
    this.#lead = composeLead(this.track, 0);
    this.#nextTime = context.currentTime + 0.08;
    this.#timer = window.setInterval(() => this.#schedule(), 25);
    this.#emit();
  }

  pause() {
    if (!this.playing) return;
    this.playing = false;
    window.clearInterval(this.#timer);
    const context = this.#context;
    if (context && this.#master) {
      const now = context.currentTime;
      this.#master.gain.setTargetAtTime(0, now, 0.03);
      window.setTimeout(() => {
        if (!this.playing && this.#master && this.#context) {
          void this.#context.suspend();
          this.#master.gain.value = this.volume * 0.3;
        }
      }, 200);
    }
    this.#emit();
  }

  toggle() {
    if (this.playing) this.pause();
    else void this.play();
  }

  select(index: number) {
    const wasPlaying = this.playing;
    if (wasPlaying) {
      this.playing = false;
      window.clearInterval(this.#timer);
    }
    this.index = (index + tracks.length) % tracks.length;
    if (wasPlaying) void this.play();
    else this.#emit();
  }

  next() {
    this.select(this.index + 1);
  }

  setVolume(volume: number) {
    this.volume = Math.min(1, Math.max(0, volume));
    if (this.#master && this.#context) {
      this.#master.gain.setTargetAtTime(this.volume * 0.3, this.#context.currentTime, 0.02);
    }
    this.#emit();
  }

  #schedule() {
    const context = this.#context;
    if (!context) return;
    const sixteenth = 60 / this.track.bpm / 4;
    while (this.#nextTime < context.currentTime + 0.12) {
      const swing = this.#step % 2 === 1 ? sixteenth * this.track.swing : 0;
      this.#playStep(this.#nextTime + swing, sixteenth);
      this.#nextTime += sixteenth;
      this.#step += 1;
      const loopLength = stepsPerBar * this.track.chords.length;
      if (this.#step % loopLength === 0) {
        this.#loop += 1;
        // Alternate between the theme and a variation so a loop does not grow stale.
        this.#lead = composeLead(this.track, this.#loop % 2);
      }
    }
  }

  #playStep(time: number, sixteenth: number) {
    const track = this.track;
    const bar = Math.floor(this.#step / stepsPerBar) % track.chords.length;
    const step = this.#step % stepsPerBar;
    const chord = track.chords[bar]!;

    if (step % 8 === 0) this.#kick(time);
    if (step % 8 === 4) this.#snare(time);
    if (step % 2 === 0) this.#hat(time, step % 4 === 2 ? 0.09 : 0.04);

    if (step % 4 === 0) {
      const bassNote = track.root - 24 + (step === 8 ? chord[0]! + 7 : chord[0]!);
      this.#tone(time, frequency(bassNote), sixteenth * 3.2, "triangle", 0.55);
    }

    if (track.arp && step % 2 === 1) {
      const tone = chord[Math.floor(step / 2) % chord.length]!;
      this.#tone(time, frequency(track.root - 12 + tone), sixteenth * 0.9, "square", 0.06);
    }

    const note = this.#lead[bar]?.[step];
    if (note != null) {
      this.#tone(
        time,
        frequency(note),
        sixteenth * 1.8,
        track.lead,
        track.lead === "square" ? 0.16 : 0.3,
      );
    }
  }

  #tone(time: number, hz: number, length: number, type: OscillatorType, level: number) {
    const context = this.#context!;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(hz, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(level, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(level * 0.6, time + length * 0.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
    oscillator.connect(gain).connect(this.#master!);
    oscillator.start(time);
    oscillator.stop(time + length + 0.02);
  }

  #kick(time: number) {
    const context = this.#context!;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.setValueAtTime(140, time);
    oscillator.frequency.exponentialRampToValueAtTime(42, time + 0.12);
    gain.gain.setValueAtTime(0.7, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);
    oscillator.connect(gain).connect(this.#master!);
    oscillator.start(time);
    oscillator.stop(time + 0.18);
  }

  #noiseHit(time: number, length: number, level: number, highpass: number) {
    const context = this.#context!;
    const source = context.createBufferSource();
    source.buffer = this.#noise;
    const filter = context.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = highpass;
    const gain = context.createGain();
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
    source.connect(filter).connect(gain).connect(this.#master!);
    source.start(time);
    source.stop(time + length + 0.02);
  }

  #snare(time: number) {
    this.#noiseHit(time, 0.14, 0.32, 1400);
  }

  #hat(time: number, level: number) {
    this.#noiseHit(time, 0.035, level, 7000);
  }
}
