// Gobble's Great Escape — synthesized sound, WebAudio only, no audio files.
// One job: make every effect and the little title jingle out of oscillators
// and noise, so the game ships zero audio assets and loads nothing.

export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function unlock() {
    const c = ensure();
    if (c && c.state === 'suspended') c.resume().catch(() => {});
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    try {
      const t0 = c.currentTime + when;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Sound is garnish: never let it break the game.
    }
  }

  function noiseBurst(dur, vol, when = 0, lowpass = 1200) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    try {
      const t0 = c.currentTime + when;
      const len = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = c.createBufferSource();
      src.buffer = buf;
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lowpass;
      const gain = c.createGain();
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filter).connect(gain).connect(c.destination);
      src.start(t0);
    } catch {
      // See above.
    }
  }

  return {
    unlock,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    // The turkey's signature: two quick descending gobbles.
    gobble() {
      tone(320, 0.09, 'square', 0.12, 0, 210);
      tone(300, 0.09, 'square', 0.12, 0.1, 190);
      tone(280, 0.14, 'square', 0.12, 0.2, 160);
    },
    pickup() {
      tone(880, 0.09, 'sine', 0.16, 0, 1320);
      tone(1320, 0.12, 'sine', 0.12, 0.07);
    },
    feather() {
      tone(660, 0.1, 'triangle', 0.16, 0, 990);
      tone(990, 0.1, 'triangle', 0.14, 0.09, 1480);
      tone(1480, 0.16, 'triangle', 0.12, 0.18);
    },
    thud() {
      noiseBurst(0.16, 0.3, 0, 700);
      tone(140, 0.18, 'sine', 0.28, 0, 70);
    },
    jump() {
      tone(300, 0.14, 'sine', 0.1, 0, 620);
    },
    dash() {
      noiseBurst(0.22, 0.16, 0, 2600);
    },
    hide() {
      tone(500, 0.12, 'sine', 0.08, 0, 320);
    },
    spotted() {
      tone(220, 0.12, 'sawtooth', 0.16, 0, 330);
      tone(330, 0.16, 'sawtooth', 0.16, 0.12, 440);
    },
    click() {
      tone(700, 0.05, 'square', 0.08);
    },
    caught() {
      tone(392, 0.16, 'sawtooth', 0.18, 0, 300);
      tone(311, 0.16, 'sawtooth', 0.18, 0.16, 233);
      tone(233, 0.4, 'sawtooth', 0.18, 0.32, 150);
    },
    fanfare() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.16, i * 0.13));
      tone(1319, 0.5, 'triangle', 0.14, 0.55);
    },
    stageUp() {
      tone(523, 0.12, 'triangle', 0.14);
      tone(784, 0.2, 'triangle', 0.14, 0.11);
    },
    // A quiet plucky loop on the title screen; stops when the run starts.
    startTitleMusic() {
      this.stopTitleMusic();
      const c = ensure();
      if (!c) return;
      const riff = [392, 494, 587, 494, 440, 494, 587, 659];
      let step = 0;
      musicTimer = window.setInterval(() => {
        if (muted) return;
        tone(riff[step % riff.length], 0.22, 'triangle', 0.05);
        step += 1;
      }, 240);
    },
    stopTitleMusic() {
      if (musicTimer !== null) {
        window.clearInterval(musicTimer);
        musicTimer = null;
      }
    },
  };
}
