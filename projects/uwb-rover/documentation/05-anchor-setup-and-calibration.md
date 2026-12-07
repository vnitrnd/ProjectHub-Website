# 5. Anchor setup and calibration

## Settings file

The rover's settings live in `rover_config.h` inside the `UWB_Rover_OnBoard` folder. The project website has a settings generator that writes this file and the three lines each anchor needs; everything stays in your browser.

| Setting | Meaning |
|---|---|
| Wi-Fi name and password | 2.4 GHz only; the rover, A0 and your phone must be on the same network. Leave the password empty for an open network. |
| Rover name | The page address, for example `http://uwb-rover.local`. Give each rover its own name if several share a network. |
| Anchor antenna height (`ANCHOR_HEIGHT_M`) | Real height of the anchor antennas above the floor (about 1.3 m). |
| Tag antenna height (`TAG_HEIGHT_M`) | Real height of the rover's tag antenna above the floor. |
| Tag offset forward / left | 0, 0 if the tag sits above the turning centre. |
| Re-calibrate the anchors at every rover start | Re-measures the anchor layout each time the rover starts. |
| Keep the heading over a restart / start heading | Use only if the rover is always switched on facing a known direction (0° = towards A1). |

A wrong antenna height shifts all positions by a few tens of centimetres near the anchors, so measure both heights.

## Flash the anchors

1. Open `anchor_p2p_calibration/anchor_p2p_calibration.ino`.
2. Replace the `WIFI_SSID`, `WIFI_PASS` and `ANCHOR_ID` lines with the ones generated for **A0**.
3. Choose the board that matches the module on your anchor (ESP32 Dev Module for the WROOM version, ESP32 Wrover Module for the WROVER version) and upload.
4. Repeat for A1, A2 and A3, changing **only** `ANCHOR_ID` (0xA0, 0xA1, 0xA2, 0xA3). Label each board with a marker as you go.

Only A0 needs Wi-Fi. A0 is the origin of the map, sends the radio beacon that keeps everyone in step, and sends the measured anchor layout to the rover. A1 to A3 only range.

## Place the anchors

![Four anchors at the corners of the test corridor](assets/images/test-area.jpg)

- Put the anchors at the **corners** of the area the rover must reach, not along one wall. The rover can reach any point between them.
- **A0 is the origin. A1 lies along the +x direction from A0. A2 and A3 are on the +y side**, so A0 → A1 → A2/A3 runs counter-clockwise seen from above. A mirrored layout makes the rover drive away from the clicked point.
- All antennas at the **same height** (about 1.3 m), pointing up, with a clear view of the area, and no two anchors closer than about 1 m.
- Use supplies that never switch off, especially for A0: it also keeps the radio timetable. A power bank that shuts off at low current will make an anchor disappear after some minutes.

## Switch-on order

1. Switch on **A1, A2 and A3**, then **A0**. A0 waits a few seconds and starts the beacon.
2. Switch on the rover anywhere in the area, at least 1 m from every anchor, facing any direction. Keep it still for 2 s while the gyro calibrates.
3. Open the dashboard (see [Dashboard and usage](09-dashboard-and-usage.md)).

## What the calibration does

1. A0 broadcasts a start message (when the rover asks, or when you press **Auto-calibrate anchors**).
2. Each pair of anchors makes **200 two-way ranging measurements** with a short 1.5 ms reply delay.
3. Each pair's readings are sorted and the middle half is averaged, so occasional reflections do not pull the result.
4. Every anchor broadcasts its row of distances, so A0 learns all six.
5. A0 solves the layout: A0 at the origin, A1 on the x axis, A2 and A3 on the +y side (law of cosines for a start, then Levenberg–Marquardt least squares).
6. Six distances for five unknowns leave one redundant distance. If the **fit error is 15 cm or less**, A0 sends the layout to the rover; otherwise it measures again.

The whole calibration takes one to two minutes. The rover stores the last good layout, so it can start with it if A0 is not heard within 30 seconds. Press **Auto-calibrate anchors** again after moving an anchor.

To check it yourself, measure two or three anchor-to-anchor distances with a tape and compare them with the distances the calibration found; they should agree within a few centimetres.
