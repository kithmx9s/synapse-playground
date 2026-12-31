# Experiment log · 2026-12-31

Baseline 5864d39, test harness ebed72f. See [commands](testing.md) and [seeds](mathematical_foundations.md).

## Deterministic training
Each sample used 800 rows, noise 0.1, inputs X₁ and X₂, 640 training rows, 160 validation rows, 2→8→4→1 ReLU, Adam at 0.01, batch 32 and L2 0.0001. Expected lower held-out loss than epoch zero and identical repeated runs. Both conditions passed for each sample at epoch 50.

| Sample | Validation quantity | Result |
| --- | --- | ---: |
| Waves | MSE | 0.0138423984 |
| Saddle | MSE | 0.0048761963 |
| Rings | Log loss | 0.0760836031 |
| XOR | Log loss | 0.2401245844 |

Waves at epoch 30 yielded 0.015530439718881706 in the browser download and 0.0155 on screen and in the pin. The desktop capture shows the best epoch was 29. One seed and repeated use of validation data cannot establish generalisation or optimiser superiority.

## Reference tests
For one 2→3→2→1 network per activation and task, expect agreement away from ReLU corners. All 120 parameter checks passed with maximum absolute error 5.92 × 10⁻¹¹. Replacing a validation row with an extreme value and an unseen category left training rows and target statistics unchanged. Two adverse metric examples are recorded in [problems](problems.md).

## Browser observations
At widths 1024, 390 and 320 px document widths matched viewports. Curve widths were 684, 341 and 275 px. At 320 px, Waves with hidden widths 16 and 4, Tanh, SGD, rate 0.001, batch 16 and L2 0.01 took 259.2 and 223 ms for two groups of ten synchronous reset and single-step cycles. After forced GC, JS heap used 2,640,672, 2,641,384 and 2,642,536 bytes at cycles 0, 10 and 20. This short sample shows little retained growth. It excludes full browser memory and does not rule out leaks. Timings include drawing commands but exclude timer waits and deferred painting.
