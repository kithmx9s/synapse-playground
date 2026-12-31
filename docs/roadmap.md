# Proposed roadmap

| Mission | Priority and dependency | Completion criterion |
| --- | --- | --- |
| 01 Foundation | Current baseline | Repeatable engine and UI evidence, documentation, remote checks and tracked gaps. See [report](report.md). |
| 02 Scientific reliability and accessible inspection | P1 before extending visuals | Resolve [milestone 1](https://github.com/kithmx9s/synapse-playground/milestone/1), test extreme logits and constant targets, verify keyboard parity, slice constraints and readable status. |
| 03 Explain one example | P1 after 02 | Trace forward values, gradients and live equations against reference tests. Add guided exercises and controlled parameter edits. |
| 04 Repeatable experiments | P2 after trace semantics | Round-trip model and run state, reproduce next update and compare optimisers and rates over fixed seed sets. |
| 05 Data and performance | P2 after state schema | Validate transformations, profile workers and prove cancellation and parity before increasing dataset limits. |
| 06 Extensions | P3 after measured demand | Evaluate architecture tools, loss slices and baseline algorithms separately. Require a teaching objective and correctness oracle per addition. |

CNNs and remote computing remain exploratory. See [feasibility analysis](futureImp.md). Use issue titles with P1 for correctness or access blockers, P2 for interpretation or reproducibility and P3 for optional extensions. Work on focused branches with conventional commits. Link issues in pull requests, review updated documentation and CI, then verify Pages after approved merges.
