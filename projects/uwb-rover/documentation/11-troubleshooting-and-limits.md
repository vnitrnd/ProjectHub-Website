# 11. Troubleshooting and limits

Each answer starts with the most common cause. The dashboard's error list and the downloadable session log are the quickest way to find out what went wrong.

## Before you start

| Question | Answer |
|---|---|
| Which board do I need? | The rover must be the **ESP32-WROVER** version of the ESP32 UWB DW3000 board (the session log lives in its PSRAM). Anchors can be either version; choose the matching board when you upload. |
| More anchors, or two rovers? | Not with this firmware. It is written for exactly four anchors and one rover. Each rover on the same Wi-Fi needs its own name in `rover_config.h`, and each rover needs its own set of anchors, out of range of the other set. |
| How large can the area be? | Tested indoors in about 5.8 m × 2.7 m. UWB also works outdoors and over longer distances with a clear line of sight; the firmware accepts distances from 0.05 to 60 m. Larger areas lower the reply rate, so watch the signal column. |

## Software installation and uploading

| Problem | Fix |
|---|---|
| Board does not appear as a port | Use a USB cable that carries data, install the CP210x or CH34x driver, try another USB port |
| Upload stops at `Connecting…` | Hold the FLASH (BOOT) button until `Writing at…` appears; close the Serial Monitor |
| `AsyncTCP.h` or `ESPAsyncWebServer.h` not found | Install ESP Async WebServer and Async TCP by ESP32Async; delete older copies by another author |
| `dw3000.h` not found | Copy the `Dw3000` folder of the Makerfabs repository into the Arduino libraries folder and restart the IDE |
| `'ledcAttach' was not declared` | The ESP32 board package is 2.x; install 3.x |
| Sketch too big | Select the partition scheme Huge APP (3MB No OTA/1MB SPIFFS) |
| Log does not work or the rover restarts | Select ESP32 Wrover Module |
| Brownout detector and endless restarts | Power the rover from its battery (SW1 on) while USB is connected, or use a powered USB hub |
| Two anchors behave identically, one is missing | Each anchor needs its own `ANCHOR_ID` (0xA0 to 0xA3); label the boards after flashing |

## Network and dashboard

| Problem | Fix |
|---|---|
| Rover or A0 never connects to Wi-Fi | 2.4 GHz only; name and password are case-sensitive; WPA2-Enterprise campus networks are not supported. Use a simple router or a phone hotspot (iPhone: switch on Maximise Compatibility) |
| `uwb-rover.local` does not open | Android does not resolve `.local`: use the IP address from the Serial Monitor. The phone must be on the same network; guest and campus networks isolate devices |
| The page opens but the map stays empty | No anchor layout yet: A0 must be on the same Wi-Fi as the rover and the network must allow UDP broadcasts (ports 4210 and 4212) |
| The page freezes or updates slowly | Close extra dashboard tabs and devices; switch off VPNs and proxies |
| The page shows "Auto-calibration in Process" and nothing happens | The rover has not heard from A0. Check A0's power, Wi-Fi name and password. On the very first run there is no stored layout, so A0 must be reachable |

## Anchors and calibration

| Problem | Fix |
|---|---|
| "A0 TIMING BEACON MISSING" | A0 is off, restarting or calibrating: check its power supply; make sure no old PC server is also talking to A0 |
| Calibration does not finish, or the fit error is above 15 cm | One anchor is off or out of range, two anchors have the same ID, an anchor is less than about 1 m from another, or something blocks the view. All anchors must be at the same height with antennas pointing the same way. Run Auto-calibrate again |
| The map is mirrored and the rover drives away from the clicked point | A0 → A1 → A2/A3 must run counter-clockwise seen from above. Swap the IDs (or positions) and calibrate again |
| Positions are off by tens of cm near the anchors | `ANCHOR_HEIGHT_M` or `TAG_HEIGHT_M` does not match the real antenna heights |
| An anchor disappears after some minutes | Its power bank switches off at low current: use a USB mains adapter or a bank with an always-on mode, especially for A0 |

## Rover motion

| Problem | Fix |
|---|---|
| Commands appear but the wheels do not turn | SW1 off, fuse F1 blown, BMS switched off, or the battery is empty. Check 12 V at the L298N supply terminals |
| Motors run at full speed whatever the command | The ENA/ENB jumper caps are still on the L298N boards: remove them |
| The right motors run during every upload or reset | An enable input is on GPIO 14. GPIO 14 must be a direction input only |
| "The rover turned AWAY" or a wiring finding | Run `RoverWiringTest`: `f` must drive all wheels forward (else `LEFT_DIR` / `RIGHT_DIR` or a motor's wires), `l` must turn left (else `SWAP_SIDES 1`) |
| "No gyro heading" or many gyro reconnects | Supply the MPU-6050 from 5 V, shorten its wires, twist SDA/SCL with GND, keep them away from the motor wires, fit 100 nF across each motor |
| The rover overshoots or corrects several times | Lower the straight speed in the dashboard's rover settings; check the floor is not slippery and all four anchors reply |
| The rover ends "near" instead of "arrived" | Normal for targets outside the anchor area or close to an anchor, where the geometry is poor; place the anchors at the corners of the area the rover must reach |

## Battery, BMS and power

| Problem | Fix |
|---|---|
| Nothing switches on after the BMS was connected | Many BMS boards start off and are activated by connecting the charger once. Check that the load is on P+/P−, not B+/B− |
| The rover switches off when the motors start or turn hard | The BMS over-current protection has tripped, or the battery is nearly empty. Use a BMS rated for at least 10 A continuous; reconnect the charger briefly to reset it |

## Limits and safety

- **Not for a real mine as it is.** The electronics are not intrinsically safe and must not be used where methane or coal dust can be present. It is a working model of the positioning and navigation, tested indoors.
- All reported accuracies are the rover's own UWB estimates, in one indoor area, with earlier versions of the navigation.
- The firmware is written for exactly four anchors and one rover.
- Targets outside the anchor area, or very close to an anchor, end further from the target because the geometry is poor.
- Charge the battery only with a 12.6 V CC/CV Li-ion charger, never unattended, and stop driving below about 9.9 V.

For the full measurements see [Measured performance](10-measured-performance.md).
