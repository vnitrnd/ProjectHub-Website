# 2. Hardware requirements

One complete system is **five identical ESP32 UWB boards** (four anchors and the rover), a four-wheel rover with a gyro and two motor drivers, and a protected 12 V battery. Everything is off the shelf; there is no custom circuit board.

![Makerfabs ESP32 UWB DW3000 board](assets/images/uwb-board.jpg)

## Bill of materials

| Part | Qty | Role and key specifications |
|---|---|---|
| Makerfabs ESP32 UWB DW3000 board | 5 | Four anchors and the rover tag. ESP32 dual core 240 MHz, Wi-Fi; DW3000 on SPI. The rover must use the **WROVER** version (PSRAM holds the session log). |
| MPU-6050 (GY-521) | 1 | Gyro (±1000 °/s) and accelerometer (±2 g), I²C 100 kHz, address 0x68 |
| L298N dual motor driver | 2 | Front and rear. 5 to 35 V, up to 2 A per channel; loses 2 to 3 V, so the motors see about 9 to 10 V |
| BO gear motor with 65 mm wheel | 4 | Skid steer: the two motors on a side share one command |
| 4WD chassis | 1 | Acrylic deck; battery mounted low and centred |
| Li-ion pack, 12 V, 6400 mAh | 1 | 3S (12.6 V full). Stop below about 9.9 V |
| 3S Li-ion BMS with balancing | 1 | Over-charge, over-discharge, over-current and short-circuit protection; at least 10 A continuous |
| 12.6 V CC/CV charger and DC socket | 1 | Charges the pack through the BMS, 1 to 2 A |
| 5 A fuse with holder, main switch | 1 each | Fuse directly after the BMS; switch rated at least 5 A DC |
| Buck converter | 1 | At least 2 A, set to 5.0 V before the ESP32 is connected; 470 µF at its output |
| USB supplies for the anchors | 4 | 5 V; they must not switch off at low current |
| Tripods or stands, about 1.3 m | 4 | One per anchor |
| Small parts | | 2 × 10 kΩ, 4 × 100 nF ceramic, jumper J1, wire |
| 2.4 GHz Wi-Fi network | 1 | A router or a phone hotspot that lets devices see each other |

## Specifications

| Item | Value |
|---|---|
| Radio | Qorvo DW3000, IEEE 802.15.4z UWB, channel 5 (6.5 GHz), 6.8 Mb/s |
| Timestamp resolution | 15.65 ps (4.7 mm of radio travel) |
| Ranging scheme | single-sided two-way ranging with clock-offset correction; one broadcast poll, four replies |
| Radio timetable | beacon from A0 every about 171 ms; poll 10 ms later; replies after 2, 7, 12 and 17 ms |
| Anchor self-calibration | 200 readings per anchor pair, 1 to 2 min, accepted when the fit error is 15 cm or less |
| Heading | MPU-6050, ±1000 °/s, Mahony filter at 200 Hz |
| Stop radius | 20 cm (adjustable) |
| Speed | 0.52 m/s at PWM 110, 0.92 m/s at PWM 130; default straight speed PWM 115 |
| Rover computer | ESP32-WROVER, dual core 240 MHz, 4 MB PSRAM (1 MB session log) |
| Network | Wi-Fi 2.4 GHz; mDNS name; HTTP page and WebSocket on the rover |

## Mounting the boards

Mount all five boards the same way, with the UWB antenna in clear view and away from metal, the battery and the motors. Their antenna patterns then match and the distances stay consistent.

![The rover from above](assets/images/rover-top.jpg)

![An anchor on a tripod](assets/images/anchor-tripod.jpg)

## Recommended upgrades

The test logs point to three changes that matter more than further software changes:

1. **Gyro supply:** power the MPU-6050 from the 5 V buck output instead of the ESP32's 3.3 V pin. Its I²C lines stay at 3.3 V, so this is safe.
2. **Tag on a mast:** a tag 30 to 50 cm above the rover, away from the battery and motors, gives markedly less scattered distances.
3. **Anchor power:** supplies that never switch off, especially for A0.

Further options: a MOSFET motor driver (TB6612FNG) instead of the L298N, slower motors for gentler approaches, and wheel encoders for odometry.
