# Position Estimation

## From four ranges to a point

Each anchor supplies a distance to the rover tag. After corrections, a horizontal range $h_i$ defines a circle around anchor $(x_i,y_i)$. The rover position is the point that best agrees with the valid circles.

The firmware's processing pipeline is:

1. Reject single-sample spikes with a median of the latest three readings.
2. Subtract the per-anchor calibration offset.
3. Convert the three-dimensional slant distance to a horizontal distance using entered heights.
4. Solve the two-dimensional multilateration problem with linear least squares.
5. Clamp a fix to a bounded region, report its residual, and smooth it with an exponential moving average.

The report describes processing at up to 10 updates per second.

## Median filter

For each anchor, the estimator uses the median of up to three recent samples:

$$\hat d_i[k] = \operatorname{median}(\tilde d_i[k],\tilde d_i[k-1],\tilde d_i[k-2]).$$

This rejects one isolated wild reading without averaging it into the estimate. The tradeoff is up to roughly one sample of delay.

## Per-anchor range offset

A calibration value $c_i$ is subtracted from the filtered range:

$$d'_i = \hat d_i - c_i.$$

If the corrected result is not positive, that anchor is discarded for the current fix. To estimate an offset, compare a measured range with a tape-measured distance at a known location, accounting for height difference when applicable.

## Height correction

The UWB measurement is a slant range in 3-D. With anchor height $z_i$ and tag height $z_t$, the horizontal range used by the 2-D solver is:

$$h_i = \sqrt{(d'_i)^2 - (z_i-z_t)^2}.$$

If $(d'_i)^2 \le (z_i-z_t)^2$, the measurement cannot produce a valid horizontal range and is discarded. For example, with a 125 cm height difference and a 300 cm corrected slant range, the horizontal range is about 272.7 cm. Treating the slant range as horizontal would introduce a significant position bias.

## Linear least-squares multilateration

For each valid anchor:

$$(x-x_i)^2+(y-y_i)^2=h_i^2.$$

Subtract the equation for a reference anchor $r$ from each other anchor equation to cancel the quadratic terms:

$$2(x_i-x_r)x + 2(y_i-y_r)y = (x_i^2-x_r^2)+(y_i^2-y_r^2)-(h_i^2-h_r^2).$$

Stacking these rows gives $A\mathbf{x}=\mathbf{b}$. With at least three valid ranges, the firmware solves the two-variable normal equations in closed form. If the geometry is nearly collinear, the matrix is singular or poorly conditioned and the fix is rejected.

The residual is the root-mean-square difference between each corrected range and the distance predicted from the solved position:

$$\rho = \sqrt{\frac{1}{m}\sum_{i=1}^{m}\left(\sqrt{(x-x_i)^2+(y-y_i)^2}-h_i\right)^2}.$$

A small residual means the circles agree with one another; it is not an independent measurement of absolute accuracy. A large residual can indicate a blocked path, incorrect coordinates or heights, or a moved anchor.

## Bounds and smoothing

The report describes clamping a solved point to the anchor bounding box with a margin based on the box dimensions, then smoothing each new fix with:

$$\mathbf f[k]=\mathbf f[k-1]+\alpha(\mathbf x[k]-\mathbf f[k-1]),\qquad \alpha=0.4.$$

The web map marks a clamped point with a red ring. If clamping happens repeatedly, investigate the anchor survey, heights, line of sight, and range offsets before attempting autonomous motion.

## Geometry and operating region

Four anchors surrounding the work area give better crossing angles between range circles than anchors clustered on one side. A rectangle is a convenient layout. Accuracy degrades outside the anchor polygon; the firmware restricts destinations to the surveyed area and the map can clamp noisy fixes to a bounded box.

For anchor coordinate generation and survey error handling, see [anchor survey](07-anchor-survey.md).
