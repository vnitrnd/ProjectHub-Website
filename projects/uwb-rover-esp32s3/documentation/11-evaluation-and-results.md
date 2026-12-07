# Evaluation and Results

## What the report records

The report includes an example mission on a 600 × 400 cm anchor rectangle. For one destination at (420, 260) cm, the rover stopped 18 cm from the target, inside the configured 25 cm arrival tolerance, and the reported position residual was 7.2 cm.

This is a single example described alongside a screenshot; it is not a repeated accuracy trial or an independent measurement of ground truth.

## Performance table status

The report's general performance table is explicitly marked as example values to replace with final measurements before submission. It lists static position error of 10-15 cm, residual of 20-30 cm, final arrival error of 15-20 cm, 10 Hz updates, and survey time of 60-120 seconds. Because the table itself labels these as provisional/example values, this documentation does **not** present them as validated results.

The report also quotes approximately ±10 cm as the ranging accuracy expected from the board. That is a component-level figure, not a guarantee of system-level position or navigation accuracy in every layout.

## How to validate a rover build

A repeatable evaluation should record the test conditions and compare estimates with an independent reference:

1. Measure the anchor coordinates and heights with a tape or other independent method.
2. Mark several target positions inside the anchor polygon, including the centre and points near each edge.
3. At each point, hold the rover still and record repeated UWB positions, residuals, missing ranges, and update timestamps.
4. For navigation trials, record the commanded destination, final position measured independently, arrival tolerance, run time, battery state, floor surface, and any stops/retries.
5. Repeat each trial and report sample count, mean, median, spread, and outliers.
6. Keep static positioning, final arrival error, and range residual as separate metrics; they measure different things.

## Interpreting residuals

The firmware's residual measures agreement between the solved point and the same corrected UWB ranges used to compute it. It is useful for identifying inconsistent ranges, but it is not independent ground truth. A low residual cannot by itself prove that the rover is at the correct physical position if anchor coordinates or heights are wrong.

## Known test scope

The report describes a flat indoor arena and a four-anchor layout. It does not establish performance through walls, around obstacles, or in a mine. Results depend on anchor geometry, line of sight, height settings, radio bias, floor grip, motor calibration, and battery voltage. See [limitations](12-troubleshooting-and-limitations.md).
