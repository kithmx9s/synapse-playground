# Architecture at 5864d39

Synapse runs in one browser tab. Opening the static document loads style.css, then two classic scripts in order. There is no package manifest, compilation, external font, API or database. An empty .nojekyll supports static Pages delivery.

| Component | Responsibility | Depends on |
| --- | --- | --- |
| index.html | Controls, guide dialog, network, curve and map canvases | Relative asset paths |
| style.css | Theme variables, grid and breakpoints at 1080 and 700 px | HTML structure |
| engine.js | Generators, CSV parser, split and transforms, dense Network | JS numbers and Float64Array, optional CommonJS export |
| ui.js | DOM handlers, training loop, measurements, drawing, pins and download | Engine globals, DOM, Canvas 2D, File, Blob, timers |
| test.js and tests/science.js | Determinism and independent numerical checks | Node strict assertions and engine exports |
| tests/browser.py | Local interaction and screenshot checks | Optional Playwright and Chromium |

## Data flow
1. A seeded generator or local File.text produces a table. Target selection rebuilds the checkbox list. ID and index headers default off.
2. Reset cancels the timer, clears history and prepares training and validation rows. It constructs new parameters and measures epoch zero. Pins survive reset.
3. Each synchronous epoch shuffles a copy of training rows and updates mini-batches. Both partitions are scored before a history row is appended. The next timer waits 65 ms after work.
4. Drawing samples a 36 × 36 grid, runs the cursor input again for node activations and draws both curves from history. Forward calls reuse layer buffers. A backward call must immediately follow its own forward pass.
5. Pin stores a text summary in the DOM. History downloads as CSV via a temporary object URL. Neither output restores training state.

The UI owns mutable global state. Keep engine tests independent of rendering. A future worker would need to own model buffers and publish consistent snapshots to avoid mixing epochs.
