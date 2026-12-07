# Software Setup and Firmware Installation

## Requirements

- A computer with USB, internet access for initial setup, and a USB data cable.
- Arduino CLI (installed by the project scripts) or Arduino IDE 2.x.
- ESP32 Arduino core from Espressif.
- The libraries listed in the source sketch: ESP Async WebServer, Async TCP, ArduinoJson 7.x, Adafruit GFX, Adafruit SSD1306, and Adafruit BusIO.
- A 2.4 GHz Wi-Fi network. The ESP32-S3 boards do not connect to a 5 GHz-only network.

The project report lists ArduinoJson 7.4.3 and Adafruit GFX 1.11.7, SSD1306 2.5.7, and BusIO 1.14.4 as tested versions. ESP32 core and ESP32Async library versions should follow the current repository instructions.

## One-click installation

The source repository contains guided scripts:

- **Windows:** run `scripts/install.bat`.
- **Linux/macOS:** run `scripts/install.sh`.

The scripts install or prepare the Arduino command-line tools and board support, collect Wi-Fi credentials, then guide programming of four anchors and the rover. The installer has modes for programming only the tag or one selected anchor; use the options printed by the script or in the [repository README](https://github.com/vnitrnd/Ultrawideband-UWB-Ranging-Based-Rover-Navigation./blob/main/README.md).

The network name and password are inserted into a temporary firmware copy by the installer. Do not commit real credentials to the public repository.

## Manual Arduino IDE workflow

1. Install Arduino IDE 2 and the ESP32 board support package.
2. Install the libraries named above.
3. Open `firmware/anchor/esp32s3_anchor_survey/esp32s3_anchor_survey.ino`.
4. Set the 2.4 GHz SSID/password and the unique `ANCHOR_INDEX` (0, 1, 2, or 3). Upload one anchor at a time and label it A0-A3.
5. Open `firmware/rover_tag/esp32s3_rover_web_autodetect_IMU/esp32s3_rover_web_autodetect_IMU.ino`, configure the same network credentials, and upload to the rover board.
6. Confirm that every upload completes and that each anchor is assigned to the expected label.

The exact ESP32 board menu settings and the install script's supported options can change; consult the source repository before flashing.

## Startup check

Connect the computer to the rover over USB and open the serial monitor at 115200 baud if diagnostics are needed. On boot, the sketch checks the OLED and MPU6050 buses, configures the UWB module, and joins Wi-Fi. The OLED should eventually show a state and IP address. The four anchors should show their configured identities. Keep the rover still during gyro zeroing.

The browser can use `http://uwbtag.local` if local mDNS resolution works, or the IP shown on the rover OLED. The phone/computer must be on the same local Wi-Fi network.

## First-run sequence

1. Power the anchors and wait for their OLEDs to show their identities.
2. Power the rover and wait for its IP address.
3. Open the browser interface and run the anchor survey.
4. Carry the rover around the work area and confirm the map follows its movement.
5. Check motor directions with the wheels raised or the rover held securely before a floor test.

See the [operating guide](10-operating-guide.md) for the full pre-run checklist.
