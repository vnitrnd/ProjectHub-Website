# System Architecture

## Components and data flow

Four anchors are placed around the test area. Their UWB measurements support an anchor survey and provide ranges to the rover. The rover tag combines the ranges into a position estimate; its MPU6050 supplies heading information for steering. The firmware drives the left and right motor sides and serves the browser dashboard over Wi-Fi.

```mermaid
flowchart LR
  A0[Anchor A0] --> UWB[UWB ranging]
  A1[Anchor A1] --> UWB
  A2[Anchor A2] --> UWB
  A3[Anchor A3] --> UWB
  UWB --> POS[Position estimate]
  IMU[MPU6050 gyro] --> NAV[Navigation and motor control]
  POS --> NAV
  NAV --> MOT[Motor driver and rover]
  NAV <--> WEB[Web interface served by rover]
  USER[Phone or laptop browser] <--> WEB
```

## Firmware layout

- `firmware/anchor/esp32s3_anchor_survey/`: anchor firmware, reused across the four anchors with a different anchor index.
- `firmware/rover_tag/esp32s3_rover_web_autodetect_IMU/`: rover firmware, including the browser interface.
- `scripts/install.bat` and `scripts/install.sh`: guided installation and upload for Windows and Linux/macOS.

## Radio and network

The system uses DW3000 ultra-wideband radios for ranging. Wi-Fi is used for anchor configuration and browser access. The rover interface is available on the local network; the README describes opening it at `http://uwbtag.local`, with the rover's IP address as a fallback if the local name does not resolve.
