# Operating Guide

## Before power-up

- Arrange anchors A0-A3 around the work area in counter-clockwise order when viewed from above.
- Keep the anchors at the same measured height and clear of metal and people.
- Confirm the rover tag height and enter both anchor/tag heights accurately.
- Check the rover battery, fuse, switch, wiring, and common ground.
- Keep the route flat and unobstructed. Raise the wheels or hold the rover for the first motor-direction test.
- Keep Abort and the battery switch within reach.

## Start and survey

1. Power the four anchors and wait for their OLEDs to show their assigned IDs.
2. Switch on the rover and keep it still while the gyro bias is measured.
3. Wait until the rover OLED shows an IP address. Open that address on a device on the same Wi-Fi, or try `http://uwbtag.local`.
4. Select **Calibration** and wait for the survey to finish; the report gives a typical duration of one to two minutes.
5. Compare the displayed anchor side lengths with tape measurements.
6. Carry the rover to several known places. Confirm the map marker follows it and that the residual remains reasonable before engaging motors.

If the anchors have not moved, the saved layout can be reused at the next boot. Survey again after moving an anchor, changing its mounting, or seeing a persistent drift warning.

## Configure motor directions

From **Setup & Test Drive**, test Forward and Spin Left with the rover secured. Use the left/right invert and swap settings to correct the motion. Save settings after confirming that forward is forward and a left spin is counter-clockwise. Tune speeds and arrival tolerance for the actual floor and battery.

## Run one mission

1. Choose a destination inside the anchor boundary by clicking the map or entering X and Y in centimetres.
2. Check that the path is clear and that the rover has space for its initial heading probe if required.
3. Press **Set Destination & Start**.
4. Watch the map and state label as the rover probes (when needed), turns, settles, drives, and arrives.
5. Press **Abort** immediately if the rover leaves the expected path or another person enters the area.

## Shut down

Press Abort, switch off the rover battery, then unplug the anchors. Charge the battery with a charger suitable for the cell pack. Keep hands, hair, loose clothing, and cables away from the wheels.

## Recalibration and maintenance

- Re-survey after an anchor is bumped or the displayed geometry becomes inconsistent.
- Do not survey while the rover is moving.
- Check the gyro wiring and keep the rover still during boot if heading turns behave inconsistently.
- Verify the battery voltage with a multimeter if the browser's estimate appears wrong.
- Use the OLED IP address when the browser cannot resolve the `.local` name.

The rover has no obstacle sensors and cannot stop for a person or object detected in its path. It is not designed for unsupervised operation.
