# Development and testing

Use the existing Synapse checkout or clone https://github.com/kithmx9s/synapse-playground.git. For this audit switch to feature/mission-01-engineering-foundation. Run commands from the repository root.

```sh
node test.js
node tests/science.js
python3 -m http.server 8000 --bind 127.0.0.1
```

Leave the server running and open the loopback site on port 8000. In a second shell run the optional browser test.

```sh
python tests/browser.py
git status --short
```

Stop the server with Ctrl+C. The server exposes the checkout locally. Keep private files elsewhere. Cloud Chromium blocks file URLs. Node 24.22.3, Python 3.12.14, Git 2.56.1, GitHub CLI 2.46.0, Chromium 156.0.8078.79 and Python Playwright 1.62.0 were present. The optional test uses /usr/bin/chromium and rewrites the two evidence PNGs. Outside this image use a virtual environment with Playwright 1.62.0 and a compatible system Chromium. Run without Python assertion optimisation. The application itself needs only a modern browser.

## Layers of evidence
- Existing Node suite runs all four datasets twice, requires exact repeatability and improvement, and checks parsing, preparation, shapes and finite SGD scores.
- Science suite perturbs every parameter by ±10⁻⁵ and compares the central difference to backward at tolerance 10⁻⁷. It checks initialisation bounds, predictions, scaled metrics, binary threshold, partial batches, weight-only L2, two Adam steps and held-out mutations. The extreme logit output is a diagnostic, not a passing accuracy assertion.
- The Chromium test checks pause stability, reset, completion, settings, pinning, download contents, validation MSE recomputed from predictions, cursor and selected activation text, layer visibility, all samples, theme, synthetic CSV import, target and feature changes, invalid input recovery and requests. It prints responsive and performance observations. Inspect [desktop](evidence/waves.png) and [mobile](evidence/rings.png) for curve, colour and layout regressions.
- Push and pull request CI runs both Node scripts with read-only contents access. The [first run](https://github.com/kithmx9s/synapse-playground/actions/runs/52935600045) passed. Review test changes with the implementation, rerun browser checks for UI changes and update evidence only deliberately.

## Limits
The browser test reads some internal state. Shared formatting and point helpers cannot independently prove spatial accuracy. No pixel oracle, screen reader, physical touch device, cross-browser matrix, exhaustive CSV fuzzing, maximum-size stress test or long soak was run. Check Pages separately after any approved merge.
