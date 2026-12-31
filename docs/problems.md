# Open findings

All remedies below are proposed. The baseline runtime remains unchanged. Issue numbers refer to the [Synapse tracker](https://github.com/kithmx9s/synapse-playground/issues).

| Priority | Evidence and cause | Remedy and acceptance test |
| --- | --- | --- |
| P1 #1 | A wrong binary prediction at logit 100 scores 34.538776 instead of approximately 100. Network.score floors probabilities after sigmoid saturation. Curves, pins and exports inherit the cap. | Retain the logit and compute max(z,0)−yz+log1p(exp(−abs(z))). Test ±100 with both labels and ordinary values against analytic BCE. |
| P1 #4 | Ten identical targets of 1 with zero predictions produce R² ≈ −8.11 × 10³¹. Summing y/N leaves a tiny artificial variance. | Detect equal targets directly, use stable variance and verify null, the UI dash and blank CSV field. Preserve genuinely small nonzero variance. |
| P1 #2 | At 320 px limit 0 and Step sets a hidden state message. CSS hides state through 700 px. Canvas names exist but map and node inspection require pointer events. | Keep errors visible and announced. Add keyboard equivalents and text values. Test keyboard-only use and screen readers across breakpoints. |
| P2 #3 | Source review shows independently varying category indicators can create impossible samples. A constant regression grid maps to the low colour. Edges saturate above magnitude 5/3.7. The output activation is standardised while the map uses target units. | Constrain categorical slices, label scales and saturation, render constants neutrally and verify with hand-computed fixtures. |

## Reproduce the constant-target case
Run from the checkout root.

```sh
node -e 'const {Network}=require("./engine"); const n=new Network([1,1],"Tanh",false); n.layers[0].w.fill(0); console.log(n.score(Array(10).fill({x:[0],y:1}),1))'
```

## Further risks from source review
- The map recomputes 1,296 forward passes on every pointer move. Full scoring and drawing share the training thread. Profile large configurations, cache the grid until model changes and measure interaction latency before moving computation.
- At 320 px the chart's 16 px bitmap labels scale to about 5 CSS px. Positive and negative edges rely on colour. Provide accessible tables and zoomable drawing.
- Pins grow until cleared and mixed schedules lose detail in the summary. History omits architecture and source identity. Keep export and pin together for interpretation. File names and feature names may appear in screenshots.
- The CSV parser toggles quote state even inside unquoted fields. A single malformed numeric field may turn a column categorical. Add strict parsing fixtures and show inferred types. No training split stratification or user-level group isolation exists.
- One seed stream couples initialisation and shuffling. Separate streams for controlled architecture experiments and version any resulting baseline changes.
