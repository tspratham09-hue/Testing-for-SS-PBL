// =========================================================================
// live_lab.js
// Real-World National-Level Intelligence Modules:
//   * Mode 6: Live Microphone Web Audio FFT + Synthetic Tone/Clap Simulator
//   * Mode 7: Biomedical ECG Arrhythmia & Industrial Motor Bearing Crack Lab
//   * Mode 8: Judge Draw-Any-Wave Pad + Live DFT + Web Audio Signal Synth
// =========================================================================

// --- Shared Web Audio State ---
let audioCtx = null;
let micStream = null;
let micAnalyser = null;
let micTimeBuf = null;
let micFreqBuf = null;
let isMicActive = false;

// Fallback synthetic live stream for Mode 6 (works offline / without mic!)
let synthLiveMode = 'tone';   // 'tone' | 'clap' | 'chord'
let synthClapTimestamp = 0;

function ensureAudioContext() {
    if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
}

// Toggle Live Microphone capture for Mode 6
async function toggleLiveMic() {
    const btn = document.getElementById('btn_mic_toggle');
    const st = document.getElementById('mic_status_text');

    if (isMicActive) {
        if (micStream) {
            micStream.getTracks().forEach(tr => tr.stop());
            micStream = null;
        }
        isMicActive = false;
        btn.innerText = "🎙️ Start Mic";
        btn.classList.remove('mic-live-btn');
        st.innerText = "Microphone stopped. Using instant synthetic demo signal.";
        return;
    }

    try {
        const ctx = ensureAudioContext();
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const src = ctx.createMediaStreamSource(micStream);
        micAnalyser = ctx.createAnalyser();
        micAnalyser.fftSize = 1024;
        micAnalyser.smoothingTimeConstant = 0.72;
        src.connect(micAnalyser);

        micTimeBuf = new Float32Array(micAnalyser.fftSize);
        micFreqBuf = new Uint8Array(micAnalyser.frequencyBinCount);
        isMicActive = true;

        btn.innerText = "⏹ Stop Mic";
        btn.classList.add('mic-live-btn');
        st.innerText = "LIVE MIC ACTIVE: Hum a steady note (Periodic) or clap once (Non-Periodic)!";
    } catch (err) {
        isMicActive = false;
        st.innerText = "Mic permission unavailable — use Demo Tone / Clap / Chord buttons above!";
    }
}

// Instant Classroom Demo Triggers for Mode 6 (also plays audible sound!)
function triggerSyntheticDemo(type) {
    if (isMicActive) toggleLiveMic();
    synthLiveMode = type;
    synthClapTimestamp = performance.now() * 0.001;

    const st = document.getElementById('mic_status_text');
    if (type === 'tone') {
        st.innerText = "Demo: Pure 220 Hz + 2nd Harmonic → Sharp Periodic CTFS Spikes!";
        playQuickDemoSound('tone');
    } else if (type === 'clap') {
        st.innerText = "Demo: Impulse Hand Clap → Broadband Continuous Non-Periodic CTFT!";
        playQuickDemoSound('clap');
    } else {
        st.innerText = "Demo: Harmonic Triad (f0, 1.5f0, 2f0) → Multi-Spike Periodic CTFS!";
        playQuickDemoSound('chord');
    }
}

// Capture current live frame (real microphone OR synthetic demo)
function getLiveAudioFrame(tSec) {
    const timePts = new Float32Array(128);
    const freqMags = new Float32Array(96);

    if (isMicActive && micAnalyser) {
        micAnalyser.getFloatTimeDomainData(micTimeBuf);
        micAnalyser.getByteFrequencyData(micFreqBuf);

        const stepT = Math.floor(micTimeBuf.length / timePts.length);
        for (let i = 0; i < timePts.length; i++) {
            timePts[i] = micTimeBuf[i * stepT] * 2.2;
        }
        for (let i = 0; i < freqMags.length; i++) {
            freqMags[i] = micFreqBuf[i] / 255.0;
        }
    } else {
        // High-realism synthetic live signal for guaranteed zero-fail classroom demos
        const dtClap = tSec - synthClapTimestamp;
        if (synthLiveMode === 'clap') {
            const env = Math.exp(-3.2 * (dtClap % 1.8));
            for (let i = 0; i < timePts.length; i++) {
                const u = i / timePts.length;
                const burst = Math.exp(-Math.pow((u - 0.5) / 0.07, 2));
                const n = Math.sin(i * 19.7 + tSec * 40) * 0.5 + Math.cos(i * 37.3 - tSec * 25) * 0.5;
                timePts[i] = burst * n * (0.45 + 0.55 * env);
            }
            for (let i = 0; i < freqMags.length; i++) {
                const u = i / freqMags.length;
                const ripple = 0.72 + 0.22 * Math.sin(i * 0.65 + tSec * 6.0) * Math.cos(i * 0.25);
                const roll = Math.exp(-0.9 * u);
                freqMags[i] = Math.max(0.06, roll * ripple * (0.55 + 0.45 * env));
            }
        } else if (synthLiveMode === 'chord') {
            for (let i = 0; i < timePts.length; i++) {
                const u = (i / timePts.length) * 2 * Math.PI;
                timePts[i] = 0.55 * Math.sin(4 * u + tSec * 12) +
                             0.35 * Math.sin(6 * u + tSec * 18) +
                             0.25 * Math.sin(8 * u + tSec * 24);
            }
            for (let i = 0; i < freqMags.length; i++) {
                const p1 = Math.exp(-Math.pow((i - 16) / 1.1, 2)) * 0.95;
                const p2 = Math.exp(-Math.pow((i - 24) / 1.1, 2)) * 0.68;
                const p3 = Math.exp(-Math.pow((i - 32) / 1.1, 2)) * 0.50;
                const p4 = Math.exp(-Math.pow((i - 48) / 1.2, 2)) * 0.28;
                freqMags[i] = Math.min(1.0, p1 + p2 + p3 + p4 + 0.008);
            }
        } else {
            // Pure periodic fundamental + 2nd & 3rd harmonics
            for (let i = 0; i < timePts.length; i++) {
                const u = (i / timePts.length) * 2 * Math.PI;
                timePts[i] = 0.72 * Math.sin(5 * u + tSec * 14) +
                             0.28 * Math.sin(10 * u + tSec * 28) +
                             0.12 * Math.sin(15 * u + tSec * 42);
            }
            for (let i = 0; i < freqMags.length; i++) {
                const p1 = Math.exp(-Math.pow((i - 20) / 1.0, 2)) * 0.98;
                const p2 = Math.exp(-Math.pow((i - 40) / 1.0, 2)) * 0.42;
                const p3 = Math.exp(-Math.pow((i - 60) / 1.0, 2)) * 0.22;
                freqMags[i] = Math.min(1.0, p1 + p2 + p3 + 0.006);
            }
        }
    }

    // Compute Wiener Spectral Flatness & Periodicity Index live
    const powerBins = new Float32Array(freqMags.length);
    let peakIdx = 0, peakVal = 0;
    for (let i = 0; i < freqMags.length; i++) {
        powerBins[i] = freqMags[i] * freqMags[i];
        if (freqMags[i] > peakVal) { peakVal = freqMags[i]; peakIdx = i; }
    }
    const stats = computeSpectralFlatness(powerBins);
    return { timePts, freqMags, sfm: stats.sfm, periodicityPct: stats.periodicityPct, peakIdx };
}

// =========================================================================
// MODE 7: REAL-WORLD ECG ARRHYTHMIA & MOTOR BEARING CRACK SIMULATOR
// =========================================================================

// Realistic single P-QRS-T cardiac heartbeat pulse centered at t = 0
function evaluateECGBeat(dt) {
    const P = 0.14 * Math.exp(-Math.pow((dt + 0.18) / 0.045, 2));
    const Q = -0.18 * Math.exp(-Math.pow((dt + 0.04) / 0.015, 2));
    const R = 1.05 * Math.exp(-Math.pow(dt / 0.020, 2));
    const S = -0.26 * Math.exp(-Math.pow((dt - 0.04) / 0.016, 2));
    const T = 0.28 * Math.exp(-Math.pow((dt - 0.22) / 0.070, 2));
    return P + Q + R + S + T;
}

// Build healthy periodic signal + optional non-periodic anomaly & their DFT spectra
function generateFaultLabData(domain, injectFault, severity) {
    const N = 128;
    const healthy = new Float32Array(N);
    const faulty = new Float32Array(N);
    const anomalyOnly = new Float32Array(N);

    for (let n = 0; n < N; n++) {
        const u = n / N; // [0, 1) representing 4 full cycles (4 seconds)
        const t = u * 4.0;
        let hVal = 0.0;
        let fPart = 0.0;

        if (domain === 'ecg') {
            // Healthy: 4 uniform beats at t = 0.5, 1.5, 2.5, 3.5 s (60 BPM)
            for (let b = 0; b < 4; b++) {
                hVal += evaluateECGBeat(t - (0.5 + b * 1.0));
            }
            // Non-periodic fault: Premature Ventricular Contraction (PVC) wide ectopic spike at t = 1.92 s + irregular skip
            if (injectFault) {
                const dtPVC = t - 1.92;
                fPart = severity * (
                    0.95 * Math.exp(-Math.pow(dtPVC / 0.055, 2)) -
                    0.65 * Math.exp(-Math.pow((dtPVC - 0.11) / 0.075, 2))
                );
            }
        } else {
            // Industrial Rotating Motor: pure periodic shaft fundamental (f0 = 4 cycles) + 2nd & 3rd harmonics
            hVal = 0.68 * Math.sin(2 * Math.PI * 4 * u) +
                   0.28 * Math.sin(2 * Math.PI * 8 * u + 0.4) +
                   0.14 * Math.sin(2 * Math.PI * 12 * u);

            // Bearing micro-crack: non-periodic damped high-frequency impact shock at irregular times!
            if (injectFault) {
                const shock1 = (t >= 1.35) ? Math.exp(-14.0 * (t - 1.35)) * Math.sin(2 * Math.PI * 26 * (t - 1.35)) : 0.0;
                const shock2 = (t >= 2.88) ? Math.exp(-16.0 * (t - 2.88)) * Math.sin(2 * Math.PI * 29 * (t - 2.88)) : 0.0;
                fPart = severity * 0.95 * (shock1 + 0.85 * shock2);
            }
        }

        healthy[n] = hVal;
        anomalyOnly[n] = fPart;
        faulty[n] = hVal + fPart;
    }

    const dftHealthy = computeRealDFT(healthy);
    const dftFaulty = computeRealDFT(faulty);
    const dftAnomaly = computeRealDFT(anomalyOnly);

    const pHealthy = dftHealthy.slice(1).map(b => b.mag * b.mag);
    const pFaulty = dftFaulty.slice(1).map(b => b.mag * b.mag);
    const statsH = computeSpectralFlatness(pHealthy);
    const statsF = computeSpectralFlatness(pFaulty);

    // Inter-harmonic fault energy ratio (measures non-periodic spectral leakage!)
    let faultEnergy = 0.0, totalEnergy = 1e-9;
    for (let i = 1; i < dftFaulty.length; i++) {
        faultEnergy += dftAnomaly[i].mag * dftAnomaly[i].mag;
        totalEnergy += dftFaulty[i].mag * dftFaulty[i].mag;
    }
    const anomalyRatioPct = Math.min(100.0, (faultEnergy / totalEnergy) * 100.0);

    return {
        healthy, faulty, anomalyOnly,
        dftHealthy, dftFaulty, dftAnomaly,
        healthyPI: statsH.periodicityPct,
        faultyPI: statsF.periodicityPct,
        faultySFM: statsF.sfm,
        anomalyRatioPct
    };
}

// =========================================================================
// MODE 8: JUDGE INTERACTIVE DRAW-ANY-WAVE PAD + AUDIO SYNTHESIZER
// =========================================================================
const DRAW_N = 96;
let drawnSamples = new Float32Array(DRAW_N);
let drawnDFT = [];
let isDrawingOnPad = false;
let lastDrawIdx = -1;

function loadDrawPreset(type) {
    for (let i = 0; i < DRAW_N; i++) {
        const u = i / DRAW_N;
        if (type === 'square') {
            drawnSamples[i] = (u < 0.25 || (u >= 0.5 && u < 0.75)) ? 0.85 : -0.65;
        } else if (type === 'saw') {
            drawnSamples[i] = ((u * 2) % 1.0) * 1.6 - 0.8;
        } else if (type === 'ecg') {
            const t = (u * 2.0) % 1.0;
            drawnSamples[i] = evaluateECGBeat(t - 0.45) * 0.9;
        } else {
            // Irregular non-periodic burst (two unequal pulses!)
            const p1 = (Math.abs(u - 0.22) < 0.06) ? 0.9 : 0.0;
            const p2 = (Math.abs(u - 0.68) < 0.09) ? 0.9 : 0.0;
            drawnSamples[i] = p1 + p2 - 0.15;
        }
    }
    recomputeDrawnDFT();
    renderDrawPad();
    if (typeof updatePlot === 'function') updatePlot();
}

function recomputeDrawnDFT() {
    drawnDFT = computeRealDFT(drawnSamples);
}

function renderDrawPad() {
    const pad = document.getElementById('drawPad');
    if (!pad) return;
    const ctx = pad.getContext('2d');
    const W = pad.width, H = pad.height;
    ctx.clearRect(0, 0, W, H);

    // Center zero line
    ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2);
    ctx.stroke();

    // Drawn waveform
    ctx.strokeStyle = "#ffbe0b";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < DRAW_N; i++) {
        const x = (i / (DRAW_N - 1)) * W;
        const y = H / 2 - drawnSamples[i] * (H * 0.42);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
}

function initDrawPadEvents() {
    const pad = document.getElementById('drawPad');
    if (!pad) return;

    const setSampleFromEvent = (e) => {
        const rect = pad.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const ny = Math.max(-1, Math.min(1, 1 - 2 * ((clientY - rect.top) / rect.height)));
        const idx = Math.min(DRAW_N - 1, Math.floor(nx * DRAW_N));

        // Linearly interpolate between last pointer index and current index so strokes have zero gaps
        if (lastDrawIdx >= 0 && Math.abs(idx - lastDrawIdx) > 1) {
            const step = idx > lastDrawIdx ? 1 : -1;
            const startVal = drawnSamples[lastDrawIdx];
            const dist = Math.abs(idx - lastDrawIdx);
            for (let k = step; k !== (idx - lastDrawIdx) + step; k += step) {
                const frac = Math.abs(k) / dist;
                drawnSamples[lastDrawIdx + k] = startVal + (ny - startVal) * frac;
            }
        }
        drawnSamples[idx] = ny;
        lastDrawIdx = idx;

        recomputeDrawnDFT();
        renderDrawPad();
        if (typeof updatePlot === 'function') updatePlot();
    };

    pad.addEventListener('pointerdown', (e) => {
        isDrawingOnPad = true;
        lastDrawIdx = -1;
        setSampleFromEvent(e);
    });
    window.addEventListener('pointermove', (e) => {
        if (!isDrawingOnPad) return;
        setSampleFromEvent(e);
    });
    window.addEventListener('pointerup', () => {
        isDrawingOnPad = false;
        lastDrawIdx = -1;
    });

    loadDrawPreset('square');
}

// =========================================================================
// WEB AUDIO API SOUND SYNTHESIZER ("HEAR PERIODIC vs. NON-PERIODIC")
// =========================================================================
function playQuickDemoSound(kind) {
    const ctx = ensureAudioContext();
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.18, now);
    master.connect(ctx.destination);

    if (kind === 'clap') {
        const len = Math.floor(ctx.sampleRate * 0.22);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.032));
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(master);
        src.start(now);
    } else {
        const freqs = (kind === 'chord') ? [220, 330, 440] : [220, 440, 660];
        const amps = (kind === 'chord') ? [0.5, 0.35, 0.25] : [0.65, 0.25, 0.12];
        freqs.forEach((f, idx) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.frequency.setValueAtTime(f, now);
            g.gain.setValueAtTime(0.001, now);
            g.gain.linearRampToValueAtTime(amps[idx], now + 0.04);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
            osc.connect(g);
            g.connect(master);
            osc.start(now);
            osc.stop(now + 0.9);
        });
    }
}

// Synthesize the actual Fourier Series (periodic musical pitch) vs. Non-Periodic irregular clicks!
function playAudioPreview(kind) {
    const ctx = ensureAudioContext();
    const now = ctx.currentTime;
    const p = readParams();
    const mode = document.getElementById('viewMode').value;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.20, now);
    master.connect(ctx.destination);

    if (kind === 'periodic') {
        // Synthesize true PeriodicWave from either Drawn DFT (Mode 8) or analytical CTFS harmonics (Modes 1-5)
        const maxH = Math.min(24, Math.max(8, p.N));
        const real = new Float32Array(maxH + 1);
        const imag = new Float32Array(maxH + 1);

        if (mode === 'draw_epicycle' && drawnDFT.length > 2) {
            for (let k = 1; k <= Math.min(maxH, drawnDFT.length - 1); k++) {
                real[k] = drawnDFT[k].re;
                imag[k] = drawnDFT[k].im;
            }
        } else {
            const w0 = (2 * Math.PI) / p.T0;
            for (let k = 1; k <= maxH; k++) {
                real[k] = calculateSinglePulseCTFT(k * w0, p.A, p.tau, p.shape, p.wc) / p.T0;
                imag[k] = 0.0;
            }
        }

        const wave = ctx.createPeriodicWave(real, imag);
        const osc = ctx.createOscillator();
        osc.setPeriodicWave(wave);
        osc.frequency.setValueAtTime(220.0 * (4.0 / Math.max(2.0, p.T0)), now);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.001, now);
        env.gain.linearRampToValueAtTime(0.85, now + 0.05);
        env.gain.setValueAtTime(0.85, now + 0.80);
        env.gain.exponentialRampToValueAtTime(0.001, now + 1.05);

        osc.connect(env);
        env.connect(master);
        osc.start(now);
        osc.stop(now + 1.1);
    } else {
        // Play the K unequal-gap non-periodic pulses as distinct percussive transient clicks!
        const centers = getNonPeriodicCenters(p.K, p.d1, p.d2, p.d3);
        const tMin = centers[0];
        centers.forEach(c => {
            const offsetSec = (c - tMin) * 0.14; // compressed to crisp rhythmic spacing
            const dur = Math.max(0.03, p.tau * 0.045);
            const len = Math.floor(ctx.sampleRate * dur);
            const buf = ctx.createBuffer(1, len, ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < len; i++) {
                const u = (i / len) - 0.5;
                const env = evaluateSinglePulse(u * p.tau, p.A, p.tau, p.shape, p.wc);
                // Broadband transient modulated with crisp click texture
                data[i] = env * (0.55 * Math.sin(2 * Math.PI * 520 * (i / ctx.sampleRate)) + 0.45 * (Math.random() * 2 - 1));
            }
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.connect(master);
            src.start(now + offsetSec);
        });
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDrawPadEvents);
} else {
    initDrawPadEvents();
}
