# Heading Estimation and Navigation

## Why position is not heading

A single UWB tag estimates its location, but it does not directly reveal which way the rover is pointing. This implementation uses an MPU6050 gyro for short-term yaw change and uses the rover's UWB track to align that yaw with the map and correct drift.

## Gyro integration and map alignment

At boot, keep the rover still while the firmware measures the gyro's zero-rate bias. The report describes averaging 400 samples. During operation, the firmware converts angular rate to degrees per second and integrates it over time. It can slowly update the bias while the motors are off and the measured turn rate is near zero.

The integrated angle has an arbitrary starting direction and drifts over time. The firmware aligns it to a map direction inferred from UWB positions:

- On the first mission, it drives straight for at least about 50 cm and compares that displacement with the map's X/Y coordinates.
- While moving, it compares the gyro angle with the direction of a recent UWB track segment (at least about 40 cm).
- The report describes smaller corrections while the gyro is trusted and a larger correction when operating without a working gyro.
- If the gyro has not received a map correction for about 120 seconds, the rover probes its direction again.

The MPU6050 can be mounted in different orientations; the firmware identifies the vertical gyro axis at boot. The sign must still be configured so that a physical counter-clockwise turn increases the map heading.

## Mission state machine

The report describes these stages:

1. **IDLE:** wait for a destination.
2. **PROBE:** if map heading is unknown, drive straight about 50 cm to infer direction.
3. **TURN:** rotate on the spot until the rover is aligned with the target bearing.
4. **SETTLE:** pause briefly after a turn, then update the plan.
5. **DRIVE:** move toward the target while correcting heading from UWB and gyro.
6. **ARRIVED:** stop when the distance to the target is within the configured tolerance.
7. **FAILED:** stop and report the reason after a safety timeout or loss of required position data.

With the gyro available, the firmware turns when heading error is above about 6 degrees and stops the turn near 3 degrees. Without the gyro, the thresholds are wider and a short verification drive checks the result.

## Steering and arrival

The target bearing is computed from the current position $(x,y)$ and destination $(x_d,y_d)$:

$$\beta=\operatorname{atan2}(y_d-y,x_d-x), \qquad e=\operatorname{wrap}_{180}(\beta-\theta).$$

The sign of $e$ determines the turn direction. During a straight segment, the rover mixes the base motor command with a heading correction. Near the target, the speed is reduced over roughly the last metre. A minimum PWM floor helps keep the slower wheel turning instead of stalling during a correction.

The report lists a default drive speed setting of 180, a mission speed scale of 0.75, a minimum moving PWM of 110, and an arrival tolerance of 25 cm. These are starting values from the report, not universal tuning values. Chassis, floor friction, battery state, and motor differences affect them. The operator can adjust drive speed, turn speed, turn rate, and tolerance in the test-drive panel.

The rover can re-align if it drifts significantly off course and creep backward after overshooting. The straight-line planner works only in a clear arena; it cannot route around an obstacle.

## Safety stops

The firmware stops when position updates go stale, a mission exceeds its time limit, a probe detects no movement, or a turn exceeds its timeout or rotates the wrong way. Abort cuts the motor outputs immediately. The interface's stop is a software control, so keep the battery switch reachable as a separate way to remove power.
