// Web Audio API Context (Lazy loaded)
let audioCtx: AudioContext | null = null;

const getAudioCtx = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
};

// --- Sound Effects (Procedural/Synthesized) ---

export type SoundType = 'success' | 'error' | 'click' | 'complete' | 'score_small' | 'score_big' | 'ui_expand';

export const playFeedbackSound = (type: SoundType) => {
  try {
    const ctx = getAudioCtx();
    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);

    switch (type) {
      case 'score_small': // "Remember" - Crisp Coin Sound (Nintendo style)
        // Quick high-pitch slide
        const coinOsc = ctx.createOscillator();
        const coinGain = ctx.createGain();
        
        coinOsc.connect(coinGain);
        coinGain.connect(masterGain);
        
        coinOsc.type = 'sine'; // Pure sine for "coin" feel
        coinOsc.frequency.setValueAtTime(1200, now); 
        coinOsc.frequency.linearRampToValueAtTime(1800, now + 0.08); // Fast slide up
        
        coinGain.gain.setValueAtTime(0.1, now);
        coinGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        
        coinOsc.start(now);
        coinOsc.stop(now + 0.15);
        break;

      case 'score_big': // "Mastered" - FESTIVE / CELEBRATORY (Wind Chimes / Jackpot)
        // Play a pentatonic run (C5, D5, E5, G5, A5, C6) - sounds very "happy/oriental/festive"
        const pentatonicNotes = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50]; 
        
        pentatonicNotes.forEach((freq, i) => {
           const osc = ctx.createOscillator();
           const gn = ctx.createGain();
           
           osc.connect(gn);
           gn.connect(masterGain);
           
           osc.type = 'sine'; // Bell-like tone
           
           // Stagger start times for a "strum" or "run" effect
           const startTime = now + (i * 0.06); 
           
           osc.frequency.setValueAtTime(freq, startTime);
           
           // Bell Envelope (Sharp attack, long decay)
           gn.gain.setValueAtTime(0, startTime);
           gn.gain.linearRampToValueAtTime(0.1, startTime + 0.02); // Attack
           gn.gain.exponentialRampToValueAtTime(0.001, startTime + 0.5); // Decay
           
           osc.start(startTime);
           osc.stop(startTime + 0.6);
        });
        break;

      case 'error': // Forgot - Low Thud
        const errOsc = ctx.createOscillator();
        const errGain = ctx.createGain();
        errOsc.connect(errGain);
        errGain.connect(masterGain);
        
        errOsc.type = 'triangle';
        errOsc.frequency.setValueAtTime(150, now);
        errOsc.frequency.linearRampToValueAtTime(50, now + 0.2); // Pitch drop
        
        errGain.gain.setValueAtTime(0.2, now);
        errGain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        
        errOsc.start(now);
        errOsc.stop(now + 0.2);
        break;

      case 'click': // UI Click
        const clickOsc = ctx.createOscillator();
        const clickGain = ctx.createGain();
        clickOsc.connect(clickGain);
        clickGain.connect(masterGain);

        clickOsc.type = 'sine';
        clickOsc.frequency.setValueAtTime(800, now);
        
        clickGain.gain.setValueAtTime(0.05, now);
        clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        
        clickOsc.start(now);
        clickOsc.stop(now + 0.05);
        break;
      
      case 'complete': // Round Finish - Simple Major Chord
        [440, 554, 659].forEach((freq, i) => { // A Major
            const osc = ctx.createOscillator();
            const gn = ctx.createGain();
            osc.connect(gn);
            gn.connect(masterGain);
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + (i * 0.1));
            gn.gain.setValueAtTime(0.1, now + (i * 0.1));
            gn.gain.linearRampToValueAtTime(0, now + (i * 0.1) + 0.8);
            osc.start(now + (i * 0.1));
            osc.stop(now + (i * 0.1) + 0.8);
        });
        break;
        
      case 'ui_expand': // Dashboard open - Airy Swoosh
        const swooshOsc = ctx.createOscillator();
        const swooshGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        swooshOsc.connect(filter);
        filter.connect(swooshGain);
        swooshGain.connect(masterGain);

        swooshOsc.type = 'sawtooth';
        swooshOsc.frequency.setValueAtTime(100, now);
        
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(200, now);
        filter.frequency.exponentialRampToValueAtTime(2000, now + 0.3); // Filter sweep opening up

        swooshGain.gain.setValueAtTime(0, now);
        swooshGain.gain.linearRampToValueAtTime(0.05, now + 0.1);
        swooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        swooshOsc.start(now);
        swooshOsc.stop(now + 0.4);
        break;

      default:
         break;
    }
  } catch (e) {
    console.error("Audio playback failed", e);
  }
};

// --- TTS (Text to Speech) ---

const getBestVoice = (lang: string) => {
  const voices = window.speechSynthesis.getVoices();
  
  // Priority 1: "Google", "Microsoft ... Natural", "Premium"
  let best = voices.find(v => 
    v.lang.startsWith(lang.split('-')[0]) && 
    (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Premium"))
  );

  // Priority 2: Exact Lang Match
  if (!best) {
    best = voices.find(v => v.lang === lang);
  }
  
  // Priority 3: Approximate Lang Match
  if (!best) {
     best = voices.find(v => v.lang.startsWith(lang.split('-')[0]));
  }

  return best;
};

export const speakText = (text: string, lang: 'de-DE' | 'zh-CN' | 'en-US' = 'de-DE'): Promise<void> => {
  return new Promise((resolve, reject) => {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    
    // Tuning for Naturalness
    if (lang === 'de-DE') {
        utterance.rate = 0.85; // German: slower for clarity
        utterance.pitch = 1.0;
    } else if (lang === 'zh-CN') {
        utterance.rate = 0.90; // Chinese: slightly slower to sound less robotic
        utterance.pitch = 1.0;
    }

    const loadVoicesAndSpeak = () => {
        const voice = getBestVoice(lang);
        if (voice) utterance.voice = voice;
        window.speechSynthesis.speak(utterance);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = loadVoicesAndSpeak;
    } else {
      loadVoicesAndSpeak();
    }

    utterance.onend = () => resolve();
    utterance.onerror = (e) => resolve(); 
  });
};