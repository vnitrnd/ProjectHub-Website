# 9. Dashboard and usage

The dashboard is a web page served by the rover itself. Open `http://uwb-rover.local` on any phone or laptop on the same Wi-Fi; several people can watch at once.

![The dashboard during a test run](assets/images/dashboard.jpg)

The signal column in this test run shows A0 replying to 88 % of the polls and A1 to A3 to every one.

## Opening the page

- **Laptops, iPhones and iPads:** `http://uwb-rover.local` (or the name chosen in the settings file).
- **Android:** most Android browsers do not resolve `.local` names. Use the IP address that the rover prints in the Serial Monitor; a DHCP reservation in the router keeps it fixed.
- The page, the rover and anchor A0 must be on the **same network**, and the network must let devices see each other.

## The map

- Anchors A0 to A3 are drawn at their calibrated positions, with the area they enclose shaded. Positions are most accurate inside it.
- The rover is drawn in green, with a line to each anchor that answered in the last cycle. An anchor that misses a single reply stays drawn for 0.6 s, so the picture does not flicker.
- **Click anywhere on the map to send the rover there.** The target is drawn with its 20 cm stop circle.
- Buttons beside the map zoom, fit the view to the anchors, switch to dark mode and turn the map view by 90°. Turning the view changes only the display, not the rover's coordinates.

## The side panel

| Section | What it shows or does |
|---|---|
| Anchor table | Each anchor's distance and signal, its reply rate over the last 10 s. A low value points to that anchor's power, height or line of sight |
| Auto-calibrate anchors | Asks A0 to measure the anchor layout again (1 to 2 min). Use it after moving an anchor |
| Edit positions | Type anchor coordinates by hand instead of using the calibration |
| Drive status | The current stage (measuring, turning, driving, stopped), the distance to the target and **Stop / cancel target** |
| Rover online | Whether the rover's data is arriving, with a note when something is wrong |
| Rover settings | The straight-driving speed (PWM, default 115). Saved on the rover and used at once |
| Display | Map options and **Download the session log** |
| Manual drive | A four-arrow pad. Also works with the keyboard's arrow keys |

## Driving by hand

Hold an arrow on the pad, or an arrow key on the keyboard: ↑ forward, ↓ back, ← and → turn on the spot. The rover stops 0.4 s after you let go, and also if the connection is lost, because the page must keep repeating the command. Driving straight by hand for about 2 s also teaches the rover its heading, so it can skip its measuring run before the first trip.

## Updates and errors

Two icons in the header collect messages, each with a counter of new entries.

| List | Examples |
|---|---|
| Updates | calibration started and finished, anchors found, target reached, heading measured, rover events |
| Errors | rover offline, no gyro heading, low battery, A0 timing beacon missing, wiring finding (the rover turned the wrong way) |

![Error list during a test with a discharged battery](assets/images/dashboard-errors.jpg)

## The session log

The rover records every ranging cycle, position, command and event in 1 MB of its PSRAM. **Display → Download the session log** saves it as a text file. When the buffer is full, the oldest lines are overwritten. It is the quickest way to find out why a trip went wrong.

## Website demo

The project website also has an interactive plan where a simulated rover drives to clicked targets.

![The website's interactive plan](assets/images/website-demo.gif)
