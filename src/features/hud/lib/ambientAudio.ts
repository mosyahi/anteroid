/**
 * Generator audio ambient antariksa prosedural menggunakan Web Audio API murni
 * (nol file MP3 eksternal, ramah bandwidth & kebijakan autoplay browser).
 */
class SpaceAmbientEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private lfo: OscillatorNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private isPlaying = false;

  public start(): boolean {
    if (this.isPlaying) return true;
    if (typeof window === "undefined") return false;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = this.ctx ?? new AudioCtx();
    this.ctx = ctx;

    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 1.8);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(340, ctx.currentTime);
    filter.Q.setValueAtTime(1.8, ctx.currentTime);

    // LFO lambat menggerakkan filter seperti hembusan angin surya kosmik
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(0.08, ctx.currentTime);
    lfoGain.gain.setValueAtTime(140, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    // Harmoni pad kosmik D-minor9 (D2, A2, F3, E4 lembut)
    const freqs: Array<{ hz: number; type: OscillatorType; gain: number }> = [
      { hz: 73.42, type: "sine", gain: 0.48 },
      { hz: 110.0, type: "triangle", gain: 0.24 },
      { hz: 146.83, type: "sine", gain: 0.2 },
      { hz: 220.0, type: "sine", gain: 0.1 },
      { hz: 329.63, type: "sine", gain: 0.05 },
    ];

    const createdOscs: OscillatorNode[] = [];
    for (const f of freqs) {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = f.type;
      osc.frequency.setValueAtTime(f.hz, ctx.currentTime);
      oscGain.gain.setValueAtTime(f.gain, ctx.currentTime);
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      createdOscs.push(osc);
    }

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.masterGain = masterGain;
    this.lfo = lfo;
    this.oscillators = createdOscs;
    this.isPlaying = true;
    return true;
  }

  public stop(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const gain = this.masterGain;
    const oscs = this.oscillators;
    const lfo = this.lfo;

    this.isPlaying = false;
    this.oscillators = [];
    this.lfo = null;
    this.masterGain = null;

    try {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
      window.setTimeout(() => {
        for (const osc of oscs) {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // Abaikan
          }
        }
        try {
          lfo?.stop();
          lfo?.disconnect();
          gain.disconnect();
        } catch {
          // Abaikan
        }
      }, 650);
    } catch {
      // Abaikan
    }
  }

  public get active(): boolean {
    return this.isPlaying;
  }
}

export const spaceAmbientEngine = new SpaceAmbientEngine();
