# Troubleshooting, Limitations, and Future Work

## Troubleshooting

| Symptom | Likely cause | Check or remedy |
|---|---|---|
| OLED is blank | Wrong display bus pins or power | Confirm OLED SDA/SCL are GPIO 39/38 and check the boot I²C scan for address 0x3C |
| MPU6050 not detected | Wiring, 3.3 V supply, or AD0 level | Connect VCC to 3V3, SDA/SCL to 41/42, AD0 to GPIO 40; keep rover still at boot |
| Browser page does not open | Wrong network or mDNS unavailable | Join the same 2.4 GHz Wi-Fi; use the rover IP shown on the OLED |
| Rover OLED says Wi-Fi is disconnected | Incorrect credentials, weak signal, or 5 GHz-only network | Reflash with correct 2.4 GHz credentials and move closer to the access point |
| Map says no signal | Anchors are off, not configured, or network constants differ | Power all four anchors, wait for startup, verify the shared `UWB_TAG_COUNT` value |
| Fewer than three ranges appear | One or more anchors are unavailable | Check power and antenna visibility; fewer than three valid ranges cannot produce a 2-D fix |
| Survey reports missing anchors | Local Wi-Fi or mDNS request failed | Confirm all boards are on the same network; use fixed IP fallback settings if needed |
| Surveyed side lengths are consistently wrong | Inter-anchor radio bias | Measure a known anchor separation and tune the global survey offset |
| Tag-to-anchor ranges are consistently long | Per-anchor calibration bias | Use the Manual form's calibration offset for each anchor |
| Position jumps or is clamped | Wrong height, poor survey, obstruction, or weak geometry | Check height values and map geometry; clear line of sight; re-survey if an anchor moved |
| Map appears mirrored | Anchors were numbered in the wrong order | Place/label A0-A3 counter-clockwise or correct the manual coordinates |
| Motor test goes backward or circles | Motor polarity or side mapping | Adjust left/right invert and swap controls; test with wheels raised |
| Rover stalls while turning | Slow wheel PWM below its movement threshold or weak battery | Increase settings carefully, check battery under load, inspect the motor driver |
| Rover overshoots | Coasting, update latency, or too much speed | Reduce drive speed and use a suitable arrival tolerance |
| Turns are inconsistent | Gyro bias, sign, or motor coasting | Keep the rover still at boot; check spin direction and tune turn parameters |
| Battery estimate is blank or wrong | Divider wiring or ADC calibration | Check GPIO 4 divider and compare pack voltage with a multimeter |
| Board resets when motors start | Supply dip or poor grounding | Check the buck output under load, wiring, and common ground |

## Firmware safety stops

The report describes stops for stale UWB position, mission timeout, a probe that detects no movement, a turn timeout, and a turn in the wrong direction. A safety stop should be treated as a reason to inspect the system before restarting, not something to bypass.

## Known limitations

- Straight-line, single-destination navigation only; there is no obstacle sensing or obstacle avoidance.
- Destinations must stay inside the anchor-defined area; accuracy degrades outside the anchor polygon.
- The solver is two-dimensional and assumes entered anchor/tag heights.
- The current web/solver path supports one rover tag.
- UWB non-line-of-sight measurements can be positively biased; the residual is a diagnostic but not a full NLOS detector.
- The gyro drifts and needs motion-derived correction from UWB track.
- The global survey offset may not compensate for differences between every pair of boards.
- The battery indicator estimates charge from pack voltage and divider calibration.
- The browser interface has no authentication and is intended only for a trusted local Wi-Fi network.
- The hardware is not certified for hazardous mine environments.

## Future work listed in the report

The report proposes an extended Kalman filter combining UWB, gyro, and a motion model; occupancy-grid/A* planning and multi-waypoint routes; a second rover tag for direct heading; signal-based NLOS detection; per-anchor adaptive calibration; authenticated access; and over-the-air firmware updates.
