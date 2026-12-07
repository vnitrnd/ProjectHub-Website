# Dashboard and API

## On-board web plotter

The browser interface is embedded in the rover firmware and served over local Wi-Fi. It draws an HTML canvas map, accepts a destination by clicking or entering X/Y coordinates, and displays live rover state without requiring a remote server.

The map presents:

- A grid, anchor polygon, anchor labels/coordinates, side lengths, and diagonals.
- The current rover marker and a short position trail.
- Dashed range lines to anchors and live distance labels.
- A destination preview, active target, tolerance circle, path, and heading arrow.
- Residual error, map shape, update rate, age of the latest update, connection state, and estimated battery charge.
- Calibration progress, help, manual anchor entry, motor test, settings, and restart controls.

The canvas preserves equal scale between X and Y so that distances and shapes are not visually distorted. Mouse coordinates are converted back into map coordinates in centimetres.

## Connecting

Open `http://uwbtag.local` from a phone or computer on the same Wi-Fi network. If mDNS is unavailable, use the IP address shown on the rover's OLED. The anchors and rover must join the same 2.4 GHz network for survey requests and browser access.

## Rover HTTP routes

The report documents these routes. Check the current firmware before integrating another client because paths and payloads can change with firmware revisions.

| Method and path | Purpose |
|---|---|
| `GET /` | Serve the embedded plotter page |
| `GET /anchors` | Return the configured anchor coordinates, heights, offsets, and map state |
| `POST /set_anchors` | Save four manually entered anchors and tag height |
| `GET /survey/start` | Start an automatic anchor survey; rejected if already surveying or moving |
| `GET /survey/status` | Return survey state and progress text |
| `POST /anchor_survey_result` | Receive survey distances from an anchor |
| `GET /goto?x=…&y=…` | Start a mission to a target in centimetres; outside-area targets are rejected |
| `GET /stop` | Stop motors immediately and return to IDLE |
| `POST /restart` | Stop and restart the rover board |
| `POST /restart_anchors` | Request anchor restarts |
| `GET /restart_anchors/status` | Check anchor-restart progress |
| `GET /jog?d=…&ms=…` | Run a bounded manual test movement |
| `GET /rover_cfg` | Read or save drive, turn, tolerance, and motor-orientation settings |
| `WS /ws` | Receive live rover, position, survey, and anchor updates |

## WebSocket status

The report describes three main server-to-browser message families:

- `tag_update`: tag ID, four distances, X/Y estimate, residual, and whether the point was clamped.
- `rover`: navigation state/message, destination, distance remaining, heading/IMU status, survey progress, and battery voltage/percentage.
- `anchors_updated`: anchor coordinates, survey side lengths, tag height, and configured state.

The rover broadcasts updates periodically; the report lists up to 10 Hz for position messages and about 5 Hz for rover status.

## Local-network security

The report describes no login or authentication on this interface. It is intended for a local Wi-Fi network. Anyone who can reach the rover's network endpoints may be able to view status or issue controls, so use a trusted network and do not expose the rover directly to the internet.
