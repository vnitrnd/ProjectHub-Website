# 10. Step-by-step application walkthrough

Follow the end-to-end DocSign workflow from host startup and live WebRTC camera streaming through document cropping, handwritten signature capture, physical plotting on the Bachin TA4, and PDF export.

## Phase A — Host preparation

### 1. Prepare hardware
Place paper on the Bachin TA4, mount and align the pen, position the USB camera overhead over the page, and connect both the camera and plotter to the Windows host PC.

### 2. Launch host controller
From `host/`, activate the virtual environment and run `python host_app.py`. Select the Webcam source, camera orientation, and Machine COM port.

### 3. Connect host
Click Connect and wait for `Machine ready`. Confirm relay connection and machine initialization in the host log. Camera-only mode permits live view but cannot plot.

## Phase B — Android capture

### 4. Pair phone
Launch DocSign Pro on Android and enter the eight-character pairing code displayed by the host controller.

### 5. Check live feed
Wait for the host camera WebRTC stream to appear on the Android home screen. Verify live resolution (`1080p`), pause/resume streaming controls, and paper alignment before capturing.

![1. DocSign Pro home screen showing the live WebRTC camera view, A4 auto-crop indicator, pause/resolution controls, and Capture Document button](assets/images/home.png)

### 6. Capture document
Tap **Capture Document**. Android sends a capture request over the signaling WebSocket; the Windows host grabs a still frame and detects suggested page corners.

### 7. Adjust crop
Inspect all four corner markers on the captured frame. Drag markers if needed to align the A4 page boundaries, then choose **Retake**, convert to **PDF**, or **Confirm Scan** to perspective-warp the document.

![2. Document edge detection and four-corner adjustment interface with Retake, PDF conversion, and Confirm Scan controls](assets/images/corners.png)

## Phase C — Signature

### 8. Draw signature
Use a finger or stylus in the Doodle editor to draw the signature directly over the warped page preview. Adjust stroke width with the Pen thickness slider, or use Undo, Redo, Clear, Save, PDF export, Share, and Saved Signs controls.

![4. Doodle signature drawing interface showing Pen thickness control, Undo/Redo, Clear, Save, PDF, Share, and Saved Signs toolbar](assets/images/sign.png)

Zoom in if needed for fine detail, inspect the drawn strokes, and tap **Review & Send to Plotter** once ready.

![5. Handwritten signature drawn on-screen over the captured page with active 1.4x zoom and Review & Send to Plotter action](assets/images/signed.png)

### 9. Preview
Inspect the **Doodled Signature Preview** modal to verify signature placement and appearance on the page. Placement is operator-controlled directly on the document canvas.

![6. Final doodled signature preview showing overlaid signature placement on the captured physical page](assets/images/preview.png)

### 10. Submit
Tap **Send to plotter** in the confirmation prompt after verifying toolhead origin alignment and page orientation, or choose **Keep editing** to revise strokes. The app verifies host machine status, renders the doodle PNG, normalizes stroke coordinates, and uploads multipart job data.

![7. Final approval and signature submission dialog confirming toolhead origin before dispatching strokes to the plotter](assets/images/send.png)

## Phase D — Plot

### 11. Backend and host pickup
The Node.js backend validates the multipart upload and queues the job as pending. The Windows host polls `/api/documents/pending` and retrieves the normalized stroke paths.

### 12. Generate G-code
The host maps normalized page points (`595 × 842`) to millimetres, applies plotter calibration, smooths stroke segments, and streams GRBL G-code over USB serial at 115200 baud.

### 13. Physical plotting
Monitor pen-up rapid travel and pen-down drawing live from the Android WebRTC feed. Use **Pause machine** at any time to halt motion safely while signing.

![8. Live plotter operation showing the Bachin TA4 toolhead drawing the signature on paper with real-time Pause machine, Sign Again, and New Document controls](assets/images/plotter_sign.png)

## Phase E — Output

### 14. Inspect final document
Once plotting finishes, inspect the completed physical signature on paper through the live camera feed and compare placement and proportions against the app preview.

![9. Completed physical signature drawn on paper and verified through the live camera stream](assets/images/plotter_signed.png)

### 15. Export PDF
Use the PDF export workflow from either the corner-adjustment screen or post-signing live view to name the scanned or signed document, download it to device storage, or open the Android share sheet.

![3. Name your PDF dialog with Download to device storage and Share options](assets/images/pdf.png)
