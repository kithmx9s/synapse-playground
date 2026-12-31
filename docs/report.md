# Synapse · Mission 01 engineering report

**PARTIAL · 2026-12-31**. The development workflow is usable. Public HTTP verification and Project administration remain blocked. Numerical reporting and accessible inspection have confirmed defects. This audit changes no product code.

## Repository and delivery
The original checkout on work matched remote HEAD 5864d394d21e5233d355bb6182d6796d5ea7d490. Main was the sole remote branch and default. The two original commits are in the [timeline](timeline.md). All eight original files were reviewed, including README, .nojekyll, tests and ignore rules. No existing repository workflow file, open issues, open pull requests or open milestones were found at discovery.

GitHub reported Pages built from main at the root, with a successful deployment for that SHA. The proxy denied CONNECT to [the public site](https://kithmx9s.github.io/synapse-playground/) with 403. This does not establish an outage. Verify the root and three linked assets on a permitted network and repeat Waves training there.

## Inventory and evidence

| Area | Finding |
| --- | --- |
| Runtime | Static HTML, CSS and JavaScript, Canvas 2D, custom dense engine. Node and Chromium checks work without app package installation. See [architecture](architecture.md). |
| Training | Both tasks and all four samples ran. ReLU, Tanh and Sigmoid were checked numerically. Adam, SGD, learning rate, batch, L2, pause, reset, step, add/remove layer and width changes exercised. |
| Data | CSV, feature and target selection, one-hot encoding, scaling and invalid-selection recovery exercised. Split and noise controls reviewed in source. |
| Visuals | Curves, validation text, map, node inspection, signed weight drawing, light and dark layouts observed. Cursor and selected activation text checked against engine state. Individual edge pixels and every grid cell remain unverified. |
| Comparison | Pinned summaries, mixed schedule, clearing and downloaded history exercised. No restorable model. |
| Quality | Both Node suites and local Chromium scenario passed. [Results](experiment.md) include gradient errors, losses and memory. See [test scope](testing.md) and [requirements](requirement.md). |

## Scientific judgement and technical debt
Ordinary gradients, updates and preprocessing agree with the sampled [mathematical references](mathematical_foundations.md). Clipped log loss and unstable constant-target R² can mislead learners. The UI can faithfully reproduce an incorrect metric. Fix those defects and inaccessible feedback before extending visualisations. Mutable shared buffers, tightly coupled drawing and training, compressed source and synchronous redraws complicate future work. See [findings](problems.md) and [decisions](decision.md).

## Privacy, security and distribution
Only four local asset requests were observed. Imported fields enter text nodes or option labels. The history export uses metrics and fixed configuration choices. No external analytics or persistence path was found. Validate untrusted files and avoid sensitive data. Size limits do not guarantee responsiveness. A public host can log asset requests. Ignore rules cover CSV, environment files, Node modules and local Python artefacts, but cannot prevent intentional staging or protect served files.

GitHub reports no licence and no licence file was present. Keep rights reserved pending an owner discussion of reuse, attribution, contributions and third-party provenance. No licence was chosen.

## Workflow and outstanding access
The feature/mission-01-engineering-foundation branch contains read-only Node CI. Four [issues](https://github.com/kithmx9s/synapse-playground/milestone/1) track the next milestone. Repository GraphQL returned zero linked Projects. Owner-wide listing and creation of SYNAPSE — Engineering Mission Control were denied by the integration. Check existing owner boards with Projects access before creating or linking one. Use Backlog, In progress, Review and Done with milestone and priority fields. Main remains unchanged.

Follow the [roadmap](roadmap.md) and [deferred feature assessment](futureImp.md). Recheck unresolved access and deployment evidence before upgrading the verdict.
