import {DiagramKey} from '../../types/project';

interface ProjectDiagramProps {
  diagramKey: DiagramKey;
}

export function ProjectDiagram({diagramKey}: ProjectDiagramProps) {
  switch (diagramKey) {
    case 'doc-sign-arch':
      return (
        <svg
          viewBox="0 0 820 260"
          className="w-full h-auto"
          role="img"
          aria-label="Remote Document Signing App system architecture diagram"
        >
          <rect x="0" y="0" width="820" height="260" rx="12" fill="#F8FAFC" />
          {/* Client Boundary */}
          <rect
            x="24"
            y="24"
            width="470"
            height="212"
            rx="10"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          <text
            x="40"
            y="48"
            fill="#475569"
            fontSize="11"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
          >
            BROWSER CLIENT WORKSPACE
          </text>

          <rect
            x="44"
            y="72"
            width="180"
            height="64"
            rx="8"
            fill="#F1F5F9"
            stroke="#94A3B8"
          />
          <text x="134" y="100" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">
            PDF Canvas Viewer
          </text>
          <text x="134" y="119" textAnchor="middle" fill="#475569" fontSize="11">
            Normalized Field Mapper
          </text>

          <rect
            x="44"
            y="156"
            width="180"
            height="60"
            rx="8"
            fill="#F1F5F9"
            stroke="#94A3B8"
          />
          <text x="134" y="182" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">
            Stroke Capture
          </text>
          <text x="134" y="200" textAnchor="middle" fill="#475569" fontSize="11">
            Vector SVG Path Builder
          </text>

          <rect
            x="276"
            y="108"
            width="196"
            height="76"
            rx="8"
            fill="#EFF6FF"
            stroke="#2563EB"
            strokeWidth="1.5"
          />
          <text x="374" y="140" textAnchor="middle" fill="#1E3A8A" fontSize="13" fontWeight="600">
            WebCrypto &amp; PDF-lib
          </text>
          <text x="374" y="160" textAnchor="middle" fill="#1D4ED8" fontSize="11">
            SHA-256 Digest + Sealing
          </text>

          {/* Arrows inside client */}
          <line x1="224" y1="104" x2="268" y2="132" stroke="#64748B" strokeWidth="1.5" />
          <polygon points="268,127 276,136 264,137" fill="#64748B" />
          <line x1="224" y1="186" x2="268" y2="158" stroke="#64748B" strokeWidth="1.5" />
          <polygon points="264,154 276,154 268,164" fill="#64748B" />

          {/* Server Boundary */}
          <rect
            x="534"
            y="24"
            width="262"
            height="212"
            rx="10"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          <text
            x="550"
            y="48"
            fill="#475569"
            fontSize="11"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
          >
            SESSION COORDINATOR
          </text>

          <rect
            x="556"
            y="76"
            width="218"
            height="62"
            rx="8"
            fill="#F8FAFC"
            stroke="#94A3B8"
          />
          <text x="665" y="103" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">
            Tokenized Signer API
          </text>
          <text x="665" y="121" textAnchor="middle" fill="#475569" fontSize="11">
            Order &amp; State Validation
          </text>

          <rect
            x="556"
            y="156"
            width="218"
            height="60"
            rx="8"
            fill="#F8FAFC"
            stroke="#94A3B8"
          />
          <text x="665" y="182" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">
            Audit Log &amp; Hash Ledger
          </text>
          <text x="665" y="200" textAnchor="middle" fill="#475569" fontSize="11">
            Sealed Output Checksum
          </text>

          {/* Cross-boundary link */}
          <line
            x1="472"
            y1="146"
            x2="548"
            y2="146"
            stroke="#2563EB"
            strokeWidth="1.75"
            strokeDasharray="4 3"
          />
          <polygon points="546,141 556,146 546,151" fill="#2563EB" />
        </svg>
      );

    case 'doc-sign-flow':
      return (
        <svg
          viewBox="0 0 820 180"
          className="w-full h-auto"
          role="img"
          aria-label="Document sealing and verification sequence diagram"
        >
          <rect x="0" y="0" width="820" height="180" rx="12" fill="#F8FAFC" />
          {[
            {x: 24, title: '1. Ingest PDF', sub: 'Compute baseline hash'},
            {x: 184, title: '2. Map Fields', sub: 'Assign signer coords'},
            {x: 344, title: '3. Sign Event', sub: 'Capture vector strokes'},
            {x: 504, title: '4. Seal Package', sub: 'Embed audit summary'},
            {x: 664, title: '5. Verify Hash', sub: 'Match SHA-256 digest'},
          ].map((step, idx) => (
            <g key={step.title}>
              <rect
                x={step.x}
                y="46"
                width="132"
                height="86"
                rx="8"
                fill={idx === 4 ? '#EFF6FF' : '#FFFFFF'}
                stroke={idx === 4 ? '#2563EB' : '#CBD5E1'}
                strokeWidth="1.5"
              />
              <text
                x={step.x + 66}
                y="82"
                textAnchor="middle"
                fill={idx === 4 ? '#1E3A8A' : '#0F172A'}
                fontSize="12.5"
                fontWeight="600"
              >
                {step.title}
              </text>
              <text
                x={step.x + 66}
                y="104"
                textAnchor="middle"
                fill="#475569"
                fontSize="10.5"
              >
                {step.sub}
              </text>
              {idx < 4 && (
                <>
                  <line
                    x1={step.x + 132}
                    y1="89"
                    x2={step.x + 154}
                    y2="89"
                    stroke="#64748B"
                    strokeWidth="1.5"
                  />
                  <polygon
                    points={`${step.x + 152},84 ${step.x + 160},89 ${step.x + 152},94`}
                    fill="#64748B"
                  />
                </>
              )}
            </g>
          ))}
        </svg>
      );

    case 'face-5g-arch':
      return (
        <svg
          viewBox="0 0 820 250"
          className="w-full h-auto"
          role="img"
          aria-label="Private 5G Face Recognition and Attendance System architecture diagram"
        >
          <rect x="0" y="0" width="820" height="250" rx="12" fill="#0F172A" />
          {/* Node 1 */}
          <rect x="28" y="56" width="166" height="138" rx="10" fill="#1E293B" stroke="#334155" />
          <text x="111" y="88" textAnchor="middle" fill="#93C5FD" fontSize="11" fontFamily="JetBrains Mono, monospace">
            EDGE TERMINAL
          </text>
          <text x="111" y="116" textAnchor="middle" fill="#F8FAFC" fontSize="13.5" fontWeight="600">
            Camera &amp; 5G CPE
          </text>
          <text x="111" y="138" textAnchor="middle" fill="#94A3B8" fontSize="11">
            Frame Capture &amp; ROI
          </text>
          <text x="111" y="156" textAnchor="middle" fill="#94A3B8" fontSize="11">
            Encrypted Uplink
          </text>

          {/* Arrow 1 */}
          <line x1="194" y1="125" x2="232" y2="125" stroke="#60A5FA" strokeWidth="1.75" />
          <polygon points="230,120 240,125 230,130" fill="#60A5FA" />
          <text x="217" y="112" textAnchor="middle" fill="#93C5FD" fontSize="10" fontFamily="JetBrains Mono, monospace">
            5G NR
          </text>

          {/* Node 2 */}
          <rect x="242" y="56" width="176" height="138" rx="10" fill="#1E293B" stroke="#3B82F6" strokeWidth="1.5" />
          <text x="330" y="88" textAnchor="middle" fill="#93C5FD" fontSize="11" fontFamily="JetBrains Mono, monospace">
            PRIVATE 5G CORE
          </text>
          <text x="330" y="116" textAnchor="middle" fill="#F8FAFC" fontSize="13.5" fontWeight="600">
            gNodeB + Local UPF
          </text>
          <text x="330" y="138" textAnchor="middle" fill="#94A3B8" fontSize="11">
            On-Premise Breakout
          </text>
          <text x="330" y="156" textAnchor="middle" fill="#94A3B8" fontSize="11">
            Campus VLAN Isolation
          </text>

          {/* Arrow 2 */}
          <line x1="418" y1="125" x2="456" y2="125" stroke="#60A5FA" strokeWidth="1.75" />
          <polygon points="454,120 464,125 454,130" fill="#60A5FA" />

          {/* Node 3 */}
          <rect x="466" y="56" width="166" height="138" rx="10" fill="#1E293B" stroke="#334155" />
          <text x="549" y="88" textAnchor="middle" fill="#93C5FD" fontSize="11" fontFamily="JetBrains Mono, monospace">
            EDGE INFERENCE
          </text>
          <text x="549" y="116" textAnchor="middle" fill="#F8FAFC" fontSize="13.5" fontWeight="600">
            Vision Pipeline
          </text>
          <text x="549" y="138" textAnchor="middle" fill="#94A3B8" fontSize="11">
            Alignment &amp; Embeddings
          </text>
          <text x="549" y="156" textAnchor="middle" fill="#94A3B8" fontSize="11">
            Similarity Matching
          </text>

          {/* Arrow 3 */}
          <line x1="632" y1="125" x2="660" y2="125" stroke="#60A5FA" strokeWidth="1.75" />
          <polygon points="658,120 668,125 658,130" fill="#60A5FA" />

          {/* Node 4 */}
          <rect x="670" y="56" width="124" height="138" rx="10" fill="#1E293B" stroke="#334155" />
          <text x="732" y="88" textAnchor="middle" fill="#93C5FD" fontSize="11" fontFamily="JetBrains Mono, monospace">
            SERVICE
          </text>
          <text x="732" y="116" textAnchor="middle" fill="#F8FAFC" fontSize="13.5" fontWeight="600">
            Attendance
          </text>
          <text x="732" y="138" textAnchor="middle" fill="#94A3B8" fontSize="11">
            Debounced Log
          </text>
          <text x="732" y="156" textAnchor="middle" fill="#94A3B8" fontSize="11">
            FastAPI Store
          </text>
        </svg>
      );

    case 'face-5g-flow':
      return (
        <svg
          viewBox="0 0 820 170"
          className="w-full h-auto"
          role="img"
          aria-label="Face recognition processing and attendance logging pipeline"
        >
          <rect x="0" y="0" width="820" height="170" rx="12" fill="#F8FAFC" />
          {[
            {x: 24, title: '1. Frame Gate', sub: 'Motion & ROI crop'},
            {x: 184, title: '2. Detection', sub: 'Bounding box & landmarks'},
            {x: 344, title: '3. Embedding', sub: 'Feature vector extraction'},
            {x: 504, title: '4. Cosine Match', sub: 'Threshold validation'},
            {x: 664, title: '5. Log Event', sub: 'Cooldown & UTC record'},
          ].map((step, idx) => (
            <g key={step.title}>
              <rect
                x={step.x}
                y="42"
                width="132"
                height="86"
                rx="8"
                fill="#FFFFFF"
                stroke="#CBD5E1"
                strokeWidth="1.5"
              />
              <text x={step.x + 66} y="78" textAnchor="middle" fill="#0F172A" fontSize="12.5" fontWeight="600">
                {step.title}
              </text>
              <text x={step.x + 66} y="100" textAnchor="middle" fill="#475569" fontSize="10.5">
                {step.sub}
              </text>
              {idx < 4 && (
                <>
                  <line x1={step.x + 132} y1="85" x2={step.x + 154} y2="85" stroke="#64748B" strokeWidth="1.5" />
                  <polygon points={`${step.x + 152},80 ${step.x + 160},85 ${step.x + 152},90`} fill="#64748B" />
                </>
              )}
            </g>
          ))}
        </svg>
      );

    case 'power-conv-arch':
      return (
        <svg
          viewBox="0 0 820 260"
          className="w-full h-auto"
          role="img"
          aria-label="Power Electronics Converter power stage and isolation boundary diagram"
        >
          <rect x="0" y="0" width="820" height="260" rx="12" fill="#F8FAFC" />
          {/* Power Path */}
          <rect x="28" y="34" width="150" height="82" rx="8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
          <text x="103" y="68" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">
            DC Source Bus
          </text>
          <text x="103" y="88" textAnchor="middle" fill="#475569" fontSize="11">
            DC-Link Decoupling
          </text>

          <line x1="178" y1="75" x2="226" y2="75" stroke="#0F172A" strokeWidth="2" />
          <polygon points="224,70 234,75 224,80" fill="#0F172A" />

          <rect x="236" y="34" width="184" height="82" rx="8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.75" />
          <text x="328" y="68" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">
            Switching Bridge
          </text>
          <text x="328" y="88" textAnchor="middle" fill="#475569" fontSize="11">
            MOSFET / IGBT Power Stage
          </text>

          <line x1="420" y1="75" x2="468" y2="75" stroke="#0F172A" strokeWidth="2" />
          <polygon points="466,70 476,75 466,80" fill="#0F172A" />

          <rect x="478" y="34" width="154" height="82" rx="8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
          <text x="555" y="68" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">
            LC Filter Stage
          </text>
          <text x="555" y="88" textAnchor="middle" fill="#475569" fontSize="11">
            Toroidal L &amp; Film C
          </text>

          <line x1="632" y1="75" x2="672" y2="75" stroke="#0F172A" strokeWidth="2" />
          <polygon points="670,70 680,75 670,80" fill="#0F172A" />

          <rect x="682" y="34" width="110" height="82" rx="8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
          <text x="737" y="68" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">
            Load Stage
          </text>
          <text x="737" y="88" textAnchor="middle" fill="#475569" fontSize="11">
            Regulated Output
          </text>

          {/* Isolation Barrier */}
          <line
            x1="28"
            y1="142"
            x2="792"
            y2="142"
            stroke="#2563EB"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          <text
            x="410"
            y="136"
            textAnchor="middle"
            fill="#2563EB"
            fontSize="10.5"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
          >
            GALVANIC ISOLATION BOUNDARY (GATE DRIVE &amp; SENSING)
          </text>

          {/* Control Layer */}
          <rect x="210" y="166" width="184" height="68" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.5" />
          <text x="302" y="196" textAnchor="middle" fill="#1E3A8A" fontSize="13" fontWeight="600">
            Isolated Gate Drivers
          </text>
          <text x="302" y="214" textAnchor="middle" fill="#1D4ED8" fontSize="11">
            Dead-Time &amp; Fault Trip
          </text>

          <rect x="444" y="166" width="188" height="68" rx="8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
          <text x="538" y="196" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">
            MCU / DSP Controller
          </text>
          <text x="538" y="214" textAnchor="middle" fill="#475569" fontSize="11">
            Synced ADC + PWM Loop
          </text>

          {/* Feedback Arrows */}
          <line x1="302" y1="166" x2="302" y2="124" stroke="#2563EB" strokeWidth="1.5" />
          <polygon points="297,126 302,116 307,126" fill="#2563EB" />
          <line x1="444" y1="200" x2="402" y2="200" stroke="#2563EB" strokeWidth="1.5" />
          <polygon points="404,195 394,200 404,205" fill="#2563EB" />
          <line x1="555" y1="116" x2="555" y2="158" stroke="#64748B" strokeWidth="1.5" />
          <polygon points="550,156 555,166 560,156" fill="#64748B" />
        </svg>
      );

    case 'power-conv-control':
      return (
        <svg
          viewBox="0 0 820 170"
          className="w-full h-auto"
          role="img"
          aria-label="Closed-loop digital PWM control flow diagram"
        >
          <rect x="0" y="0" width="820" height="170" rx="12" fill="#F8FAFC" />
          {[
            {x: 24, title: '1. Midpoint ADC', sub: 'Sample V_out & I_L'},
            {x: 184, title: '2. Fault Check', sub: 'Comparator trip guard'},
            {x: 344, title: '3. Compensator', sub: 'Digital PI / PR loop'},
            {x: 504, title: '4. Dead-Time', sub: 'Complementary PWM'},
            {x: 664, title: '5. Gate Pulse', sub: 'Drive bridge switches'},
          ].map((step, idx) => (
            <g key={step.title}>
              <rect
                x={step.x}
                y="42"
                width="132"
                height="86"
                rx="8"
                fill="#FFFFFF"
                stroke="#CBD5E1"
                strokeWidth="1.5"
              />
              <text x={step.x + 66} y="78" textAnchor="middle" fill="#0F172A" fontSize="12.5" fontWeight="600">
                {step.title}
              </text>
              <text x={step.x + 66} y="100" textAnchor="middle" fill="#475569" fontSize="10.5">
                {step.sub}
              </text>
              {idx < 4 && (
                <>
                  <line x1={step.x + 132} y1="85" x2={step.x + 154} y2="85" stroke="#64748B" strokeWidth="1.5" />
                  <polygon points={`${step.x + 152},80 ${step.x + 160},85 ${step.x + 152},90`} fill="#64748B" />
                </>
              )}
            </g>
          ))}
        </svg>
      );
  }
}
