/**
 * Neon Cyber Runner - Audio Engine
 * High-performance, fully procedural Web Audio API Synthesizer & Sound Effects
 * No external audio files needed - 100% offline and instant loading.
 */

class SoundEngine {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.masterVolume = 0.7;
        this.bgmVolume = 0.45;
        this.sfxVolume = 0.65;
        
        // Master Gain
        this.masterGain = null;
        this.bgmGain = null;
        this.sfxGain = null;

        // BGM state
        this.isPlayingBGM = false;
        this.bgmTimer = null;
        this.bgmStep = 0;
        this.bpm = 128;

        // Synthwave BGM Bass notes (Frequencies in Hz)
        // Root: A minor / Cyberpunk D minor progression: D2, F2, C2, Bb1
        this.bassNotes = [
            73.42, 73.42, 146.83, 73.42, 73.42, 73.42, 146.83, 73.42,  // D
            87.31, 87.31, 174.61, 87.31, 87.31, 87.31, 174.61, 87.31,  // F
            65.41, 65.41, 130.81, 65.41, 65.41, 65.41, 130.81, 65.41,  // C
            58.27, 58.27, 116.54, 58.27, 58.27, 58.27, 116.54, 58.27   // Bb
        ];

        // Arp / Lead sequence
        this.leadNotes = [
            293.66, 349.23, 440.00, 523.25, 440.00, 349.23, 293.66, 440.00,
            349.23, 440.00, 523.25, 698.46, 523.25, 440.00, 349.23, 523.25,
            261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 261.63, 392.00,
            233.08, 293.66, 349.23, 466.16, 349.23, 293.66, 233.08, 349.23
        ];

        // Restore mute preference
        const savedMute = localStorage.getItem('ncr_muted');
        if (savedMute !== null) {
            this.isMuted = (savedMute === 'true');
        }
    }

    /**
     * Initializes AudioContext after user gesture
     */
    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();

            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);
            this.masterGain.connect(this.ctx.destination);

            this.bgmGain = this.ctx.createGain();
            this.bgmGain.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);
            this.bgmGain.connect(this.masterGain);

            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
            this.sfxGain.connect(this.masterGain);
        } else if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggleMute() {
        this.init();
        this.isMuted = !this.isMuted;
        localStorage.setItem('ncr_muted', this.isMuted);

        if (this.masterGain && this.ctx) {
            this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
            this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);
        }
        return this.isMuted;
    }

    setMute(state) {
        this.init();
        this.isMuted = !!state;
        localStorage.setItem('ncr_muted', this.isMuted);
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);
        }
    }

    /**
     * Starts procedural Synthwave background music loop
     */
    startBGM() {
        this.init();
        if (this.isPlayingBGM) return;
        this.isPlayingBGM = true;
        this.bgmStep = 0;
        this.scheduleBGM();
    }

    stopBGM() {
        this.isPlayingBGM = false;
        if (this.bgmTimer) {
            clearTimeout(this.bgmTimer);
            this.bgmTimer = null;
        }
    }

    scheduleBGM() {
        if (!this.isPlayingBGM || !this.ctx) return;

        const stepDuration = 60 / this.bpm / 4; // 16th note in seconds (~0.117s)
        const now = this.ctx.currentTime;

        const step = this.bgmStep % 32;

        // 1. Synth Bassline
        const bassFreq = this.bassNotes[step];
        if (bassFreq) {
            this.playSynthBassNote(bassFreq, now, stepDuration * 0.9);
        }

        // 2. Cyber Arp Lead (every 16th note or alternating)
        const leadFreq = this.leadNotes[step];
        if (leadFreq && (step % 2 === 0 || step % 4 === 1)) {
            this.playLeadNote(leadFreq, now, stepDuration * 0.85);
        }

        // 3. Cyber Drum Beat (Kick on 0, 4, 8, 12, 16... Snare on 4, 12, 20, 28)
        if (step % 8 === 0) {
            this.playKick(now);
        } else if (step % 8 === 4) {
            this.playSnare(now);
        }

        // Hi-hat on offbeats
        if (step % 2 === 1) {
            this.playHiHat(now);
        }

        this.bgmStep++;
        const nextTime = (stepDuration * 1000) * 0.98; // keep timing tight
        this.bgmTimer = setTimeout(() => this.scheduleBGM(), nextTime);
    }

    playSynthBassNote(freq, time, duration) {
        if (this.isMuted || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, time);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, time);
        filter.frequency.exponentialRampToValueAtTime(150, time + duration);

        gain.gain.setValueAtTime(0.25, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);

        osc.start(time);
        osc.stop(time + duration);
    }

    playLeadNote(freq, time, duration) {
        if (this.isMuted || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.08, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

        osc.connect(gain);
        gain.connect(this.bgmGain);

        osc.start(time);
        osc.stop(time + duration);
    }

    playKick(time) {
        if (this.isMuted || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.frequency.setValueAtTime(140, time);
        osc.frequency.exponentialRampToValueAtTime(35, time + 0.12);

        gain.gain.setValueAtTime(0.4, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

        osc.connect(gain);
        gain.connect(this.bgmGain);

        osc.start(time);
        osc.stop(time + 0.15);
    }

    playSnare(time) {
        if (this.isMuted || !this.ctx) return;
        // White noise snare
        const bufferSize = this.ctx.sampleRate * 0.12;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(1200, time);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.18, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);

        noise.start(time);
        noise.stop(time + 0.12);
    }

    playHiHat(time) {
        if (this.isMuted || !this.ctx) return;
        const bufferSize = this.ctx.sampleRate * 0.04;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1);
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(7000, time);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.08, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);

        noise.start(time);
        noise.stop(time + 0.04);
    }

    /* =======================================================================
       SOUND EFFECTS (SFX)
       ======================================================================= */

    playJump() {
        this.init();
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.18);

        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + 0.22);
    }

    playSlide() {
        this.init();
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.3;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, now);
        filter.frequency.exponentialRampToValueAtTime(400, now + 0.28);
        filter.Q.setValueAtTime(3, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        noise.start(now);
        noise.stop(now + 0.3);
    }

    playLaneChange() {
        this.init();
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(480, now + 0.08);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + 0.09);
    }

    playCoin() {
        this.init();
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;

        // Two crystal sine tones
        [1318.51, 1975.53].forEach((freq, idx) => { // E6, B6
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.05);

            gain.gain.setValueAtTime(0.28, now + idx * 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.16);

            osc.connect(gain);
            gain.connect(this.sfxGain);

            osc.start(now + idx * 0.05);
            osc.stop(now + idx * 0.05 + 0.16);
        });
    }

    playPowerUp() {
        this.init();
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const chord = [523.25, 659.25, 783.99, 1046.50]; // C Major arpeggio

        chord.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + idx * 0.06);

            gain.gain.setValueAtTime(0.3, now + idx * 0.06);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.2);

            osc.connect(gain);
            gain.connect(this.sfxGain);

            osc.start(now + idx * 0.06);
            osc.stop(now + idx * 0.06 + 0.2);
        });
    }

    playHit() {
        this.init();
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;

        // Low crash impact
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);

        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + 0.28);

        // Noise crackle
        const bufferSize = this.ctx.sampleRate * 0.18;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.4, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        noise.connect(noiseGain);
        noiseGain.connect(this.sfxGain);
        noise.start(now);
        noise.stop(now + 0.18);
    }

    playGameOver() {
        this.init();
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const downNotes = [440, 370, 311.13, 220, 146.83]; // Dramatic cyber descent

        downNotes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now + idx * 0.18);

            gain.gain.setValueAtTime(0.35, now + idx * 0.18);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.18 + 0.28);

            osc.connect(gain);
            gain.connect(this.sfxGain);

            osc.start(now + idx * 0.18);
            osc.stop(now + idx * 0.18 + 0.3);
        });
    }

    playClick() {
        this.init();
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.04);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + 0.05);
    }
}

// Global Sound Instance
window.soundEngine = new SoundEngine();

