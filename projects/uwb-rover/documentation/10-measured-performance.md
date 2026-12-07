# 10. Measured performance

What the real rover measured in two indoor test runs: a short run of 391 s with seven trips, and a long run of 19.5 minutes with 36 targets. **All positions are the rover's own UWB estimates, not an independent reference.**

## Summary

| Quantity | Measured |
|---|---|
| Positions per second | 5.5 |
| Anchor replies | 92 to 100 % per anchor |
| Position noise, rover standing (Kalman filter) | median 0.2 cm step to step, 95 % within 1.5 cm |
| Distance scatter (fit error) | median 6 to 12.5 cm |
| Turn accuracy (gyro, end of turn) | mean 1.7°, 90 % within 3.0°, worst 7.4° |
| Final distance to the target (7 trips) | mean 8.6 cm; 4 of the 5 targets inside the area within 10 cm |
| Speed at PWM 110 / 130 | 0.52 / 0.92 m/s (backwards at PWM 110: 0.42 m/s) |
| Position lag with a median filter (before the Kalman filter) | 0.35 s, 18 to 32 cm of travel |

## Test set-up

The four anchors stood on tripods at the corners of an area of roughly **5.8 m × 2.7 m** in a corridor, their antennas 1.319 m above the floor; the tag was 0.245 m above the floor. The corridor, with its tiled floor, glass doors and notice boards, is a reasonable stand-in for a mine gallery's reflections, but not for its rock, dust and distances.

![The test area](assets/images/test-area.jpg)

## Trips to clicked targets

Seven complete trips in the short run. The final error is the distance from the target to the median position 0.3 to 2.5 s after the rover stopped. "Near" means the trip ended because further corrections stopped getting closer.

| Trip | Target (x, y) m | Where | Start distance m | Result | Time s | Moves | Final error cm |
|---|---|---|---|---|---|---|---|
| 1 | (3.97, 2.26) | inside | 3.10 | arrived | 35.5 | 5 | 10.2 |
| 2 | (6.54, 1.61) | outside | 5.71 | near | 47.5 | 8 | 18.4 |
| 3 | (0.59, 0.99) | inside | 6.11 | arrived | 20.6 | 3 | 4.3 |
| 4 | (5.12, 2.48) | inside | 4.72 | arrived | 30.6 | 3 | 7.8 |
| 5 | (2.21, 0.08) | inside | 3.80 | near | 41.5 | 7 | 6.1 |
| 6 | (6.38, 1.40) | outside | 4.37 | arrived | 16.7 | 3 | 10.9 |
| 7 | (0.67, 1.22) | inside | 5.74 | arrived | 37.8 | 6 | 2.2 |
| **Mean** | | | 4.79 | 5 of 7 arrived | 32.9 | 5.0 | **8.6** |

The two targets outside the anchor area ended furthest away, as expected: outside the area all anchors lie on one side, the distance circles cross at shallow angles, and the same distance error moves the position further. This run still used the earlier navigation (median filter, timed corrections). Its many short corrections are why the final firmware stops by position, uses a 20 cm radius and corrects with one slow straight move.

## Turn accuracy

The rover made 42 turns on the spot in the short run. The heading error when the drive started was **1.7° on average**, 90 % of turns ended within 3.0°, and the worst was 7.4°. Over a 3 m leg, 1.7° means about 9 cm sideways at the end, which the cross-track correction while driving reduces further.

## Radio and position statistics

The long run of 19.5 minutes logged **6434 ranging cycles**, 5.5 per second, with no gap longer than 0.5 s. A0 was silent for one full minute when its power supply switched off; A3 dipped to 82 % at times.

| Quantity | Measured | What it led to |
|---|---|---|
| Cycles with all four / three anchors | 88.6 % / 10.7 % | three-anchor positions weighted by their geometry |
| Gyro reconnects | 150, one every 7.8 s, two thirds while standing | gaps bridged for 0.7 s; gyro on the 5 V supply |
| Position steps while standing | median 0.2 cm, 95 % within 1.5 cm | the filter removes the jitter |
| Fit error | median 12.5 cm, 95 % within 25 cm | tag on a mast, away from metal and motors |
| Position jumps over 25 cm while driving | 197, only 20 with a missing anchor | the filter's heading assumption is guarded |
| Targets | 24 of 36 arrived; median 4 moves; 40 back-up moves | 20 cm radius, straight slow corrections |

The fit error is how well the four distances agree with one position. Assuming a different antenna height or a constant offset per anchor reduced it only from 12.5 to about 10.5 cm, so it is scatter of the individual distances, typical for a tag mounted low near metal, motors and the battery, rather than a setting error.

## What the numbers do not show

- All positions, including the final errors, are the rover's own estimates. A tape-measured grid or a camera above the area would also capture the systematic part of the distance errors.
- The number of trips is small and all tests were in one indoor area.
- The two runs used earlier versions of the navigation; the final firmware was built from their findings and has not yet been measured as a separate series.
- A real mine adds rock, dust, humidity, longer distances and moving machinery, which will lower the reply rate and increase the scatter.

[Download the full project report](assets/UWB_Rover_Report.pdf)
