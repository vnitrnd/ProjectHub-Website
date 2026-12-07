# 3. Software requirements

## Tools and libraries

| Item | Version or source | Used for |
|---|---|---|
| Arduino IDE | 2.x | Compiling and uploading all sketches |
| esp32 by Espressif Systems | 3.x (Boards Manager) | ESP32 core; the code uses core 3.x functions such as `ledcAttach` |
| Dw3000 library | Makerfabs repository | UWB chip driver; copy the `Dw3000` folder into `Documents/Arduino/libraries` |
| ESP Async WebServer | by ESP32Async (Library Manager) | HTTP page and WebSocket on the rover |
| Async TCP | by ESP32Async (Library Manager) | Network layer for the web server |

Add this to **File → Preferences → Additional boards manager URLs**:

```text
https://espressif.github.io/arduino-esp32/package_esp32_index.json
```

> Remove old copies. Older versions of the two web-server libraries by another author do not compile with the ESP32 core 3.x. If you have them in `Documents/Arduino/libraries`, delete them.

## Firmware package

| Sketch folder | Purpose |
|---|---|
| `UWB_Rover_OnBoard/` | The rover: ranging, solver, Kalman filter, navigation, motors and dashboard. Settings are in `rover_config.h`. |
| `anchor_p2p_calibration/` | All four anchors. Set `ANCHOR_ID` (0xA0 to 0xA3), `WIFI_SSID` and `WIFI_PASS`. |
| `RoverWiringTest/` | Motor and gyro test. Needs no UWB and no Wi-Fi. |

The rover firmware uses about 1.23 MB of the 3 MB application space and 15 % of the RAM.

## Board settings

| Sketch | Board | Partition scheme |
|---|---|---|
| Rover | ESP32 Wrover Module | Huge APP (3MB No OTA/1MB SPIFFS) |
| Anchors | ESP32 Dev Module (WROOM version) or ESP32 Wrover Module (WROVER version), matching the module on your board | default |

The session log lives in PSRAM, which only the WROVER has, so the rover must be compiled for **ESP32 Wrover Module**.

## PlatformIO

PlatformIO works only with the **pioarduino** platform, because the code needs the Arduino ESP32 core 3.x that the standard PlatformIO ESP32 platform does not provide. If you are new to both, the Arduino IDE is the shorter path.

## On the phone or laptop

Any modern browser on the same Wi-Fi network as the rover. No app and no installation.
