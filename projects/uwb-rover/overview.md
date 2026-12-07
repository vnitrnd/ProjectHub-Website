# UWB Rover: GPS-less Navigation for Underground Mines

A rover that finds its own position with **ultra-wideband (UWB) radio** and drives to any point you click on a web page that **the rover serves itself**. Four self-surveying anchors define the map; one ESP32-WROVER on the rover does the positioning, navigation, motor control and the dashboard. There is no GPS, no survey, no PC and no server.

Built as an IoT Minor Project at the Department of Electronics and Communication Engineering, Visvesvaraya National Institute of Technology (VNIT), Nagpur. Guide: Dr. Ankit A. Bhurane. Team: Chirag Patel and Srijan Kashyap.

## Repository Structure

| Path | Purpose |
|---|---|
| `index.html`, `*.html` | The project documentation website (served by GitHub Pages) |
| `assets/` | Styles, scripts, fonts, images and figures of the website |
| `firmware/UWB_Rover_OnBoard/` | Rover firmware: ranging, solver, Kalman filter, navigation, motor control and dashboard server (settings in `rover_config.h`) |
| `firmware/anchor_p2p_calibration/` | Anchor firmware for all four anchors (set `ANCHOR_ID` 0xA0 to 0xA3) |
| `firmware/RoverWiringTest/` | Motor and gyro test sketch that needs no UWB and no Wi-Fi |
| `downloads/` | Firmware ZIP, project report, printable wiring guide, circuit diagram |

## System Components & Stack

- **Anchors (A0 to A3):** Makerfabs ESP32 UWB DW3000 boards on tripods about 1.3 m high, powered from 5 V USB. A0 is the origin of the map, sends the timing beacon and sends the measured anchor layout to the rover over Wi-Fi.
- **Rover:** ESP32-WROVER (dual core 240 MHz, 4 MB PSRAM) with a Qorvo DW3000 UWB radio (IEEE 802.15.4z, channel 5, 6.8 Mb/s), an MPU-6050 gyro, two L298N drivers and four BO motors with 65 mm wheels (skid steer).
- **Power:** 12 V 3S Li-ion pack (6400 mAh) with a 3S battery management system, 5 A fuse, main switch and a 5.0 V buck converter for the electronics.
- **Software:** Arduino IDE 2, esp32 core 3.x by Espressif Systems, Makerfabs `Dw3000` library, ESP Async WebServer and Async TCP by ESP32Async.

## Architecture Notes

- The rover broadcasts **one poll** and the four anchors reply in their own time slots (2, 7, 12 and 17 ms), so one poll collects all four distances. About **5.5 positions per second** were measured.
- Ranging uses **single-sided two-way ranging with clock-offset correction** from the DW3000's carrier integrator.
- A 3-D solver converts four slant ranges into a position; a **motion-aware Kalman filter** (standing, turning, driving) removes jitter without the lag of a median filter.
- Heading comes from an MPU-6050 at 200 Hz with a Mahony filter, referenced to the map by the rover's own UWB track.
- Loops: ranging about 5.8 Hz, gyro 200 Hz, motors 100 Hz, navigation 10 Hz, dashboard at least 2 Hz.
- The dashboard is served by the rover at `http://uwb-rover.local` (HTTP page and WebSocket). Android browsers need the IP address instead of the `.local` name.

## Measured Results

| Quantity | Measured |
|---|---|
| Positions per second | 5.5 |
| Anchor replies | 92 to 100 % per anchor |
| Position noise, rover standing | median 0.2 cm step to step, 95 % within 1.5 cm |
| Turn accuracy (gyro, end of turn) | mean 1.7°, 90 % within 3.0° |
| Final distance to the target (7 trips) | mean 8.6 cm |
| Speed at PWM 110 / 130 | 0.52 / 0.92 m/s |

## Limits to Know About

- All positions, including the final errors, are the rover's **own UWB estimates**, not an independent reference.
- Tests were indoors, in a corridor of about 5.8 m by 2.7 m. A real mine adds rock, dust, humidity, longer distances and moving machinery.
- The two test runs used earlier versions of the navigation; the final firmware has not yet been measured as a separate series.
- The electronics are **not intrinsically safe** and must not be used where methane or coal dust can be present. This is a working model of the positioning and navigation, not a mine-ready vehicle.

See [Measured performance](10-measured-performance.md) and [Troubleshooting and limits](11-troubleshooting-and-limits.md) for details.
