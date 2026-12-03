import {useEffect, useId, useState} from 'react';

interface MermaidDiagramProps {
  chart: string;
}

export function MermaidDiagram({chart}: MermaidDiagramProps) {
  const reactId = useId();
  const renderId = `mermaid-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [svg, setSvg] = useState<string>('');
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    let active = true;

    async function renderDiagram() {
      try {
        const {default: mermaid} = await import('mermaid');
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          fontFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
          themeVariables: {
            primaryColor: '#EFF6FF',
            primaryTextColor: '#1D1D1F',
            primaryBorderColor: '#2563EB',
            lineColor: '#475569',
            secondaryColor: '#F5F5F7',
            tertiaryColor: '#FFFFFF',
            fontSize: '14px',
          },
        });

        const {svg: renderedSvg} = await mermaid.render(renderId, chart.trim());
        if (active) {
          setSvg(renderedSvg);
          setHasError(false);
        }
      } catch {
        if (active) {
          setHasError(true);
        }
      }
    }

    renderDiagram();
    return () => {
      active = false;
    };
  }, [chart, renderId]);

  if (hasError) {
    return (
      <div className="my-5 rounded-xl border border-black/[0.08] bg-[#0B0E14] text-[#E4E4E7] p-4 overflow-x-auto">
        <p className="text-[11px] font-mono text-[#94A3B8] mb-2">Mermaid Diagram Source</p>
        <pre className="text-xs font-mono leading-relaxed whitespace-pre">{chart}</pre>
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="my-5 rounded-xl border border-black/[0.08] bg-white p-6 text-xs font-mono text-[#6E6E73]">
        Rendering diagram…
      </div>
    );
  }

  return (
    <figure className="my-6 rounded-2xl border border-black/[0.08] bg-white p-5 sm:p-6 overflow-x-auto">
      <div
        className="flex justify-center min-w-[320px] [&_svg]:max-w-full [&_svg]:h-auto"
        // Mermaid renders with securityLevel: 'strict'
        dangerouslySetInnerHTML={{__html: svg}}
      />
    </figure>
  );
}
