import { AudioState, RADIO_STATIONS, RadioStation } from '../types/game';

/**
 * CozyAudioEngine
 * Combines:
 * 1) Real free public Lo-Fi / Chill HTTPS radio streams with automatic seamless fallback
 * 2) Built-in Procedural Lo-Fi Chillhop Rhodes & Vinyl Synth engine (Web Audio API)
 * 3) Mixable procedural ambient soundscapes (Rain, Forest, Hearth, Ocean)
 * 4) Tactile speedcube click & solve harmonic chimes
 */
class CozyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  // Radio playback
  private audioEl: HTMLAudioElement | null = null;
  private streamFallbackTimer: number | null = null;
  private streamAttemptId = 0;
  private usingFallbackSynth = false;
  private radioGain: GainNode | null = null;
  private lofiLoopTimer: number | null = null;
  private lofiStep = 0;

  // Ambient generators
  private noiseBuffer: AudioBuffer | null = null;
  private rainGain: GainNode | null = null;
  private rainDropTimer: number | null = null;
  private forestGain: GainNode | null = null;
  private birdTimer: number | null = null;
  private hearthGain: GainNode | null = null;
  private crackleTimer: number | null = null;
  private oceanGain: GainNode | null = null;

  private state: AudioState = {
    radioPlaying: false,
    stationId: RADIO_STATIONS[0].id,
    radioVolume: 0.45,
    rainVolume: 0,
    forestVolume: 0,
    hearthVolume: 0,
    oceanVolume: 0,
    sfxEnabled: true,
  };

  private statusCallback: ((status: { usingFallback: boolean; streamState: 'idle' | 'loading' | 'live' | 'synth' }) => void) | null = null;

  public onStatusChange(cb: (status: { usingFallback: boolean; streamState: 'idle' | 'loading' | 'live' | 'synth' }) => void) {
    this.statusCallback = cb;
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.9;
      this.masterGain.connect(this.ctx.destination);

      this.radioGain = this.ctx.createGain();
      this.radioGain.gain.value = this.state.radioVolume;
      this.radioGain.connect(this.masterGain);

      this.noiseBuffer = this.createPinkNoiseBuffer(this.ctx, 4);
      this.initAmbientNodes();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  private initAmbientNodes() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;

    // 1. Rain: Soft band-passed pink noise + gentle droplets
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0;
    const rainSource = this.ctx.createBufferSource();
    rainSource.buffer = this.noiseBuffer;
    rainSource.loop = true;
    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1150;
    rainFilter.Q.value = 0.55;
    const rainLowpass = this.ctx.createBiquadFilter();
    rainLowpass.type = 'lowpass';
    rainLowpass.frequency.value = 3400;
    rainSource.connect(rainFilter);
    rainFilter.connect(rainLowpass);
    rainLowpass.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);
    rainSource.start();

    // 2. Forest wind: Low-passed gentle swaying breeze
    this.forestGain = this.ctx.createGain();
    this.forestGain.gain.value = 0;
    const windSource = this.ctx.createBufferSource();
    windSource.buffer = this.noiseBuffer;
    windSource.loop = true;
    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 420;
    windFilter.Q.value = 1.4;
    const windLfo = this.ctx.createOscillator();
    windLfo.frequency.value = 0.14;
    const windLfoGain = this.ctx.createGain();
    windLfoGain.gain.value = 180;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);
    windSource.connect(windFilter);
    windFilter.connect(this.forestGain);
    this.forestGain.connect(this.masterGain);
    windSource.start();
    windLfo.start();

    // 3. Hearth / Fireplace rumble
    this.hearthGain = this.ctx.createGain();
    this.hearthGain.gain.value = 0;
    const hearthSource = this.ctx.createBufferSource();
    hearthSource.buffer = this.noiseBuffer;
    hearthSource.loop = true;
    const hearthFilter = this.ctx.createBiquadFilter();
    hearthFilter.type = 'lowpass';
    hearthFilter.frequency.value = 210;
    hearthSource.connect(hearthFilter);
    hearthFilter.connect(this.hearthGain);
    this.hearthGain.connect(this.masterGain);
    hearthSource.start();

    // 4. Ocean surf swell (0.11 Hz LFO)
    this.oceanGain = this.ctx.createGain();
    this.oceanGain.gain.value = 0;
    const oceanSource = this.ctx.createBufferSource();
    oceanSource.buffer = this.noiseBuffer;
    oceanSource.loop = true;
    const oceanFilter = this.ctx.createBiquadFilter();
    oceanFilter.type = 'lowpass';
    oceanFilter.frequency.value = 580;
    const oceanSwellGain = this.ctx.createGain();
    oceanSwellGain.gain.value = 0.55;
    const oceanLfo = this.ctx.createOscillator();
    oceanLfo.frequency.value = 0.11;
    const oceanLfoDepth = this.ctx.createGain();
    oceanLfoDepth.gain.value = 0.42;
    oceanLfo.connect(oceanLfoDepth);
    oceanLfoDepth.connect(oceanSwellGain.gain);
    const oceanFilterLfo = this.ctx.createGain();
    oceanFilterLfo.gain.value = 320;
    oceanLfo.connect(oceanFilterLfo);
    oceanFilterLfo.connect(oceanFilter.frequency);
    oceanSource.connect(oceanFilter);
    oceanFilter.connect(oceanSwellGain);
    oceanSwellGain.connect(this.oceanGain);
    this.oceanGain.connect(this.masterGain);
    oceanSource.start();
    oceanLfo.start();

    this.startAmbientDetailsLoops();
  }

  private startAmbientDetailsLoops() {
    if (this.rainDropTimer) window.clearInterval(this.rainDropTimer);
    if (this.birdTimer) window.clearInterval(this.birdTimer);
    if (this.crackleTimer) window.clearInterval(this.crackleTimer);

    // Raindrops
    this.rainDropTimer = window.setInterval(() => {
      if (!this.ctx || !this.rainGain || this.state.rainVolume <= 0.02) return;
      if (Math.random() > 0.45) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const freq = 850 + Math.random() * 1400;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + 0.045);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.045 * this.state.rainVolume, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 0.065);
    }, 160);

    // Distant forest bird chirps
    this.birdTimer = window.setInterval(() => {
      if (!this.ctx || !this.forestGain || this.state.forestVolume <= 0.05) return;
      if (Math.random() > 0.38) return;
      const now = this.ctx.currentTime;
      const notes = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < notes; i++) {
        const t = now + i * 0.13;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const base = 1850 + Math.random() * 750;
        osc.frequency.setValueAtTime(base, t);
        osc.frequency.exponentialRampToValueAtTime(base * (1.12 + Math.random() * 0.14), t + 0.06);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.022 * this.state.forestVolume, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
        osc.connect(g);
        g.connect(this.masterGain!);
        osc.start(t);
        osc.stop(t + 0.11);
      }
    }, 1900);

    // Hearth wood crackles
    this.crackleTimer = window.setInterval(() => {
      if (!this.ctx || !this.hearthGain || this.state.hearthVolume <= 0.02) return;
      if (Math.random() > 0.55) return;
      const now = this.ctx.currentTime;
      const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 0.025), this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.25));
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 1800 + Math.random() * 2400;
      hp.Q.value = 1.6;
      const g = this.ctx.createGain();
      g.gain.value = (0.06 + Math.random() * 0.1) * this.state.hearthVolume;
      src.connect(hp);
      hp.connect(g);
      g.connect(this.masterGain!);
      src.start(now);
    }, 240);
  }

  public syncState(next: AudioState) {
    const prevPlaying = this.state.radioPlaying;
    const prevStation = this.state.stationId;
    this.state = { ...next };

    if (
      next.radioPlaying ||
      next.rainVolume > 0 ||
      next.forestVolume > 0 ||
      next.hearthVolume > 0 ||
      next.oceanVolume > 0
    ) {
      this.ensureContext();
    }

    if (this.ctx && this.rainGain && this.forestGain && this.hearthGain && this.oceanGain && this.radioGain) {
      const t = this.ctx.currentTime;
      this.rainGain.gain.setTargetAtTime(next.rainVolume * 1.15, t, 0.08);
      this.forestGain.gain.setTargetAtTime(next.forestVolume * 0.9, t, 0.08);
      this.hearthGain.gain.setTargetAtTime(next.hearthVolume * 1.1, t, 0.08);
      this.oceanGain.gain.setTargetAtTime(next.oceanVolume * 0.95, t, 0.08);
      this.radioGain.gain.setTargetAtTime(next.radioVolume, t, 0.08);
    }

    if (this.audioEl) {
      this.audioEl.volume = next.radioVolume;
    }

    if (next.radioPlaying !== prevPlaying || next.stationId !== prevStation) {
      if (next.radioPlaying) {
        this.startRadioStation(next.stationId);
      } else {
        this.stopRadio();
      }
    }
  }

  private getStation(id: string): RadioStation {
    return RADIO_STATIONS.find((s) => s.id === id) ?? RADIO_STATIONS[0];
  }

  private disposeAudioEl(audio: HTMLAudioElement | null) {
    if (!audio) return;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }

  private startRadioStation(stationId: string) {
    this.stopRadio(false);
    this.ensureContext();
    const attemptId = ++this.streamAttemptId;
    const station = this.getStation(stationId);

    if (station.kind === 'generative' || !station.streamUrl) {
      this.usingFallbackSynth = false;
      this.statusCallback?.({ usingFallback: false, streamState: 'synth' });
      this.startProceduralLofi(station.mood);
      return;
    }

    const candidates = [station.streamUrl, station.backupStreamUrl].filter(
      (u): u is string => Boolean(u)
    );

    const tryCandidate = (candidateIdx: number) => {
      if (attemptId !== this.streamAttemptId || !this.state.radioPlaying) return;
      const url = candidates[candidateIdx];
      if (!url) {
        this.usingFallbackSynth = true;
        this.statusCallback?.({ usingFallback: true, streamState: 'synth' });
        this.startProceduralLofi(station.mood);
        return;
      }

      this.statusCallback?.({ usingFallback: false, streamState: 'loading' });
      const audio = new Audio();
      audio.src = url;
      audio.volume = this.state.radioVolume;
      audio.preload = 'none';
      this.audioEl = audio;

      let settled = false;
      const failCurrent = () => {
        if (settled || attemptId !== this.streamAttemptId) return;
        settled = true;
        if (this.streamFallbackTimer) {
          window.clearTimeout(this.streamFallbackTimer);
          this.streamFallbackTimer = null;
        }
        if (this.audioEl === audio) {
          this.disposeAudioEl(audio);
          this.audioEl = null;
        }
        tryCandidate(candidateIdx + 1);
      };

      this.streamFallbackTimer = window.setTimeout(failCurrent, 8000);

      const handlePlaying = () => {
        if (settled || attemptId !== this.streamAttemptId) return;
        settled = true;
        if (this.streamFallbackTimer) {
          window.clearTimeout(this.streamFallbackTimer);
          this.streamFallbackTimer = null;
        }
        this.usingFallbackSynth = false;
        this.statusCallback?.({ usingFallback: false, streamState: 'live' });
      };

      audio.addEventListener('playing', handlePlaying, { once: true });
      audio.addEventListener('error', failCurrent, { once: true });

      audio.play().catch(failCurrent);
    };

    tryCandidate(0);
  }

  private stopRadio(notify = true) {
    this.streamAttemptId++;
    if (this.streamFallbackTimer) {
      window.clearTimeout(this.streamFallbackTimer);
      this.streamFallbackTimer = null;
    }
    if (this.audioEl) {
      this.disposeAudioEl(this.audioEl);
      this.audioEl = null;
    }
    if (this.lofiLoopTimer) {
      window.clearInterval(this.lofiLoopTimer);
      this.lofiLoopTimer = null;
    }
    if (notify) {
      this.statusCallback?.({ usingFallback: false, streamState: 'idle' });
    }
  }

  private startProceduralLofi(mood: RadioStation['mood']) {
    if (!this.ctx || !this.radioGain) return;
    if (this.lofiLoopTimer) {
      window.clearInterval(this.lofiLoopTimer);
    }

    // Distinct harmonic progressions per station mood
    const progressions: Record<RadioStation['mood'], number[][]> = {
      cafe: [
        [261.63, 329.63, 392.0, 493.88, 587.33], // Cmaj9
        [220.0, 261.63, 329.63, 392.0, 493.88],  // Am9
        [174.61, 220.0, 261.63, 329.63, 392.0],  // Fmaj9
        [196.0, 246.94, 293.66, 349.23, 440.0],  // G13
      ],
      beats: [
        [293.66, 349.23, 440.0, 523.25], // Dm7
        [196.0, 246.94, 293.66, 349.23], // G7
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0],  // Am7
      ],
      nocturne: [
        [220.0, 261.63, 329.63, 440.0],  // Am
        [174.61, 220.0, 261.63, 349.23], // F
        [196.0, 246.94, 293.66, 392.0],  // G
        [164.81, 196.0, 246.94, 329.63], // Em
      ],
      ambient: [
        [174.61, 261.63, 329.63, 392.0],
        [196.0, 293.66, 349.23, 440.0],
        [220.0, 329.63, 392.0, 493.88],
        [164.81, 246.94, 293.66, 392.0],
      ],
      mellow: [
        [246.94, 293.66, 369.99, 440.0], // Bm7
        [164.81, 196.0, 246.94, 293.66], // Em7
        [220.0, 277.18, 329.63, 392.0],  // A7
        [293.66, 369.99, 440.0, 554.37], // Dmaj7
      ],
    };

    const stepMsMap: Record<RadioStation['mood'], number> = {
      cafe: 390,     // ~77 BPM relaxed jazz-hop
      beats: 365,    // ~82 BPM chillhop
      nocturne: 345, // ~87 BPM synthwave pulse
      mellow: 420,   // ~71 BPM acoustic ballad
      ambient: 720,  // slow ambient drift
    };

    const chords = progressions[mood];
    const stepMs = stepMsMap[mood];
    this.lofiStep = 0;

    const triggerChord = (freqs: number[], durationSec: number) => {
      if (!this.ctx || !this.radioGain) return;
      const now = this.ctx.currentTime;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(
        mood === 'ambient' ? 780 : mood === 'nocturne' ? 1550 : 1200,
        now
      );
      lp.connect(this.radioGain);

      // Warm sub bass root note
      const bass = this.ctx.createOscillator();
      const bassG = this.ctx.createGain();
      bass.type = mood === 'nocturne' ? 'sawtooth' : 'sine';
      bass.frequency.setValueAtTime(freqs[0] * 0.5, now);
      bassG.gain.setValueAtTime(0.0001, now);
      bassG.gain.linearRampToValueAtTime(mood === 'ambient' ? 0.045 : 0.065, now + 0.04);
      bassG.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 0.92);
      bass.connect(bassG);
      bassG.connect(lp);
      bass.start(now);
      bass.stop(now + durationSec);

      freqs.forEach((f, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        if (mood === 'nocturne') {
          osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
        } else if (mood === 'ambient') {
          osc.type = 'sine';
        } else {
          osc.type = idx === 0 ? 'triangle' : 'sine';
        }
        const attack = mood === 'ambient' ? 0.45 : mood === 'nocturne' ? 0.14 : 0.03;
        const stagger = mood === 'mellow' ? idx * 0.075 : idx * 0.022;
        osc.frequency.setValueAtTime(f * (1 + (Math.random() - 0.5) * 0.003), now + stagger);
        g.gain.setValueAtTime(0.0001, now + stagger);
        g.gain.linearRampToValueAtTime((mood === 'cafe' ? 0.085 : 0.068) / freqs.length, now + stagger + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
        osc.connect(g);
        g.connect(lp);
        osc.start(now + stagger);
        osc.stop(now + durationSec + 0.06);
      });
    };

    const triggerAccentNote = (freq: number) => {
      if (!this.ctx || !this.radioGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = mood === 'nocturne' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(mood === 'ambient' ? 0.024 : 0.032, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (mood === 'ambient' ? 1.4 : 0.45));
      osc.connect(g);
      g.connect(this.radioGain);
      osc.start(now);
      osc.stop(now + 1.45);
    };

    const triggerSoftDrum = (type: 'kick' | 'hat' | 'snare') => {
      if (!this.ctx || !this.radioGain || mood === 'ambient' || mood === 'mellow') return;
      const now = this.ctx.currentTime;
      if (type === 'kick') {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(mood === 'nocturne' ? 120 : 102, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
        g.gain.setValueAtTime(mood === 'nocturne' ? 0.14 : 0.15, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(g);
        g.connect(this.radioGain);
        osc.start(now);
        osc.stop(now + 0.18);
      } else {
        const len = Math.floor(this.ctx.sampleRate * (type === 'snare' ? 0.08 : 0.03));
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.3));
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = type === 'snare' ? 'bandpass' : 'highpass';
        filter.frequency.value = type === 'snare' ? 1400 : 5200;
        const g = this.ctx.createGain();
        g.gain.value = type === 'snare' ? 0.04 : 0.02;
        src.connect(filter);
        filter.connect(g);
        g.connect(this.radioGain);
        src.start(now);
      }
    };

    // Play first chord immediately
    triggerChord(chords[0], (stepMs * 8) / 1000);

    this.lofiLoopTimer = window.setInterval(() => {
      if (!this.state.radioPlaying) return;
      this.lofiStep = (this.lofiStep + 1) % 32;
      const barStep = this.lofiStep % 8;
      const chordIdx = Math.floor(this.lofiStep / 8) % chords.length;
      const chord = chords[chordIdx];

      if (barStep === 0) {
        triggerChord(chord, (stepMs * 8) / 1000);
      }
      if (mood === 'nocturne') {
        // Gentle synthwave arpeggio
        triggerAccentNote(chord[barStep % chord.length] * (barStep >= 4 ? 2 : 1));
      } else if (mood === 'mellow' && (barStep === 2 || barStep === 5 || barStep === 7)) {
        triggerAccentNote(chord[barStep % chord.length] * 2);
      } else if (mood === 'ambient' && barStep === 4) {
        triggerAccentNote(chord[chord.length - 1] * 2);
      } else if (mood === 'cafe' && (barStep === 3 || barStep === 6) && Math.random() > 0.35) {
        triggerAccentNote(chord[chord.length - 1]);
      }

      if (barStep === 0 || (mood !== 'nocturne' && barStep === 5) || (mood === 'nocturne' && barStep === 4)) {
        triggerSoftDrum('kick');
      }
      if (barStep === 4 && mood !== 'nocturne') {
        triggerSoftDrum('snare');
      }
      if (barStep % 2 === 1) {
        triggerSoftDrum('hat');
      }
    }, stepMs);
  }

  public playTurnSfx() {
    if (!this.state.sfxEnabled) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    // Soft tactile speedcube magnetic click
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 250 + Math.random() * 45;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.045);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(g);
    g.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playSolvedChime() {
    if (!this.state.sfxEnabled) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const notes = [392.0, 493.88, 587.33, 739.99, 783.99]; // Gmaj9 warm chime
    notes.forEach((freq, i) => {
      const t = now + i * 0.085;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  }

  public isUsingFallbackSynth(): boolean {
    return this.usingFallbackSynth;
  }

  public dispose() {
    this.stopRadio();
    if (this.rainDropTimer) window.clearInterval(this.rainDropTimer);
    if (this.birdTimer) window.clearInterval(this.birdTimer);
    if (this.crackleTimer) window.clearInterval(this.crackleTimer);
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const cozyAudio = new CozyAudioEngine();
