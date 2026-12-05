// =========================================================================
// verification.js · Proof Lab
// Adds a "Proof Lab" card to the bottom of the sidebar. Each waveform is checked
// three ways. Every test integrates the plotted signal or sums the spectrum
// directly, so none of them assumes the closed-form result it is testing:
//   1. CTFT:    analytic X(jω) vs numerical ∫ x(t) e^(-jωt) dt
//   2. Parseval (CTFS): time-average power vs Σ |ck|²
//   3. Energy:  closed form (getWaveformDetails) vs ∫ x(t)² dt
// Requires signals_math.js v3. Load this file after app_3d.js.
// =========================================================================
(function () {
    'use strict';

    const SHAPES = [
        ['rect', 'Rectangular'], ['tri', 'Triangular'], ['gauss', 'Gaussian'],
        ['cosine', 'Cosine burst'], ['exp', 'Double-sided exp'],
        ['sinc_pulse', 'Sinc pulse'], ['damped', 'Damped cosine']
    ];
    const TOL = { ctft: 1e-2, parseval: 1e-3, energy: 1e-3 };   // relative pass limits
    const tick = () => new Promise(resolve => setTimeout(resolve, 0));
    const relErr = (a, b) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-12);
    let lastRows = null, lastParams = null;

    function checkShape(shape, label, p) {
        const ctft = verifyAnalyticCTFT(p.A, p.tau, shape, p.wc, p.K, p.d1, p.d2, p.d3, p.t0);
        const par = verifyPeriodicParseval(p.A, p.T0, p.tau, shape, p.wc);
        const det = getWaveformDetails(p.A, p.tau, shape, 1, p.wc);
        const eNum = computeNonPeriodicTotalEnergy(p.A, p.tau, shape, p.wc, 1, 0, 0, 0);
        const energy = relErr(eNum, det.singleEnergy);
        const pass = ctft.maxRelErr < TOL.ctft && par.relErr < TOL.parseval && energy < TOL.energy;
        return { label, ctft: ctft.maxRelErr, parseval: par.relErr, energy, pass };
    }

    async function runSuite() {
        const btn = document.getElementById('proofRun');
        const status = document.getElementById('proofStatus');
        btn.disabled = true;
        try {
            const p = readParams();
            const rows = [];
            for (const [shape, label] of SHAPES) {
                status.textContent = `Checking ${label}…`;
                await tick();                          // let the browser paint the status line
                rows.push(checkShape(shape, label, p));
            }
            lastRows = rows;
            lastParams = p;
            status.textContent = `Finished at ${new Date().toLocaleTimeString()}.`;
            render(rows);
            console.table(rows);
        } catch (err) {
            status.textContent = 'Check failed: ' + err.message;
            console.error(err);
        } finally {
            btn.disabled = false;
        }
    }

    function render(rows) {
        const passed = rows.filter(r => r.pass).length;
        const worst = Math.max(...rows.map(r => r.ctft));
        const pill = ok => `<span class="proof-pill ${ok ? 'proof-pass' : 'proof-fail'}">${ok ? 'PASS' : 'CHECK'}</span>`;
        const sci = x => x.toExponential(1);
        document.getElementById('proofOut').innerHTML = `
            <p class="proof-verdict">${passed} of ${rows.length} waveforms verified.
               Worst CTFT error <strong>${(worst * 100).toFixed(3)} %</strong>.</p>
            <table class="proof-table">
                <thead><tr><th>Waveform</th><th>CTFT</th><th>Parseval</th><th>Energy</th><th></th></tr></thead>
                <tbody>${rows.map(r => `
                    <tr><td>${r.label}</td><td>${sci(r.ctft)}</td><td>${sci(r.parseval)}</td>
                        <td>${sci(r.energy)}</td><td>${pill(r.pass)}</td></tr>`).join('')}</tbody>
            </table>`;
        document.getElementById('proofExport').disabled = false;
    }

    function exportReport() {
        if (!lastRows) return;
        const p = lastParams;
        const header = [
            `# Proof Lab report, generated ${new Date().toISOString()}`,
            `# K=${p.K}, A=${p.A}, T0=${p.T0} s, tau=${p.tau} s, wc=${p.wc} rad/s, t0=${p.t0} s`,
            `# gaps d1=${p.d1} s, d2=${p.d2} s, d3=${p.d3} s`,
            `# pass limits (relative): CTFT ${TOL.ctft}, Parseval ${TOL.parseval}, energy ${TOL.energy}`,
            'Waveform,CTFT_rel_error,Parseval_rel_error,Energy_rel_error,Result'
        ];
        const body = lastRows.map(r => [
            r.label, r.ctft.toExponential(3), r.parseval.toExponential(3),
            r.energy.toExponential(3), r.pass ? 'PASS' : 'CHECK'
        ].join(','));
        downloadText([...header, ...body].join('\n') + '\n', `Proof_Report_K${p.K}_T0_${p.T0}.csv`);
    }

    function mount() {
        const sidebar = document.querySelector('.sidebar');
        if (!sidebar || document.getElementById('proofCard')) return;
        const card = document.createElement('div');
        card.id = 'proofCard';
        card.className = 'control-group proof-card';
        card.innerHTML = `
            <span class="section-title">Proof Lab</span>
            <div class="mini-hint">Each waveform is checked against direct integration of the plotted signal.</div>
            <button id="proofRun" class="proof-run">Run proof suite</button>
            <div id="proofStatus" class="mini-hint"></div>
            <div id="proofOut"></div>
            <button id="proofExport" class="proof-export" disabled>Download report (CSV)</button>`;
        sidebar.appendChild(card);
        document.getElementById('proofRun').addEventListener('click', runSuite);
        document.getElementById('proofExport').addEventListener('click', exportReport);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
    else mount();
})();
