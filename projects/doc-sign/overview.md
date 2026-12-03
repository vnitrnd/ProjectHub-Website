# Remote Document Signing App (DocSign)

An Android-to-host workflow for capturing a physical document, preparing a handwritten signature, and reproducing it on paper with a **Bachin TA4 XY pen plotter**.

## Repository Structure

| Path | Purpose |
|---|---|
| `app/` | Android application (Kotlin / Jetpack Compose) |
| `host/` | Windows host controller, camera streaming and GRBL plotter control |
| `server/` | Node.js backend, document-job API and WebSocket signaling relay |
| `gradle/` | Gradle wrapper and dependency version catalog |
| `docs/` | Technical installation, architecture and operating manual |

## System Components & Stack

- **Android Client (`com.docsign.app`):** Kotlin, Jetpack Compose, Material 3, OkHttp (`4.12.0`), `stream-webrtc-android` (`1.3.9`), Google ML Kit Document Scanner (`16.0.0`), minSdk `24`, compile/targetSdk `35`, Java `11`.
- **Windows Host Controller (`host/host_app.py`):** Python `3.9+`, CustomTkinter GUI, OpenCV (`opencv-python`), NumPy, `aiortc` / PyAV WebRTC streaming, `websockets`, `pyserial` GRBL serial link, DirectShow camera enumeration (`pygrabber`, `comtypes`, `cv2-enumerate-cameras`).
- **Backend Service (`server/server.js`):** Node.js with Express (`^5.3.0`), Multer (`^2.5.0`) for multipart document uploads, and `ws` (`^8.23.1`) for WebSocket signaling relay.
- **Physical Output Hardware:** Bachin TA4 XY pen plotter controlled over USB serial at **115200 baud**.

## Architecture Notes

- Camera video is transported using **WebRTC**. WebSocket is used for signaling and control messages, not as the video transport.
- The Node backend provides REST endpoints for document jobs and a WebSocket signaling relay.
- The host polls for pending jobs, converts stroke coordinates to G-code, and controls the plotter over USB serial.
- The current backend keeps job metadata in memory and uploaded images in local storage; it is not a persistent database.
- The Android source currently normalizes page coordinates to **595 × 842 points**. Physical scale and alignment must be calibrated on the actual plotter.
- Pairing UI exists, but the reviewed backend routes/relay do not visibly enforce the derived pairing key. Do not treat it as verified server-side authentication without further implementation and testing.
