# Deferred capabilities

These are proposals. Effort is relative to the current static MLP. High feasibility means existing data structures support a prototype. Medium requires new state or algorithms. Low requires new infrastructure.

| Capability | Feasibility / effort | Learning value and prerequisite |
| --- | --- | --- |
| Interactive forward pass, live equations and neuron inspection | High / medium | High. Capture one input, pre-activations and units, then reconcile each weighted sum. |
| Interactive backward pass and gradient views | High / medium | High. Keep separate per-example and averaged gradients with finite-difference references. |
| Individual weight and bias editing | High / medium | High. Pause first and define history and Adam moment reset semantics. |
| Rate sweeps and optimiser comparisons | High / medium | High. Hold splits, initial weights, batch order and update budget fixed. |
| Loss landscape slices | Medium / high | Medium. Label two varied parameters and freeze all others to avoid suggesting a global picture. |
| Custom architecture builder | Medium / high | Medium. Extend current sequential widths only after shape validation and parameter budgets. |
| Advanced preprocessing | Medium / high | High. Store fitted transforms and test temporal and group splits for leakage. |
| Experiment save and restore, model import and export | Medium / high | High. Version schemas, validate dimensions and numbers, preserve RNG and moments for exact continuation. Exclude raw rows by default. |
| Web Worker execution and larger datasets | Medium / high | Medium. Profile first, define cancellation, transfer costs and parity checks before raising caps. |
| Guided experiments | High / low | High. Use validated predictions and prompts about overfitting and controlled comparisons. |
| Other algorithms | Medium / medium | High. Start with linear and logistic baselines using shared splits and metrics. |
| CNN visualisation | Medium / high | Medium. Requires tensor shapes, convolution references and accessible spatial views. |
| Optional cloud compute | Low / high | Low for current small tasks. Require demonstrated demand, opt-in, privacy review, deletion controls and budgets. |

Research questions include how seed variance affects rankings, whether gradient inspection improves error diagnosis and when worker overhead outweighs reduced interaction latency.
