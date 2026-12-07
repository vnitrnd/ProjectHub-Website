# 7. System architecture

![UWB Rover system architecture](assets/uwb-rover-architecture.svg)

## Block diagram

```mermaid
flowchart LR
    ANC["Anchors A0 to A3<br/>ESP32 + DW3000, on tripods"] -- "UWB two-way ranging<br/>5.5 times per second" --> TAG
    subgraph ROVER["Rover: one ESP32-WROVER"]
        TAG["DW3000 tag<br/>four distances"] --> SOLVE["3-D solver<br/>+ Kalman filter"]
        GYRO["MPU-6050 gyro<br/>200 Hz"] --> HEAD["Heading<br/>Mahony filter"]
        SOLVE --> NAV["Navigation, 10 Hz<br/>measure, align, drive, stop"]
        HEAD --> NAV
        NAV --> MOT["Motor control, 100 Hz<br/>2 x L298N, 4 motors"]
        NAV --> WEB["Web server<br/>+ WebSocket"]
    end
    ANC -. "anchor layout over Wi-Fi (A0)" .-> SOLVE
    WEB <--> BR["Browser dashboard<br/>click a target, watch the trip"]
```

## Radio timetable

Five radios share one channel, so they take turns. A0 sends a beacon about every 171 ms. The rover waits a 10 ms guard time, then sends one broadcast poll; the anchors answer in their own slots.

```mermaid
sequenceDiagram
    participant A0
    participant R as Rover tag
    participant A1
    participant A2
    participant A3
    A0->>R: beacon (about every 171 ms)
    Note over R: guard time 10 ms
    R->>A0: poll (broadcast to all anchors)
    A0-->>R: reply after 2 ms
    A1-->>R: reply after 7 ms
    A2-->>R: reply after 12 ms
    A3-->>R: reply after 17 ms
    Note over R: four distances, one position fix
```

The rover measures A0's real beacon period and listens from 8 ms before the next beacon is due. If a beacon is missed, it keeps polling on its own copy of the timetable for up to 10 s. Ranging runs as a high-priority task, so Wi-Fi and the web server cannot delay it.

## Component responsibilities

| Component | Responsibility |
|---|---|
| Anchor A0 | Origin of the map; sends the timing beacon, runs the self-calibration and sends the anchor layout to the rover |
| Anchors A1 to A3 | Reply to polls in their own time slot; take part in calibration |
| Rover tag (DW3000) | Sends the poll, timestamps replies and measures the other side's clock offset |
| Position solver | 3-D Gauss–Newton fit of four slant ranges at the tag's known height, with outlier rejection |
| Kalman filter | Tracks position and velocity with different process noise for standing, turning and driving |
| MPU-6050 and Mahony filter | Heading and turn rate at 200 Hz |
| Navigation (10 Hz) | Settle, align, drive, stop, check |
| Motor control (100 Hz) | Controlled-rate turns, heading hold, braking, ramped PWM |
| Web server | Serves the dashboard page and a WebSocket; stores a 1 MB session log in PSRAM |

## Network ports

The rover and A0 exchange the anchor layout over Wi-Fi using UDP broadcasts (ports 4210 and 4212), so the network must allow UDP broadcasts and let devices see each other. Guest and campus networks and some hotspots isolate devices and will not work.
