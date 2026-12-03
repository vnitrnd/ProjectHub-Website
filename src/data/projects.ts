import {ProjectRecord} from '../types/project';

export const PROJECTS: ProjectRecord[] = [
  {
    id: 'proj-doc-sign',
    title: 'Remote Document Signing App',
    slug: 'doc-sign',
    shortDescription:
      'Browser-based remote document signing workflow designed for tamper-evident PDF hashing, multi-party signature placement, and verifiable audit trails.',
    introduction:
      'A web platform enabling distributed teams and academic coordinators to prepare PDF documents, coordinate remote sign-off, and verify document integrity using cryptographic digests.',
    overview:
      'Remote Document Signing App streamlines formal document approval without requiring proprietary desktop clients or physical print-scan cycles. Documents are prepared in the browser, assigned signature fields per recipient, hashed before and after signature embedding, and exported alongside a structured verification record.',
    coverImage: '/src/assets/images/project_doc_sign_cover_1796275870423.jpg',
    coverAlt:
      'Minimalist silver tablet displaying a digital document signing layout next to a closed laptop on a stone desk.',
    coverIsRepresentative: true,
    technologies: ['TypeScript', 'React', 'WebCrypto API', 'PDF-lib', 'Node.js'],
    featured: true,
    publishedAt: '2026-02-18',
    githubUrl: 'https://github.com/vnitrnd/doc-sign',
    githubLabel: 'github.com/vnitrnd/doc-sign',
    documentationStatus: 'demonstration',
    documentationNote:
      'Demonstration showcase record: architecture, workflows, and representative visuals illustrate the project documentation structure alongside its repository link.',
    problemStatement:
      'Institutional approvals frequently stall when signatories work across remote locations. Printing, manually signing, scanning, and emailing PDFs degrades visual clarity, introduces version confusion, and strips verifiable metadata linking a signature event to the exact file bytes.',
    objectives: [
      'Provide a responsive browser interface for uploading PDFs and placing signature, date, and initials coordinates.',
      'Compute deterministic cryptographic digests (SHA-256) prior to and following document sealing so post-signing alterations are immediately detectable.',
      'Generate clean, self-contained signed PDFs with an embedded audit summary page for offline archival.',
      'Minimize third-party runtime dependencies so the signing client can run reliably in standard modern browsers.',
    ],
    keyFeatures: [
      {
        title: 'Interactive Coordinate Placement',
        description:
          'Drag-and-place signature and annotation bounds onto multi-page PDF canvases with normalized page-relative coordinates.',
      },
      {
        title: 'Client-Side Integrity Hashing',
        description:
          'Uses browser WebCrypto primitives to compute file digests before transmission and verify matching document hashes at verification time.',
      },
      {
        title: 'Sequential & Parallel Signer Links',
        description:
          'Supports tokenized signing invitations so multiple reviewers can inspect and sign the same document revision cleanly.',
      },
      {
        title: 'Structured Audit Trail Export',
        description:
          'Records timestamped signing events and signer metadata into a printable summary appended to the finalized PDF package.',
      },
    ],
    softwareRequirements: [
      {
        item: 'Modern Web Browser (Chromium, Firefox, or Safari)',
        role: 'Executes canvas PDF rendering, signature capture, and WebCrypto SHA-256 hashing.',
      },
      {
        item: 'Node.js LTS Runtime',
        role: 'Serves REST endpoints for signing session coordination and tokenized document retrieval.',
      },
      {
        item: 'PDF Manipulation Engine (PDF-lib)',
        role: 'Embeds vector stroke signatures, metadata stamps, and audit summary pages into PDF streams.',
      },
    ],
    technologyStack: [
      {
        layer: 'Frontend Interface',
        tools: ['React', 'TypeScript', 'Tailwind CSS'],
        rationale:
          'Ensures strongly typed coordinate state management and responsive canvas scaling across desktop and tablet screens.',
      },
      {
        layer: 'Document & Cryptography',
        tools: ['PDF-lib', 'PDF.js', 'WebCrypto API'],
        rationale:
          'Handles PDF parsing, page rasterization, vector signature embedding, and SHA-256 digest computation natively in the browser.',
      },
      {
        layer: 'API & Session Layer',
        tools: ['Node.js', 'Express', 'Signed Session Tokens'],
        rationale:
          'Coordinates multi-party signing order and validates document state transitions without heavy infrastructure.',
      },
    ],
    systemArchitecture: {
      summary:
        'The application separates document rendering and cryptographic hashing on the client from lightweight session orchestration on the server, ensuring document bytes remain consistent from upload through final sealing.',
      components: [
        {
          name: 'Document Canvas & Field Mapper',
          responsibility:
            'Renders PDF pages and maps screen pointer coordinates into PDF point coordinates.',
        },
        {
          name: 'Signature Capture & Digest Module',
          responsibility:
            'Captures vector stylus/mouse strokes and computes pre-seal and post-seal SHA-256 digests.',
        },
        {
          name: 'Signing Session Coordinator',
          responsibility:
            'Tracks signer completion status, enforces signing order, and prevents duplicate submissions.',
        },
        {
          name: 'PDF Sealing & Audit Packager',
          responsibility:
            'Flattens placed signatures into the target PDF and attaches a human-readable audit log.',
        },
      ],
    },
    blockDiagrams: [
      {
        id: 'doc-sign-arch-diagram',
        title: 'System Architecture Overview',
        caption:
          'Conceptual data flow between the browser signing workspace, cryptographic digest module, and session coordinator.',
        diagramKey: 'doc-sign-arch',
      },
      {
        id: 'doc-sign-flow-diagram',
        title: 'Document Sealing & Verification Sequence',
        caption:
          'Step-by-step lifecycle from PDF ingestion and field placement through sealed export and hash verification.',
        diagramKey: 'doc-sign-flow',
      },
    ],
    workingPrinciple:
      'When an initiator uploads a PDF, the client computes a baseline SHA-256 digest and stores normalized field coordinates. Each invited recipient reviews the rendered pages, draws or selects a signature vector, and submits confirmation. Once all required fields are completed, the sealing module embeds the vector paths into the PDF structure, appends an audit summary, and outputs a final SHA-256 checksum for independent verification.',
    methodology: [
      {
        phase: '01. Coordinate Normalization',
        summary:
          'Convert viewport pixel positions into resolution-independent ratios so signature bounds align accurately across varying zoom levels and PDF page sizes.',
      },
      {
        phase: '02. Vector Signature Encoding',
        summary:
          'Store drawn signatures as smooth Bezier SVG paths rather than low-resolution bitmaps to preserve crisp edges when printed or zoomed.',
      },
      {
        phase: '03. Digest Verification Workflow',
        summary:
          'Compare the exported PDF hash against the stored verification record to detect any byte-level modification after signing.',
      },
    ],
    softwareImplementation:
      'The client module isolates PDF rendering state from signature input state using custom React hooks. Signature strokes are sampled via Pointer Events, smoothed with quadratic curve interpolation, and serialized as SVG path commands before embedding via PDF-lib. API routes validate session tokens and transition document records strictly through draft, pending, and sealed states.',
    resultsAndTesting: {
      summary:
        'Verification scenarios below describe the functional test cases defined for the demonstration workflow; no fabricated quantitative throughput metrics are claimed.',
      scenarios: [
        {
          testCase: 'Multi-page coordinate alignment',
          verificationMethod: 'Inspection of sealed PDF across A4 and Letter page sizes at 100% and 200% zoom.',
          observation: 'Vector signatures remain anchored to designated bounding boxes without clipping.',
        },
        {
          testCase: 'Post-seal tamper detection',
          verificationMethod: 'Re-computing SHA-256 digest on an intentionally altered sealed PDF file.',
          observation: 'Verification step flags a digest mismatch against the sealed reference hash.',
        },
        {
          testCase: 'Tablet stylus & touch input',
          verificationMethod: 'Pointer event capture test on touch-enabled viewport widths.',
          observation: 'Canvas prevents unintended page scrolling during active stroke drawing.',
        },
      ],
    },
    gallery: [
      {
        src: '/src/assets/images/project_doc_sign_cover_1796275870423.jpg',
        alt: 'Tablet displaying document signing canvas alongside laptop',
        caption: 'Representative signing workstation preview showing tablet stylus signature placement.',
        isRepresentative: true,
      },
      {
        src: '/src/assets/images/gallery_doc_sign_workflow_1796275872449.jpg',
        alt: 'Minimalist monitor displaying document verification timeline',
        caption: 'Representative verification timeline view illustrating cryptographic audit tracking.',
        isRepresentative: true,
      },
    ],
    futureScope: [
      'Integration with X.509 hardware security tokens and PKCS#7 detached digital signatures for legally binding PKI compliance.',
      'Time-stamping authority (TSA) integration to provide independently notarized signing timestamps.',
      'Role-based template libraries for recurring institutional forms and laboratory approvals.',
    ],
    references: [
      {
        title: 'W3C Web Cryptography API Specification',
        source: 'World Wide Web Consortium (W3C)',
        url: 'https://www.w3.org/TR/WebCryptoAPI/',
      },
      {
        title: 'PDF-lib JavaScript PDF Creation & Modification',
        source: 'Open-Source Documentation',
        url: 'https://pdf-lib.js.org/',
      },
      {
        title: 'Remote Document Signing App Repository',
        source: 'GitHub',
        url: 'https://github.com/vnitrnd/doc-sign',
      },
    ],
  },
  {
    id: 'proj-face-5g',
    title: 'Private 5G Face Recognition and Attendance System',
    slug: 'face-recognition-5g',
    shortDescription:
      'Low-latency edge vision attendance pipeline operating over a private 5G network slice to connect campus camera nodes with centralized inference.',
    introduction:
      'An end-to-end communication and computer vision architecture combining local camera capture, private 5G wireless transport, and automated attendance logging.',
    overview:
      'Private 5G Face Recognition and Attendance System investigates how dedicated private 5G wireless connectivity supports real-time multi-camera video streams for institutional attendance automation. Instead of relying on congested public Wi-Fi or expensive fiber trenching to every classroom entry, edge camera units stream encrypted frames over a private 5G uplink to an on-premise edge inference server.',
    coverImage: '/src/assets/images/project_face_5g_cover_1796275871566.jpg',
    coverAlt:
      'Precision edge vision camera module positioned next to a compact brushed-aluminum 5G small-cell radio transceiver.',
    coverIsRepresentative: true,
    technologies: ['Python', 'OpenCV', 'PyTorch', 'Private 5G', 'gRPC', 'FastAPI'],
    featured: true,
    publishedAt: '2026-03-04',
    githubUrl: 'https://github.com/vnitrnd/face-recognition-5g',
    githubLabel: 'github.com/vnitrnd/face-recognition-5g',
    documentationStatus: 'demonstration',
    documentationNote:
      'Demonstration showcase record: reflects the system architecture and engineering design framework under vnitrnd without fabricated wireless throughput or accuracy benchmarks.',
    problemStatement:
      'Manual roll-call and RFID swipe cards consume instructional time and remain susceptible to proxy attendance. Meanwhile, deploying high-definition vision nodes across large campuses often encounters Wi-Fi channel contention, unpredictable latency, and high cabling overhead.',
    objectives: [
      'Design a modular video ingestion pipeline connecting edge camera terminals to an on-premise inference node over a private 5G radio link.',
      'Extract facial embeddings at the edge server and match against an enrolled consent-based directory without storing raw continuous video.',
      'Log attendance events with timestamp, terminal identifier, and confidence threshold validation.',
      'Observe uplink stability and frame-processing behavior under private wireless network conditions.',
    ],
    keyFeatures: [
      {
        title: 'Private 5G Uplink Transport',
        description:
          'Routes camera streams through dedicated private 5G CPEs and local User Plane Function (UPF) breakout to keep biometric traffic strictly on-premise.',
      },
      {
        title: 'Embedding-Based Identity Matching',
        description:
          'Generates fixed-length facial feature vectors for similarity comparison rather than matching raw pixel templates.',
      },
      {
        title: 'Duplicate-Window Debouncing',
        description:
          'Prevents repeated attendance entries when a registered individual remains within camera view across consecutive frames.',
      },
      {
        title: 'Privacy-First Frame Disposal',
        description:
          'Processes transient frames in memory and persists only structured attendance records and anonymized session diagnostics.',
      },
    ],
    hardwareRequirements: [
      {
        item: 'Edge Vision Terminal (Single-Board Computer + Global-Shutter Camera)',
        role: 'Captures entry-point frames, performs basic motion/face pre-filtering, and encodes streams.',
      },
      {
        item: '5G Customer Premises Equipment (CPE) / M.2 5G Modem',
        role: 'Provides dedicated cellular uplink from camera node to the private 5G gNodeB.',
      },
      {
        item: 'Private 5G gNodeB & Local Core Network Host',
        role: 'Manages radio access and local UPF routing directly to the campus edge server.',
      },
      {
        item: 'On-Premise Edge Inference Workstation (GPU-accelerated)',
        role: 'Runs face alignment, embedding extraction, and vector similarity lookup.',
      },
    ],
    softwareRequirements: [
      {
        item: 'Python 3.11+ with OpenCV & PyTorch / ONNX Runtime',
        role: 'Executes face detection, alignment, and embedding inference pipelines.',
      },
      {
        item: 'FastAPI & gRPC Streaming Service',
        role: 'Handles low-overhead frame transport and attendance record REST endpoints.',
      },
      {
        item: 'Open-Source 5G Core Stack (e.g., Open5GS / OAI)',
        role: 'Coordinates private SIM authentication, session establishment, and local traffic breakout.',
      },
    ],
    technologyStack: [
      {
        layer: 'Wireless & Network Plane',
        tools: ['Private 5G NR', 'Local UPF Breakout', 'RTSP / gRPC'],
        rationale:
          'Keeps biometric video streams isolated inside the local campus network while avoiding physical Ethernet runs.',
      },
      {
        layer: 'Computer Vision Pipeline',
        tools: ['OpenCV', 'ONNX Runtime', 'Face Alignment & Embedding Models'],
        rationale:
          'Separates lightweight bounding-box detection from embedding comparison for predictable inference scheduling.',
      },
      {
        layer: 'Attendance Service',
        tools: ['FastAPI', 'Python', 'Structured Event Log'],
        rationale:
          'Provides clean API boundaries for querying attendance sessions and managing enrolled rosters.',
      },
    ],
    systemArchitecture: {
      summary:
        'A three-tier edge architecture connects camera capture nodes over a private 5G radio link directly to a local UPF and GPU-backed recognition service, avoiding external cloud round-trips.',
      components: [
        {
          name: 'Camera Capture & Pre-Filter Node',
          responsibility:
            'Acquires frames, applies ROI cropping or motion gating, and transmits encoded frames via the 5G CPE.',
        },
        {
          name: 'Private 5G RAN & Local UPF',
          responsibility:
            'Terminates cellular radio bearers and routes IP packets locally to the edge compute subnet.',
        },
        {
          name: 'Inference & Matching Engine',
          responsibility:
            'Aligns detected faces, computes feature embeddings, and checks cosine similarity against enrolled vectors.',
        },
        {
          name: 'Attendance Logger & Debouncer',
          responsibility:
            'Applies cooldown windows per identity and writes validated attendance records.',
        },
      ],
    },
    blockDiagrams: [
      {
        id: 'face-5g-arch-diagram',
        title: 'Private 5G Edge Vision Architecture',
        caption:
          'End-to-end signal path from entry camera node through private 5G gNodeB and local UPF to the inference server.',
        diagramKey: 'face-5g-arch',
      },
      {
        id: 'face-5g-flow-diagram',
        title: 'Frame Ingestion & Attendance Pipeline',
        caption:
          'Processing stages from frame capture and face alignment to threshold-gated attendance logging.',
        diagramKey: 'face-5g-flow',
      },
    ],
    workingPrinciple:
      'Camera terminals positioned at room entrances capture video frames and transmit them over a private 5G uplink to the local core network. The UPF forwards packets immediately to the co-located inference server without traversing the public internet. For each detected face region, the vision pipeline normalizes facial landmarks, computes an embedding vector, and evaluates cosine similarity against enrolled references. Matches exceeding the configured threshold trigger a debounced attendance entry.',
    methodology: [
      {
        phase: '01. Private Network Isolation',
        summary:
          'Configure dedicated SIM credentials and local UPF routing rules so camera traffic stays strictly inside the lab VLAN.',
      },
      {
        phase: '02. Two-Stage Vision Pipeline',
        summary:
          'Decouple fast face detection from heavier embedding inference so empty corridor frames do not trigger unnecessary model passes.',
      },
      {
        phase: '03. Threshold Calibration & Debouncing',
        summary:
          'Apply strict similarity thresholds and per-person cooldown timers to suppress false positives and duplicate entries.',
      },
    ],
    hardwareImplementation:
      'The hardware testbed pairs an embedded camera terminal connected via Gigabit Ethernet to a 5G CPE module, communicating wirelessly with an indoor private 5G small-cell radio head. The core host and inference workstation reside on the same local switch fabric to keep backhaul hops minimal.',
    softwareImplementation:
      'Frame ingestion services run asynchronously to decouple socket reception from model batching. Detected face crops are aligned to canonical eye-nose coordinates before generating embeddings, and attendance events are persisted with UTC timestamps and terminal identifiers.',
    resultsAndTesting: {
      summary:
        'Test cases below outline the qualitative validation protocol used in the prototype setup; measured wireless latency and recognition accuracy figures are intentionally omitted until verified experimental datasets are published in the repository.',
      scenarios: [
        {
          testCase: 'Local UPF traffic confinement',
          verificationMethod: 'Packet inspection on the edge router during active video streaming.',
          observation: 'Camera-to-inference packets route solely across local private subnets without external WAN egress.',
        },
        {
          testCase: 'Duplicate-entry suppression',
          verificationMethod: 'Continuous presence of an enrolled subject in front of the camera across multiple seconds.',
          observation: 'Attendance logger records a single entry per configured session window.',
        },
        {
          testCase: 'Unenrolled subject handling',
          verificationMethod: 'Presentation of faces outside the enrolled vector store.',
          observation: 'Frames fall below similarity threshold and do not produce attendance records.',
        },
      ],
    },
    gallery: [
      {
        src: '/src/assets/images/project_face_5g_cover_1796275871566.jpg',
        alt: 'Edge vision camera and compact 5G small-cell radio unit',
        caption: 'Representative hardware pairing of an edge optical sensor and compact 5G small-cell transceiver.',
        isRepresentative: true,
      },
    ],
    futureScope: [
      'Active liveness and anti-spoofing checks (depth or IR cues) to prevent printed photo or screen replay attempts.',
      'Multi-camera handoff across adjacent corridors with QoS slice prioritization under concurrent network load.',
      'On-device quantization so initial face bounding boxes are cropped before wireless transmission to reduce uplink bandwidth.',
    ],
    references: [
      {
        title: '3GPP 5G System Architecture (TS 23.501)',
        source: '3GPP Technical Specification',
      },
      {
        title: 'OpenCV & ONNX Runtime Documentation',
        source: 'Open-Source Vision Tooling',
      },
      {
        title: 'Private 5G Face Recognition & Attendance Repository',
        source: 'GitHub',
        url: 'https://github.com/vnitrnd/face-recognition-5g',
      },
    ],
  },
  {
    id: 'proj-power-electronics',
    title: 'Power Electronics Converter Projects',
    slug: 'power-electronics',
    shortDescription:
      'Hardware and closed-loop digital control implementations of DC-DC and DC-AC power converters for renewable integration and laboratory testing.',
    introduction:
      'A collection of custom-designed power stage topologies, gate-drive circuits, and microcontroller-based PWM control loops engineered for hands-on power conversion research.',
    overview:
      'Power Electronics Converter Projects brings together modular hardware designs and digital control firmware for switched-mode power conversion—spanning buck/boost DC-DC stages, isolated bridge topologies, and inverter modulation schemes. Each converter module emphasizes clean PCB layout, isolated gate driving, real-time current/voltage sensing, and safe benchtop characterization.',
    coverImage: '/src/assets/images/project_power_electronics_cover_1796275871336.jpg',
    coverAlt:
      'Close-up studio photograph of a custom power electronics PCB with copper toroidal inductors, black heatsinks, and film capacitors.',
    coverIsRepresentative: true,
    technologies: ['KiCad', 'C / Embedded DSP', 'STM32 / C2000', 'SPICE', 'MATLAB / Simulink'],
    featured: true,
    publishedAt: '2026-01-27',
    githubUrl: 'https://github.com/vnitrnd/power-electronics',
    githubLabel: 'github.com/vnitrnd/power-electronics',
    documentationStatus: 'demonstration',
    documentationNote:
      'Demonstration showcase record: documents the converter engineering framework and laboratory workflow; specific converter ratings and oscilloscope measurements are omitted unless verified in repository releases.',
    problemStatement:
      'Academic power electronics prototypes often suffer from parasitic ringing, inadequate gate-drive isolation, and fragile breadboard wiring when transitioning from circuit simulation to physical hardware. A repeatable modular board and firmware architecture bridges simulation models and safe bench testing.',
    objectives: [
      'Design low-inductance PCB power loops with clear separation between high-current switching paths and sensitive analog feedback traces.',
      'Implement isolated gate-driver stages with configurable dead-time and hardware over-current protection.',
      'Develop deterministic interrupt-driven PWM and PI/PR closed-loop control firmware on real-time microcontrollers.',
      'Validate switching behavior and thermal stability systematically using isolated benchtop probes.',
    ],
    keyFeatures: [
      {
        title: 'Isolated Gate-Drive Architecture',
        description:
          'Separates microcontroller logic ground from high-side/low-side switching nodes using isolated gate drivers and bootstrap/isolated bias rails.',
      },
      {
        title: 'Hardware Fault Protection',
        description:
          'Includes comparator-based over-current and over-voltage trip latches that force PWM outputs into a safe high-impedance state.',
      },
      {
        title: 'High-Resolution Digital Control',
        description:
          'Synchronizes ADC current and voltage sampling directly with PWM timer centers to minimize switching-noise aliasing.',
      },
      {
        title: 'Modular Test Points',
        description:
          'Exposes dedicated Kelvin-sense and oscilloscope probe sockets for gate-source, drain-source, and inductor current inspection.',
      },
    ],
    hardwareRequirements: [
      {
        item: 'Custom Multi-Layer Power Stage PCB',
        role: 'Houses MOSFET/IGBT half-bridge or converter switches, DC-link capacitors, and custom wound inductors.',
      },
      {
        item: 'Real-Time Control MCU / DSP Board',
        role: 'Generates complementary dead-time PWM waveforms and executes closed-loop control interrupts.',
      },
      {
        item: 'Current & Voltage Sensing Front-End',
        role: 'Conditions Hall-effect or shunt current measurements and isolated bus voltage feedback for MCU ADC inputs.',
      },
      {
        item: 'Laboratory DC Supply, Electronic Load & Differential Probes',
        role: 'Enables controlled power-up, step-load testing, and safe high-voltage waveform capture.',
      },
    ],
    softwareRequirements: [
      {
        item: 'KiCad EDA',
        role: 'Schematic capture, creepage/clearance rule checks, and multi-layer PCB Gerber generation.',
      },
      {
        item: 'LTspice / PLECS / Simulink',
        role: 'Pre-layout topology simulation, loop-gain analysis, and passive component sizing.',
      },
      {
        item: 'Embedded C Toolchain & Hardware Debugger',
        role: 'Compiles deterministic ISR control firmware and inspects real-time regulator variables.',
      },
    ],
    technologyStack: [
      {
        layer: 'Simulation & Magnetics',
        tools: ['LTspice', 'MATLAB / Simulink'],
        rationale:
          'Verifies converter duty-cycle response, inductor ripple current, and compensator stability prior to hardware fabrication.',
      },
      {
        layer: 'Hardware & PCB Design',
        tools: ['KiCad', 'Isolated Gate Drivers', 'Wide-Bandgap / Silicon MOSFETs'],
        rationale:
          'Provides disciplined copper pour geometry, Kelvin source returns, and adequate thermal dissipation.',
      },
      {
        layer: 'Embedded Control Firmware',
        tools: ['Embedded C', 'Timer-Synced ADC', 'Digital PI Compensator'],
        rationale:
          'Maintains deterministic cycle-by-cycle regulation and deterministic fault shutdown.',
      },
    ],
    systemArchitecture: {
      summary:
        'Each converter module pairs a high-power switching stage with an isolated sensing and gate-drive boundary, supervised by a real-time digital controller executing synchronized ADC-to-PWM loops.',
      components: [
        {
          name: 'Power Switching & Filter Stage',
          responsibility:
            'Transfers energy across controlled semiconductor switches, magnetic inductors, and output filter capacitors.',
        },
        {
          name: 'Isolated Gate-Driver Interface',
          responsibility:
            'Translates 3.3V logic PWM commands into high-current gate pulses with dead-time protection.',
        },
        {
          name: 'Feedback & Fault Conditioning',
          responsibility:
            'Scales output voltage and inductor current into ADC range while feeding fast hardware trip comparators.',
        },
        {
          name: 'Digital Control Loop (ISR)',
          responsibility:
            'Samples feedback at PWM midpoint, computes error compensation, and updates duty-cycle registers.',
        },
      ],
    },
    blockDiagrams: [
      {
        id: 'power-conv-arch-diagram',
        title: 'Power Stage & Isolation Boundary',
        caption:
          'Functional partitioning between the high-current switching power stage, isolation barrier, and digital controller.',
        diagramKey: 'power-conv-arch',
      },
      {
        id: 'power-conv-control-diagram',
        title: 'Closed-Loop Digital PWM Control Flow',
        caption:
          'Synchronized ADC sampling, digital compensator update, dead-time insertion, and hardware fault interlock.',
        diagramKey: 'power-conv-control',
      },
    ],
    workingPrinciple:
      'The power converter regulates output voltage or current by varying the duty cycle of high-frequency semiconductor switches according to feedback measurements. At each switching period, the microcontroller triggers an ADC conversion synchronized to the midpoint of the PWM carrier to sample clean average inductor current and output voltage. A digital compensator computes the updated duty cycle while hardware dead-time logic prevents shoot-through conduction across complementary switches.',
    methodology: [
      {
        phase: '01. Analytical Sizing & Simulation',
        summary:
          'Derive inductor, capacitor, and semiconductor stress budgets analytically and verify transient response in circuit simulation.',
      },
      {
        phase: '02. Low-Parasitic PCB Layout',
        summary:
          'Minimize switching loop area, route gate-drive traces tightly with return paths, and enforce voltage clearance rules.',
      },
      {
        phase: '03. Staged Bench Commissioning',
        summary:
          'Verify logic rails and dead-time signals unpowered first, followed by low-voltage open-loop double-pulse checks before closed-loop load steps.',
      },
    ],
    hardwareImplementation:
      'Power stage PCBs use heavy copper pours for DC-link and switch nodes, local ceramic decoupling right across bridge legs, and extruded heatsinks mounted to switching packages. Current sensing resistors or Hall sensors feed differential amplifiers positioned away from high dv/dt switch nodes.',
    softwareImplementation:
      'Firmware initializes high-resolution PWM timers with complementary outputs and hardware trip-zone inputs before enabling interrupts. The fast control ISR executes fixed-point or floating-point compensator arithmetic with anti-windup clamping and soft-start duty ramping.',
    resultsAndTesting: {
      summary:
        'Verification stages below document the laboratory commissioning checklist; specific efficiency curves or thermal figures are intentionally not fabricated.',
      scenarios: [
        {
          testCase: 'Dead-time & gate signal integrity check',
          verificationMethod: 'Differential probe inspection of high-side and low-side gate signals with DC bus unpowered.',
          observation: 'Complementary pulses exhibit clean rise/fall edges and non-overlapping dead-time intervals.',
        },
        {
          testCase: 'Open-loop switching waveform capture',
          verificationMethod: 'Oscilloscope capture across switch node and inductor current probe at reduced input voltage.',
          observation: 'Switching transitions confirm expected duty-cycle behavior prior to closed-loop enablement.',
        },
        {
          testCase: 'Fault trip-zone response',
          verificationMethod: 'Injecting a controlled over-current threshold trigger on the comparator test pin.',
          observation: 'Hardware trip input latches PWM outputs low within a single switching cycle.',
        },
      ],
    },
    gallery: [
      {
        src: '/src/assets/images/project_power_electronics_cover_1796275871336.jpg',
        alt: 'Custom power electronics PCB with copper inductors and heatsinks',
        caption: 'Representative hardware assembly highlighting toroidal magnetics, DC-link capacitors, and heatsink layout.',
        isRepresentative: true,
      },
      {
        src: '/src/assets/images/gallery_hardware_testbench_1796275874049.jpg',
        alt: 'Oscilloscope showing multi-channel PWM waveforms beside converter board',
        caption: 'Representative laboratory commissioning bench with multi-channel PWM waveform probing.',
        isRepresentative: true,
      },
    ],
    futureScope: [
      'Evaluation of GaN and SiC wide-bandgap switching stages for higher switching frequencies and compact magnetics.',
      'Bidirectional power-flow control modes for battery energy storage and microgrid lab experiments.',
      'Automated telemetry capture scripts over UART/CAN to export oscilloscope and controller logs cleanly.',
    ],
    references: [
      {
        title: 'Fundamentals of Power Electronics (Erickson & Maksimović)',
        source: 'Reference Textbook',
      },
      {
        title: 'KiCad Electronic Design Automation Suite',
        source: 'Open-Source EDA Documentation',
        url: 'https://www.kicad.org/',
      },
      {
        title: 'Power Electronics Converter Projects Repository',
        source: 'GitHub',
        url: 'https://github.com/vnitrnd/power-electronics',
      },
    ],
  },
];
