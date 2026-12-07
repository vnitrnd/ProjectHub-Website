# Build and Operation

## Prepare the hardware

Assemble the rover, connect the motor driver and MPU6050, and provide fused battery power through a buck converter. Power each anchor by USB and place the four anchors around the work area. The [hardware pin map](https://github.com/vnitrnd/Ultrawideband-UWB-Ranging-Based-Rover-Navigation./blob/main/hardware/PINOUT.md) and [wiring diagram](https://github.com/vnitrnd/Ultrawideband-UWB-Ranging-Based-Rover-Navigation./blob/main/hardware/wiring.svg) provide board-specific connections.

## Install and upload firmware

The repository includes one-click scripts:

- On Windows, run `scripts/install.bat`.
- On Linux or macOS, run `scripts/install.sh`.

The installer sets up Arduino CLI and board libraries, asks for the 2.4 GHz Wi-Fi credentials, then guides upload to four anchors and the rover. For manual installation, follow the Arduino IDE instructions in the [repository README](https://github.com/vnitrnd/Ultrawideband-UWB-Ranging-Based-Rover-Navigation./blob/main/README.md).

## Start a navigation session

1. Power the four anchors and wait for them to start.
2. Switch on the rover and allow its sensors and network connection to initialize.
3. Connect a phone or laptop to the same Wi-Fi network and open `http://uwbtag.local` or the IP shown by the rover.
4. Use the browser interface to calibrate the anchors, check the rover position and run a short motor test.
5. Select a destination and stay beside the rover while it moves. Stop it using the interface or the battery switch if needed.

Follow the manual for full setup and troubleshooting details. Keep the floor clear: the rover has no obstacle sensors.
