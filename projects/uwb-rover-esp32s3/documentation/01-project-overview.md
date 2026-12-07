# Project Overview

## Project goal

This project demonstrates indoor point-to-point navigation for a four-wheel skid-steer rover. Four fixed Ultra-Wideband (UWB) anchors define a local map. A fifth UWB board rides on the rover and measures its distance to each anchor. The rover converts those measurements into an $(x,y)$ position, estimates its heading with a gyroscope, and drives toward a destination selected in a browser.

The browser page is served by the rover itself. At run time, the operator needs a phone or computer on the same local Wi-Fi network, but no internet service, separate server, or mobile app.

## Objectives

- Estimate the rover's two-dimensional position from ranges to four anchors.
- Let an operator choose a destination in centimetres from the map origin.
- Reconstruct the anchor layout from inter-anchor ranges instead of manually measuring every coordinate.
- Align the rover's gyro heading with its UWB track and steer the left and right wheels independently.
- Provide status, calibration, settings, diagnostics, and an immediate stop control in the on-board web plotter.

## How to read this documentation

- [System architecture](02-system-architecture.md) follows data from the DW3000 radio to the motors and browser.
- [Hardware](03-hardware-requirements.md) lists the boards, power system, wiring, and pin assignments.
- [Software setup](04-software-setup.md) covers libraries and firmware installation.
- [Ranging](05-uwb-ranging.md), [position estimation](06-position-estimation.md), [anchor survey](07-anchor-survey.md), and [navigation](08-heading-and-navigation.md) explain the algorithms.
- [Dashboard and API](09-dashboard-and-api.md), [operating guide](10-operating-guide.md), and [troubleshooting](12-troubleshooting-and-limitations.md) support use and maintenance.

## Project scope

In the clear arena described by the project, the planner aims for the direct straight-line route to one target. It turns on the spot, drives while correcting its heading, slows near the target, and stops inside the configured tolerance. The firmware does not detect or avoid obstacles, plan around walls, or optimise a sequence of waypoints. Destinations outside the anchor-defined work area are rejected.

Position and heading are separate estimates: UWB ranging supplies position, while the MPU6050 supplies angular rate. The gyro's direction is periodically aligned to the rover's movement inferred from UWB positions.

## Coordinate frame

All distances in the firmware and browser are in centimetres. The automatically surveyed map uses A0 as $(0,0)$, A1 on the positive X axis, and A2 on the positive-Y side of A0-A1. The map is right-handed when viewed from above: +X points right, +Y points up, and positive heading is counter-clockwise from +X. This convention is why anchors should be placed in counter-clockwise order when viewed from above.

Anchor and rover-tag heights are entered as constants or in the Manual form; ranging alone does not determine those heights.

## Distinguishing the two UWB rover entries

ProjectHub also documents an ESP32-WROVER UWB rover. This entry is the ESP32-S3 implementation in [its own source repository](https://github.com/vnitrnd/Ultrawideband-UWB-Ranging-Based-Rover-Navigation.). It uses a five-board ESP32-S3 + DW3000 system, different firmware, a distinct wiring map, and a five-board installation workflow.

## Team and context

The report identifies this as an IoT Design minor-course project from the Department of Electronics and Communication Engineering at Visvesvaraya National Institute of Technology, Nagpur. It credits Bhaavesh Vivek Shah and Pakeeru Prathibha Devi, with Dr. Ankit Bhurane as supervisor.

## Safety and use

This is a supervised prototype. It has no obstacle sensors and no browser authentication; anyone on the rover's local Wi-Fi network may be able to reach its controls. Keep the route clear, stay beside the rover, and keep Abort or the battery switch within reach. The project is not certified for hazardous mine environments.
