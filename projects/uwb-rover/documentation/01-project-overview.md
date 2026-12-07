# 1. Project overview

## The problem

Underground there is no GPS, and tunnel walls reflect ordinary radio signals, so distances measured with signal strength are unreliable. A vehicle that must reach a given point needs another way to know where it is.

## The idea

Ultra-wideband radio sends pulses about 2 ns long. Their arrival time can be measured precisely and reflections arrive as separate pulses, so a UWB radio can measure distance to within centimetres even in corridors.

Four **anchors** on tripods mark the work area. They measure the distances between each other and work out their own layout. The **rover** carries one ESP32-WROVER with a UWB radio. It measures its distance to all four anchors, computes its position, and drives to any point clicked in a web page that it serves itself.

## What the system does

1. The anchors calibrate themselves in one to two minutes.
2. The rover measures four distances about 5.5 times a second.
3. A 3-D solver and a Kalman filter turn them into a position.
4. A gyro gives the heading; the rover learns how it relates to the map.
5. You click a target; the rover turns, drives straight and stops within 20 cm.

![One ranging cycle, position fix and trip](assets/images/ranging-and-navigation-cycle.svg)

## Loops on the rover

| Loop | Rate | Job |
|---|---|---|
| Ranging | about 5.8 Hz (every A0 beacon) | one poll, four replies, four distances |
| Gyro and attitude | 200 Hz | Mahony filter: heading and turn rate |
| Motors | 100 Hz | controlled-rate turns, heading hold while driving, braking |
| Navigation | 10 Hz | measure, align, drive, stop, check |
| Dashboard | on every change, at least 2 Hz | map, status and notifications over a WebSocket |

## Project documents

[Download the project report](assets/UWB_Rover_Report.pdf)

[Download the wiring guide with BMS](assets/UWB_Rover_Wiring_with_BMS.pdf)

The firmware ZIP, the full website and all source files are in the GitHub repository linked on the project page.

## Safety note

The electronics are not intrinsically safe. Do not use this rover where methane or coal dust can be present. See [Troubleshooting and limits](11-troubleshooting-and-limits.md).
