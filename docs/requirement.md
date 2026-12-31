# Requirements and acceptance criteria

| ID | Requirement | Acceptance gate | Mission 01 |
| --- | --- | --- | --- |
| F1 | Train locally on four examples | Both tasks improve in 50 epochs and rerun identically | Passed on baseline |
| F2 | Configure a network and control training | Pause freezes history, reset returns to zero, Step adds one, widths change shapes, live schedules appear in history | Sampled in Chromium |
| F3 | Import private data | Synthetic CSV supports target change and categorical inputs, rejects zero features and recovers without external requests | Passed for fixture |
| F4 | Explain results faithfully | Predictions, loss, gradients, metrics and exports match independent references including extremes | Partial, #1 and #4 |
| F5 | Compare experiments | Multiple pins survive reset, can be cleared, and history includes epoch zero | Passed for Waves |
| N1 | Preserve static delivery | No build, remote dependencies or runtime asset changes | Local pass, public HTTP pending |
| N2 | Accessible exploration | Keyboard access, announced errors and legible values at 320 px and desktop | Open, #2 and #3 |
| N3 | Responsive training | Record interaction latency and retained memory at small and largest supported configurations before raising limits | Small sample only |
| N4 | Reproducible review | Both Node suites pass on proposed changes and evidence accompanies UI changes | CI established |

Do not include private datasets or credentials in issues, tests, screenshots or commits. Distribution terms require an owner decision.
