# System Architecture

## System at a glance

Five Makerfabs MaUWB boards form the positioning network: A0-A3 are fixed anchors and the fifth board is the rover tag. Each board combines an ESP32-S3 with a DW3000 UWB module. The tag board also connects to the rover's MPU6050, motor driver, battery monitor, and browser service.

~~~mermaid
flowchart LR
  subgraph Arena["Fixed work area"]
    A0["Anchor A0"]
    A1["Anchor A1"]
    A2["Anchor A2"]
    A3["Anchor A3"]
  end
  A0 -->|"UWB range"| TAG
  A1 -->|"UWB range"| TAG
  A2 -->|"UWB range"| TAG
  A3 -->|"UWB range"| TAG
  A0 -. "inter-anchor survey" .- A1
  A1 -. "inter-anchor survey" .- A2
  A2 -. "inter-anchor survey" .- A3
  A3 -. "inter-anchor survey" .- A0
  subgraph Rover["Rover tag: ESP32-S3"]
    TAG["DW3000 + UART parser"] --> POS["Range correction and 2-D solver"]
    POS --> NAV["Navigation state machine"]
    IMU["MPU6050 gyro"] --> NAV
    NAV --> MOT["Motor driver"]
    NAV --> WEB["HTTP + WebSocket"]
    BATT["Battery divider"] --> WEB
  end
  WEB <--> WIFI["2.4 GHz Wi-Fi"]
  WIFI <--> USER["Phone or computer browser"]
~~~

## Two processors on each UWB board

The ESP32-S3 runs the application sketch. The DW3000 radio is controlled by a co-processor running Makerfabs AT-command firmware. The sketch does not program DW3000 registers directly; it sends ASCII commands over UART and reads lines such as `AT+RANGE=...` in return.

The rover sketch configures its module as tag ID 0. Each anchor runs the anchor sketch with a unique `ANCHOR_INDEX` from 0 to 3. During a survey, an anchor temporarily switches its UWB module to tag role so it can measure the other anchors, then switches back.

## Data path during normal ranging

1. The DW3000 network performs its ranging exchange.
2. The radio co-processor prints the four distances to the rover's UART.
3. The ESP32-S3 parses the report, applies filtering and calibration, converts slant ranges to horizontal ranges, and solves for the rover position.
4. The position feeds the navigation state machine and the browser status message.
5. Motor control updates the left/right PWM outputs; HTTP and WebSocket services expose the map and rover state.

The rover processes position updates at a capped rate of about 10 Hz. The gyro is sampled faster than the position solver so it can support closed-loop turning between UWB fixes.

## Data path during anchor survey

The rover tag sends survey requests over Wi-Fi to each anchor in turn. The selected anchor temporarily becomes a tag, measures distances to the others, and posts its measurements back to the rover. The rover combines reciprocal measurements, computes a layout, saves the result, and broadcasts the new coordinates to connected browsers.

## Firmware responsibilities

| Component | Responsibility |
|---|---|
| Rover/tag sketch | UWB UART setup and parsing, range processing, position solver, gyro, motor control, battery monitor, anchor survey coordinator, OLED status, HTTP routes, WebSocket updates |
| Anchor sketch | Wi-Fi connection, normal anchor mode, survey role switch, distance collection, result reporting, restart endpoint |
| Browser page | Map drawing, destination entry, calibration progress, settings, diagnostics, manual controls |
| Wi-Fi access point | Local connection between anchors, tag, and browser |

## Runtime and fail-safe boundaries

Web callbacks request actions through flags; the rover loop performs navigation and motor decisions. Abort is handled immediately so that the motors are cut without waiting for another position tick. The firmware also stops a mission after stale position data, timeout, stalled movement, or unsafe turning. See [dashboard and API](09-dashboard-and-api.md) and [known limits](12-troubleshooting-and-limitations.md).
