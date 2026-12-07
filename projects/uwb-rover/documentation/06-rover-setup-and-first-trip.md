# 6. Rover setup and first trip

## Step 1: check the wiring with the test sketch

Before the full firmware, run `RoverWiringTest`. It needs no UWB and no Wi-Fi, so a wiring fault cannot hide behind anything else.

1. Battery off, jumper J1 open, USB connected. Upload `RoverWiringTest`.
2. Open the Serial Monitor at **115200 baud**, line ending **Newline**. Switch the battery on and keep the rover still for 2 s.
3. **Wheels lifted:** type `f` and all four wheels must turn forward; `b` all backward. Swap a motor's two wires if one turns the wrong way.
4. **On the floor:** `l` must turn the rover left. If it turns right, set `SWAP_SIDES 1`.
5. `t90` and `t-90` should end within a few degrees.

## Step 2: flash the rover

1. Open `UWB_Rover_OnBoard/UWB_Rover_OnBoard.ino`. The other files open as tabs. Make sure your generated `rover_config.h` replaced the one in the folder.
2. In the Tools menu choose **Board: ESP32 Wrover Module** and **Partition Scheme: Huge APP (3MB No OTA/1MB SPIFFS)**.
3. Upload. If it stops at `Connecting…`, hold the FLASH (BOOT) button until writing starts.
4. The Serial Monitor (115200 baud) then shows the page address and the rover's IP address, for example:

```text
Open the page: http://uwb-rover.local (or http://192.168.1.23)
```

If the board does not appear as a port, use a USB cable that carries data and install the board's USB-to-serial driver (CP210x or CH34x). If the board restarts with a brownout message, power the rover from its battery (SW1 on) while USB is connected.

## Step 3: first trip

1. Place and switch on the anchors as described in [Anchor setup and calibration](05-anchor-setup-and-calibration.md).
2. Switch on the rover and keep it still for 2 s.
3. Open `http://uwb-rover.local` (Android: use the IP address from the Serial Monitor).
4. Wait for the calibration (one to two minutes). The map then shows the four anchors and the rover.
5. **Click a target.** The rover measures, turns, drives and stops within 20 cm.

Before its first trip the rover may drive about **0.5 m straight ahead** to learn which way it faces, so keep that space clear. Driving it straight by hand for about 2 s first teaches it the heading and skips the measuring run.

Stop at any time with **Stop / cancel target**. Drive by hand with the arrow pad or the keyboard arrow keys.

## Optional: calibrate the gyro scale

An MPU-6050 can measure turns up to about 3 % wrong. If the rover's 90° turns look visibly off:

1. Mark the rover's direction with tape and type `c` in the Serial Monitor.
2. Turn the rover **by hand**, slowly, exactly five full turns counter-clockwise, back onto the mark.
3. Type `p`. It prints the `YAW_SCALE` value to put into the rover sketch. Upload again and check with `q`.
