# Mathematical foundations

## Data and initial state
The LCG uses multiplier 1664525, increment 1013904223 and modulus 2³². Seeds 182, 42 and 123 drive samples, Fisher–Yates partitioning and network draws respectively. Epoch shuffling continues the weight stream. Changing widths also changes batch order, a confound for architecture comparisons.

For N rows, training uses the first floor(fN) shuffled rows. Fit population mean μ and standard deviation σ on training only. Transform numeric inputs to (x−μ)/σ with divisor 1 for zero spread. Each training category has a separate indicator. Unseen levels give zeros. Regression targets use the same standardisation and reject σ below 10⁻¹². Binary labels stay 0 or 1. A random holdout assumes independent examples. It does not prevent duplicate, group, temporal or proxy leakage.

## Dense layers
For n inputs and m outputs, each unit stores n weights followed by a zero-initialised bias. Glorot uniform draws have bounds ±√(6/(n+m)) and ideal variance 2/(n+m). Parameter count is Σ(n+1)m. For input activations a₀=x, each layer computes z=Wa+b and then a=φ(z).

| Hidden φ | Derivative used by backward |
| --- | --- |
| max(0,z) | 1 for positive activation, otherwise 0 including the kink |
| tanh(z) | 1−a² |
| 1/(1+exp(−z)) | a(1−a) |

Regression uses a linear output p and objective (p−y)²/2 in standardised units. Binary mode uses sigmoid p and objective −y log p−(1−y)log(1−p). By the chain rule both output deltas are p−y. Hidden deltas are (Wᵀδ_next) multiplied elementwise by φ′, using the next layer's weights. Gradients accumulate δa_prevᵀ and δ for biases.

## Updates
For actual batch size B, d=Σg/B+λw with the penalty omitted for biases. This is the derivative of mean data loss plus λ‖W‖²/2. SGD subtracts ηd. Adam updates m=0.9m+0.1d and v=0.999v+0.001d² from zero, divides each by 1−βᵗ for its respective decay and subtracts η m̂/(√v̂+10⁻⁸). The step t counts batches including a short final batch. L2 enters both moments, unlike decoupled AdamW.

## Reported quantities
Regression predicts μ+σp. With residual e=σ(p−y), MSE=mean(e²), RMSE=√MSE, MAE=mean(|e|), R²=1−Σe²/Σ(σ(y−mean(y)))². A constant validation target makes R² undefined. Binary accuracy counts matching labels at p≥0.5. The binary scorer floors true-class probability at 10⁻¹⁵ before taking negative logs. See [numerical defects](problems.md). Only task-appropriate fields from score should be used. Neither curve includes L2. Best observed validation loss does not restore earlier weights.
