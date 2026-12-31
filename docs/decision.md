# Mission 01 decisions

| Choice and mechanism | Reason and alternative | Cost and verification |
| --- | --- | --- |
| Retain the four static assets on main and isolate audit additions on a branch | Pages can deliver the app directly. A framework or bundler adds no mathematical capability to this audit. | Global state remains. Compare runtime paths against 5864d39 and inspect browser requests. |
| Test the training objective with central differences | Symmetric perturbations approximate a derivative with second-order truncation error for smooth functions. A falling curve alone can hide incorrect gradients. | Two evaluations per parameter are practical on tiny networks. Avoid kinks and compare all layers to analytic gradients. |
| Keep engine checks in Node CI and browser automation optional | Node uses built-in assertions and the same engine as the page. Full browser CI would require extra installation and rendering controls. | UI regressions can pass CI. Run the separate browser script on UI changes and review evidence. |
| Record defects before changing numerical semantics | Stable logit loss and constant-target handling would change historical reports. Silently changing the baseline would obscure comparisons. | Known defects remain until the next milestone. Add regression assertions alongside fixes using the adverse examples. |
| Retain local-only data handling | File and Blob APIs avoid an upload service and its retention risks. | No cross-device persistence. Inspect requests during import and export and keep fixtures synthetic. |

See [formulas](mathematical_foundations.md) for the training and evaluation conventions. Glorot is a reasonable shared baseline. He scaling may suit ReLU, but changing it needs controlled multi-seed comparisons.
