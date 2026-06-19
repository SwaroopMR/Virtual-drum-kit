// src/lib/audio/synth.ts

export interface KeySound {
  key: string
  name: string
  category: string
}

export const DRUM_MAP: Record<string, KeySound> = {
  A: { key: 'A', name: 'Kick Drum', category: 'Acoustic' },
  B: { key: 'B', name: 'Snare Drum', category: 'Acoustic' },
  C: { key: 'C', name: 'Closed Hi-Hat', category: 'Acoustic' },
  D: { key: 'D', name: 'Open Hi-Hat', category: 'Acoustic' },
  E: { key: 'E', name: 'Crash Cymbal', category: 'Acoustic' },
  F: { key: 'F', name: 'Ride Cymbal', category: 'Acoustic' },
  G: { key: 'G', name: 'Floor Tom', category: 'Acoustic' },
  H: { key: 'H', name: 'Mid Tom', category: 'Acoustic' },
  I: { key: 'I', name: 'High Tom', category: 'Acoustic' },
  J: { key: 'J', name: 'Clap', category: 'Acoustic' },
  K: { key: 'K', name: 'Rim Shot', category: 'Acoustic' },
  L: { key: 'L', name: 'Cowbell', category: 'Acoustic' },
  M: { key: 'M', name: 'Tambourine', category: 'Acoustic' },
  N: { key: 'N', name: 'Shaker', category: 'Acoustic' },
  O: { key: 'O', name: 'Conga', category: 'Acoustic' },
  P: { key: 'P', name: 'Bongo', category: 'Acoustic' },
  Q: { key: 'Q', name: 'Electronic Kick', category: 'Electronic' },
  R: { key: 'R', name: 'Electronic Snare', category: 'Electronic' },
  S: { key: 'S', name: 'Synth Clap', category: 'Electronic' },
  T: { key: 'T', name: 'Percussion Hit', category: 'Acoustic' },
  U: { key: 'U', name: 'Reverse Cymbal', category: 'Experimental' },
  V: { key: 'V', name: 'Vinyl Scratch', category: 'Experimental' },
  W: { key: 'W', name: 'Wood Block', category: 'Acoustic' },
  X: { key: 'X', name: 'Triangle', category: 'Acoustic' },
  Y: { key: 'Y', name: 'Chime', category: 'Acoustic' },
  Z: { key: 'Z', name: 'Bell', category: 'Acoustic' },
}

export class AntiqueBeatsSynth {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private analyser: AnalyserNode | null = null
  private noiseBuffer: AudioBuffer | null = null
  private volume: number = 0.8
  private isMuted: boolean = false

  constructor() {
    // Context is initialized lazily upon first interaction due to browser autoplay policies
  }

  public init() {
    if (this.ctx) return
    
    // Support standard and webkit audio context
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    this.ctx = new AudioContextClass()
    
    this.masterGain = this.ctx.createGain()
    this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime)
    
    this.analyser = this.ctx.createAnalyser()
    this.analyser.fftSize = 256
    
    this.masterGain.connect(this.analyser)
    this.analyser.connect(this.ctx.destination)
    
    this.createNoiseBuffer()
  }

  private createNoiseBuffer() {
    if (!this.ctx) return
    const bufferSize = this.ctx.sampleRate * 2
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }
    this.noiseBuffer = buffer
  }

  private getNoiseNode(time: number): AudioBufferSourceNode | null {
    if (!this.ctx || !this.noiseBuffer) return null
    const source = this.ctx.createBufferSource()
    source.buffer = this.noiseBuffer
    return source
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol))
    if (this.ctx && this.masterGain && !this.isMuted) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime)
    }
  }

  public setMute(mute: boolean) {
    this.isMuted = mute
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setValueAtTime(mute ? 0 : this.volume, this.ctx.currentTime)
    }
  }

  public trigger(key: string) {
    this.init()
    if (!this.ctx || !this.masterGain) return

    if (this.ctx.state === 'suspended') {
      this.ctx.resume()
    }

    const uppercaseKey = key.toUpperCase()
    const now = this.ctx.currentTime

    switch (uppercaseKey) {
      case 'A': this.playKick(now); break
      case 'B': this.playSnare(now); break
      case 'C': this.playClosedHat(now); break
      case 'D': this.playOpenHat(now); break
      case 'E': this.playCrash(now); break
      case 'F': this.playRide(now); break
      case 'G': this.playFloorTom(now); break
      case 'H': this.playMidTom(now); break
      case 'I': this.playHighTom(now); break
      case 'J': this.playClap(now); break
      case 'K': this.playRimShot(now); break
      case 'L': this.playCowbell(now); break
      case 'M': this.playTambourine(now); break
      case 'N': this.playShaker(now); break
      case 'O': this.playConga(now); break
      case 'P': this.playBongo(now); break
      case 'Q': this.playElecKick(now); break
      case 'R': this.playElecSnare(now); break
      case 'S': this.playSynthClap(now); break
      case 'T': this.playPercussionHit(now); break
      case 'U': this.playReverseCymbal(now); break
      case 'V': this.playVinylScratch(now); break
      case 'W': this.playWoodBlock(now); break
      case 'X': this.playTriangle(now); break
      case 'Y': this.playChime(now); break
      case 'Z': this.playBell(now); break
      default:
        break
    }
  }

  // --- INDIVIDUAL INSTRUMENT SYNTHESIS ---

  private playKick(time: number) {
    if (!this.ctx || !this.masterGain) return
    
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    
    osc.connect(gain)
    gain.connect(this.masterGain)
    
    osc.frequency.setValueAtTime(150, time)
    osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.3)
    
    gain.gain.setValueAtTime(1.0, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3)
    
    osc.start(time)
    osc.stop(time + 0.3)
  }

  private playSnare(time: number) {
    if (!this.ctx || !this.masterGain) return

    // Shell sound
    const osc = this.ctx.createOscillator()
    const oscGain = this.ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(180, time)
    osc.frequency.exponentialRampToValueAtTime(100, time + 0.1)
    oscGain.gain.setValueAtTime(0.7, time)
    oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.15)
    
    osc.connect(oscGain)
    oscGain.connect(this.masterGain)

    // Snare wires rattle (noise)
    const noise = this.getNoiseNode(time)
    if (noise) {
      const noiseFilter = this.ctx.createBiquadFilter()
      noiseFilter.type = 'highpass'
      noiseFilter.frequency.setValueAtTime(1000, time)

      const noiseGain = this.ctx.createGain()
      noiseGain.gain.setValueAtTime(0.8, time)
      noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.25)

      noise.connect(noiseFilter)
      noiseFilter.connect(noiseGain)
      noiseGain.connect(this.masterGain)

      noise.start(time)
      noise.stop(time + 0.25)
    }

    osc.start(time)
    osc.stop(time + 0.15)
  }

  private playClosedHat(time: number) {
    if (!this.ctx || !this.masterGain) return

    const noise = this.getNoiseNode(time)
    if (!noise) return

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(7000, time)
    filter.Q.setValueAtTime(5, time)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.5, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)

    noise.start(time)
    noise.stop(time + 0.06)
  }

  private playOpenHat(time: number) {
    if (!this.ctx || !this.masterGain) return

    const noise = this.getNoiseNode(time)
    if (!noise) return

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(6500, time)
    filter.Q.setValueAtTime(4, time)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.5, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)

    noise.start(time)
    noise.stop(time + 0.35)
  }

  private playCrash(time: number) {
    if (!this.ctx || !this.masterGain) return

    // Metallic frequencies mixed
    const frequencies = [140, 200, 300, 400, 520, 680]
    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.4, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 1.8)
    gain.connect(this.masterGain)

    frequencies.forEach((f) => {
      const osc = this.ctx!.createOscillator()
      osc.type = 'square'
      osc.frequency.setValueAtTime(f, time)
      
      const oscGain = this.ctx!.createGain()
      oscGain.gain.setValueAtTime(0.2, time)
      oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.5)
      
      osc.connect(oscGain)
      oscGain.connect(gain)
      
      osc.start(time)
      osc.stop(time + 0.5)
    })

    // Noise wash
    const noise = this.getNoiseNode(time)
    if (noise) {
      const filter = this.ctx.createBiquadFilter()
      filter.type = 'highpass'
      filter.frequency.setValueAtTime(1200, time)

      const noiseGain = this.ctx.createGain()
      noiseGain.gain.setValueAtTime(0.6, time)
      noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 1.8)

      noise.connect(filter)
      filter.connect(noiseGain)
      noiseGain.connect(this.masterGain)

      noise.start(time)
      noise.stop(time + 1.8)
    }
  }

  private playRide(time: number) {
    if (!this.ctx || !this.masterGain) return

    // High bell component
    const bell = this.ctx.createOscillator()
    bell.type = 'sine'
    bell.frequency.setValueAtTime(440, time)
    
    const bellGain = this.ctx.createGain()
    bellGain.gain.setValueAtTime(0.6, time)
    bellGain.gain.exponentialRampToValueAtTime(0.001, time + 0.8)
    
    bell.connect(bellGain)
    bellGain.connect(this.masterGain)
    bell.start(time)
    bell.stop(time + 0.8)

    // Shimmering bronze noise
    const noise = this.getNoiseNode(time)
    if (noise) {
      const filter = this.ctx.createBiquadFilter()
      filter.type = 'highpass'
      filter.frequency.setValueAtTime(8000, time)

      const noiseGain = this.ctx.createGain()
      noiseGain.gain.setValueAtTime(0.2, time)
      noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 1.2)

      noise.connect(filter)
      filter.connect(noiseGain)
      noiseGain.connect(this.masterGain)

      noise.start(time)
      noise.stop(time + 1.2)
    }
  }

  private playFloorTom(time: number) {
    this.playTom(time, 110, 40, 0.45)
  }

  private playMidTom(time: number) {
    this.playTom(time, 150, 65, 0.35)
  }

  private playHighTom(time: number) {
    this.playTom(time, 200, 85, 0.28)
  }

  private playTom(time: number, startFreq: number, endFreq: number, duration: number) {
    if (!this.ctx || !this.masterGain) return

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'triangle'

    osc.frequency.setValueAtTime(startFreq, time)
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + duration)

    gain.gain.setValueAtTime(0.9, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start(time)
    osc.stop(time + duration)
  }

  private playClap(time: number) {
    if (!this.ctx || !this.masterGain) return

    // 3 rapid short bursts of noise followed by decay
    const duration = 0.08
    const delays = [0, 0.015, 0.03]

    delays.forEach((delay) => {
      const noise = this.getNoiseNode(time + delay)
      if (noise) {
        const filter = this.ctx!.createBiquadFilter()
        filter.type = 'bandpass'
        filter.frequency.setValueAtTime(1200, time + delay)

        const gain = this.ctx!.createGain()
        gain.gain.setValueAtTime(0.6, time + delay)
        gain.gain.exponentialRampToValueAtTime(0.001, time + delay + duration)

        noise.connect(filter)
        filter.connect(gain)
        gain.connect(this.masterGain!)

        noise.start(time + delay)
        noise.stop(time + delay + duration)
      }
    })
  }

  private playRimShot(time: number) {
    if (!this.ctx || !this.masterGain) return

    const osc = this.ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(950, time)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.7, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start(time)
    osc.stop(time + 0.04)

    // Wood snap
    const noise = this.getNoiseNode(time)
    if (noise) {
      const filter = this.ctx.createBiquadFilter()
      filter.type = 'highpass'
      filter.frequency.setValueAtTime(1500, time)

      const noiseGain = this.ctx.createGain()
      noiseGain.gain.setValueAtTime(0.3, time)
      noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.02)

      noise.connect(filter)
      filter.connect(noiseGain)
      noiseGain.connect(this.masterGain)

      noise.start(time)
      noise.stop(time + 0.02)
    }
  }

  private playCowbell(time: number) {
    if (!this.ctx || !this.masterGain) return

    // Two square waves: 540Hz and 800Hz
    const osc1 = this.ctx.createOscillator()
    osc1.type = 'square'
    osc1.frequency.setValueAtTime(540, time)

    const osc2 = this.ctx.createOscillator()
    osc2.type = 'square'
    osc2.frequency.setValueAtTime(800, time)

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(800, time)
    filter.Q.setValueAtTime(3, time)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.6, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3)

    osc1.connect(filter)
    osc2.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)

    osc1.start(time)
    osc2.start(time)
    osc1.stop(time + 0.3)
    osc2.stop(time + 0.3)
  }

  private playTambourine(time: number) {
    if (!this.ctx || !this.masterGain) return

    // high pitched metallic jangle (sine) + highpass noise
    const osc = this.ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(5000, time)
    
    const oscGain = this.ctx.createGain()
    oscGain.gain.setValueAtTime(0.3, time)
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.12)

    osc.connect(oscGain)
    oscGain.connect(this.masterGain)
    osc.start(time)
    osc.stop(time + 0.12)

    // Shimmer bursts
    for (let i = 0; i < 3; i++) {
      const delay = i * 0.012
      const noise = this.getNoiseNode(time + delay)
      if (noise) {
        const filter = this.ctx.createBiquadFilter()
        filter.type = 'highpass'
        filter.frequency.setValueAtTime(6000, time + delay)

        const noiseGain = this.ctx.createGain()
        noiseGain.gain.setValueAtTime(0.4, time + delay)
        noiseGain.gain.exponentialRampToValueAtTime(0.001, time + delay + 0.06)

        noise.connect(filter)
        filter.connect(noiseGain)
        noiseGain.connect(this.masterGain)

        noise.start(time + delay)
        noise.stop(time + delay + 0.06)
      }
    }
  }

  private playShaker(time: number) {
    if (!this.ctx || !this.masterGain) return

    const noise = this.getNoiseNode(time)
    if (!noise) return

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(4500, time)
    filter.Q.setValueAtTime(2, time)

    const gain = this.ctx.createGain()
    // Shaker envelope starts soft, peaks, and decays
    gain.gain.setValueAtTime(0.001, time)
    gain.gain.linearRampToValueAtTime(0.3, time + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)

    noise.start(time)
    noise.stop(time + 0.18)
  }

  private playConga(time: number) {
    if (!this.ctx || !this.masterGain) return

    const osc = this.ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(200, time)
    osc.frequency.exponentialRampToValueAtTime(110, time + 0.16)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.8, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start(time)
    osc.stop(time + 0.16)
  }

  private playBongo(time: number) {
    if (!this.ctx || !this.masterGain) return

    const osc = this.ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(320, time)
    osc.frequency.exponentialRampToValueAtTime(180, time + 0.12)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.7, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start(time)
    osc.stop(time + 0.12)
  }

  private playElecKick(time: number) {
    if (!this.ctx || !this.masterGain) return

    const osc = this.ctx.createOscillator()
    osc.type = 'sine'
    // Deep 808 sweep
    osc.frequency.setValueAtTime(60, time)
    osc.frequency.exponentialRampToValueAtTime(15, time + 0.45)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(1.0, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.45)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start(time)
    osc.stop(time + 0.45)
  }

  private playElecSnare(time: number) {
    if (!this.ctx || !this.masterGain) return

    const osc = this.ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(180, time)
    osc.frequency.linearRampToValueAtTime(120, time + 0.08)

    const oscGain = this.ctx.createGain()
    oscGain.gain.setValueAtTime(0.5, time)
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1)

    osc.connect(oscGain)
    oscGain.connect(this.masterGain)
    osc.start(time)
    osc.stop(time + 0.1)

    const noise = this.getNoiseNode(time)
    if (noise) {
      const filter = this.ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(2000, time)

      const noiseGain = this.ctx.createGain()
      noiseGain.gain.setValueAtTime(0.6, time)
      noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.22)

      noise.connect(filter)
      filter.connect(noiseGain)
      noiseGain.connect(this.masterGain)

      noise.start(time)
      noise.stop(time + 0.22)
    }
  }

  private playSynthClap(time: number) {
    if (!this.ctx || !this.masterGain) return

    const noise = this.getNoiseNode(time)
    if (!noise) return

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1000, time)
    filter.Q.setValueAtTime(1.5, time)

    const gain = this.ctx.createGain()
    // Rhythmic gates
    gain.gain.setValueAtTime(0.6, time)
    gain.gain.setValueAtTime(0.001, time + 0.015)
    gain.gain.setValueAtTime(0.5, time + 0.02)
    gain.gain.setValueAtTime(0.001, time + 0.035)
    gain.gain.setValueAtTime(0.7, time + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)

    noise.start(time)
    noise.stop(time + 0.15)
  }

  private playPercussionHit(time: number) {
    if (!this.ctx || !this.masterGain) return

    const osc = this.ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(400, time)
    osc.frequency.exponentialRampToValueAtTime(50, time + 0.1)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.8, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start(time)
    osc.stop(time + 0.1)
  }

  private playReverseCymbal(time: number) {
    if (!this.ctx || !this.masterGain) return

    const noise = this.getNoiseNode(time)
    if (!noise) return

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.setValueAtTime(2000, time)

    const gain = this.ctx.createGain()
    // Reverse envelope (linear upward ramp, sharp cutoff)
    gain.gain.setValueAtTime(0.001, time)
    gain.gain.linearRampToValueAtTime(0.7, time + 0.8)
    gain.gain.setValueAtTime(0.001, time + 0.81)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)

    noise.start(time)
    noise.stop(time + 0.82)
  }

  private playVinylScratch(time: number) {
    if (!this.ctx || !this.masterGain) return

    const osc = this.ctx.createOscillator()
    osc.type = 'sine'
    // Back and forth pitch sweep
    osc.frequency.setValueAtTime(200, time)
    osc.frequency.linearRampToValueAtTime(1000, time + 0.08)
    osc.frequency.linearRampToValueAtTime(300, time + 0.18)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.5, time)
    gain.gain.linearRampToValueAtTime(0.6, time + 0.08)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18)

    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.start(time)
    osc.stop(time + 0.18)

    // Add noise rasp
    const noise = this.getNoiseNode(time)
    if (noise) {
      const filter = this.ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(3000, time)

      const noiseGain = this.ctx.createGain()
      noiseGain.gain.setValueAtTime(0.3, time)
      noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.18)

      noise.connect(filter)
      filter.connect(noiseGain)
      noiseGain.connect(this.masterGain)

      noise.start(time)
      noise.stop(time + 0.18)
    }
  }

  private playWoodBlock(time: number) {
    if (!this.ctx || !this.masterGain) return

    const osc = this.ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(1300, time)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.9, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start(time)
    osc.stop(time + 0.05)
  }

  private playTriangle(time: number) {
    if (!this.ctx || !this.masterGain) return

    const osc = this.ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(3100, time)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.6, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.9)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start(time)
    osc.stop(time + 0.9)
  }

  private playChime(time: number) {
    if (!this.ctx || !this.masterGain) return

    // Sequential bell notes
    const freqs = [2000, 2400, 2800, 3200]
    freqs.forEach((f, idx) => {
      const delay = idx * 0.03
      const osc = this.ctx!.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(f, time + delay)

      const oscGain = this.ctx!.createGain()
      oscGain.gain.setValueAtTime(0.25, time + delay)
      oscGain.gain.exponentialRampToValueAtTime(0.001, time + delay + 0.6)

      osc.connect(oscGain)
      oscGain.connect(this.masterGain!)

      osc.start(time + delay)
      osc.stop(time + delay + 0.6)
    })
  }

  private playBell(time: number) {
    if (!this.ctx || !this.masterGain) return

    // Resonant FM components
    const partials = [500, 775, 1000, 1375, 1600]
    partials.forEach((f, idx) => {
      const osc = this.ctx!.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(f, time)

      const oscGain = this.ctx!.createGain()
      // Fundamental is loudest
      const volumeScale = idx === 0 ? 0.6 : 0.2
      oscGain.gain.setValueAtTime(volumeScale, time)
      oscGain.gain.exponentialRampToValueAtTime(0.001, time + 1.6)

      osc.connect(oscGain)
      oscGain.connect(this.masterGain!)

      osc.start(time)
      osc.stop(time + 1.6)
    })
  }
}
