# Synapse Playground

An interactive, browser-based playground for small tabular neural networks. No account, external package, server or GPU is needed to train. Open **index.html** in a recent desktop browser. GitHub Pages can serve the same files.

## A first experiment
1. Select Waves. Set the epoch limit to 30 and train. Pin the result.
2. Reset, change the rate from 0.01 to 0.001, then train for 30 epochs. Compare validation MSE and the prediction maps. A smoother curve alone does not establish better performance.
3. Select Rings or XOR for binary classification. Try changing only the activation. Click a neuron to isolate its visible connections. Move the cursor on the map to inspect a forward pass.

## Your data
Choose a UTF-8 comma-separated CSV with unique headers, 2–33 columns, 30–10,000 rows and a maximum size of 5 MB. Choose a continuous numeric target for regression or 0/1 for binary classification. Exclude IDs, leakage and missing values. Numeric category codes are treated as numbers. Convert them to text if you want one-hot encoding. Maximum 24 categories per input and 64 encoded inputs. New categories map to zero indicators. Use a representative small sample from a larger project. Files stay in memory. The app does not upload data, persist runs or use analytics.

## Model and limits
- A deterministic shuffled split (seed 42) precedes training-only scaling and category fitting. This assumes independent rows. Use time-aware or group-aware validation elsewhere if appropriate.
- The JavaScript engine trains a dense MLP with one to four hidden layers, mini-batch SGD or Adam and an optional L2 penalty on weights. Regression optimises half squared error on standardised targets and reports MSE, RMSE, MAE and R² in the original scale where applicable. Binary mode uses a sigmoid and log loss with a 0.5 accuracy threshold.
- Epoch 0 records the initial weights. Both loss curves are measured after each epoch without the penalty. The chart marks the best observed loss in text. No automatic weight restoration or early stopping. Rate and batch size can change mid-run. CSV history records their values. The other settings and selected input names are shown in pinned comparisons.
- The prediction map varies the first two encoded features across training ranges, keeping others at a fixed training row. The colour range rescales in regression. For categorical inputs this can show invalid intermediate values. Each wide layer displays its first 14 units and their visible links. Node colour shows signed activation, and edge thickness shows absolute weight.
- This teaching implementation is independent of scikit-learn. A shared architecture does not guarantee identical results. Training runs on the main browser thread, so wide networks and large samples may slow controls. No production inference or sensitive data is required.

## Development
The runtime files are index.html, style.css, engine.js and ui.js. Run `node test.js` to check deterministic learning, CSV handling, feature selection and parameter counts. To host, enable GitHub Pages from the main branch and root directory. No build step is needed. Avoid committing private datasets.
