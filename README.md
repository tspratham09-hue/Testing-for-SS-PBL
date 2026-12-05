# SpectraPulse 3D — Proof-Grade Fourier & Real-Time Signal Intelligence Suite

**Live Interactive Application:** [https://tspratham09-hue.github.io/Periodic-and-Non-Periodic-Simulation/](https://tspratham09-hue.github.io/Periodic-and-Non-Periodic-Simulation/)

## Project Overview
**SpectraPulse 3D** bridges rigorous **Continuous-Time Fourier Series (CTFS)** and **Continuous-Time Fourier Transform (CTFT)** mathematics with real-time engineering diagnostics inside an interactive 3D WebGL environment.

* **Proof-Grade Mathematical Verification (`Proof Lab`):** Every waveform is defined ideally without truncation or artificial smoothing, and independently verified in the browser using breakpoint-aware composite Simpson integration across **CTFT accuracy**, **Parseval's Theorem**, and **exact closed-form Energy**.
* **Multi-Pulse Unequal-Gap Non-Periodic Analysis ($K = 1\text{–}4$):** Compares a uniform periodic signal ($T_0$) against 3–4 non-periodic pulses separated by unequal distances ($d_1 \neq d_2 \neq d_3$):
  $$X_{\text{np}}(j\omega) = P(j\omega)\sum_{m=1}^{K} e^{-j\omega(\tau_m + t_0)}$$
* **Wiener Spectral Flatness (Periodicity Index):** Quantifies how periodic or non-periodic any signal is in real time:
  $$\text{SFM} = \frac{\exp\left(\text{mean}(\ln |X|^2)\right)}{\text{mean}(|X|^2)}, \qquad \text{Periodicity Index} = (1 - \text{SFM}) \times 100\%$$

---

## 8 Interactive Analysis & Intelligence Modes

| Mode | Engineering Capability |
| :--- | :--- |
| **Mode 1** | 3D Time-Frequency Decomposition (4 unequal-gap pulses vs. periodic CTFS harmonics) |
| **Mode 2** | Particular Frequency-Band Comparator ($[\omega_{\min}, \omega_{\max}]$ power vs. energy) |
| **Mode 3** | 3D Period Convergence Waterfall ($T_0 \to \infty$ merging CTFS into CTFT) |
| **Mode 4** | 3D Complex Phase Helix ($X(j\omega)e^{-j\omega t_0}$ time-shift visualization) |
| **Mode 5** | Energy Spectral Density $|X_{\text{np}}(j\omega)|^2$ vs. Periodic Power Spectrum $|c_k|^2$ |
| **Mode 6** | **Live Microphone 3D FFT & Real-Time Periodicity Classifier** (+ instant Demo Tone/Clap) |
| **Mode 7** | **Biomedical ECG Arrhythmia & Industrial Motor Bearing Crack Fault Lab** |
| **Mode 8** | **Interactive Judge Sandbox:** Draw any wave, watch 3D spinning Fourier Epicycles, and hear synthesized CTFS vs. CTFT audio |

---

## Repository File Structure

| File Name | Role |
| :--- | :--- |
| `index.html` | Main application shell, HUD, 7-step guided viva card, and controls |
| `style.css` | Obsidian laser-neon & projector light-mode stylesheet |
| `verification.css` | Proof Lab card styling |
| `signals_math.js` | Proof-grade CTFS/CTFT engine, breakpoint Simpson integration, Wiener SFM, and DFT |
| `live_lab.js` | Live Web Audio microphone FFT, ECG/motor fault generators, draw pad, and audio synth |
| `app_3d.js` | Clean reflection-free laser-neon Three.js 3D renderer (Modes 1–8) and 2D scope |
| `verification.js` | Automated 7-waveform Proof Lab suite and CSV proof report exporter |
