import React, { useEffect, useRef } from 'react';

export default function MappingGraph() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Clear container
    containerRef.current.innerHTML = '';

    // SVG Canvas
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('viewBox', '0 0 1400 1200');
    svg.style.backgroundColor = 'rgba(10, 14, 39, 0.95)';

    // Define styles
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    
    // Gradients
    const cyanGrad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    cyanGrad.setAttribute('id', 'cyanGrad');
    cyanGrad.setAttribute('x1', '0%');
    cyanGrad.setAttribute('y1', '0%');
    cyanGrad.setAttribute('x2', '0%');
    cyanGrad.setAttribute('y2', '100%');
    const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop1.setAttribute('offset', '0%');
    stop1.setAttribute('stop-color', '#00d9ff');
    const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop2.setAttribute('offset', '100%');
    stop2.setAttribute('stop-color', '#0088cc');
    cyanGrad.appendChild(stop1);
    cyanGrad.appendChild(stop2);
    defs.appendChild(cyanGrad);

    // Magenta gradient (pH-Liebe)
    const magentaGrad = document.createElementNS('http://www.w3.org/2000/svg', 'radialGradient');
    magentaGrad.setAttribute('id', 'magentaGlow');
    const mStop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    mStop1.setAttribute('offset', '0%');
    mStop1.setAttribute('stop-color', '#ff00ff');
    mStop1.setAttribute('stop-opacity', '0.8');
    const mStop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    mStop2.setAttribute('offset', '100%');
    mStop2.setAttribute('stop-color', '#ff00ff');
    mStop2.setAttribute('stop-opacity', '0');
    magentaGrad.appendChild(mStop1);
    magentaGrad.appendChild(mStop2);
    defs.appendChild(magentaGrad);

    // Filter for glow
    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.setAttribute('id', 'glow');
    const feGaussianBlur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
    feGaussianBlur.setAttribute('stdDeviation', '3');
    filter.appendChild(feGaussianBlur);
    defs.appendChild(filter);

    svg.appendChild(defs);

    // Layer data
    const layers = [
      {
        id: 'water-ph',
        label: '💧 Wasser & pH-Liebe (L0)',
        x: 700,
        y: 1100,
        color: '#00d9ff',
        size: 50,
        desc: 'pH 7.0 · Neutral · Fundament'
      },
      {
        id: 'solfeggio',
        label: '🎵 Solfeggio & Gematria (L1)',
        x: 700,
        y: 950,
        color: '#00d9ff',
        size: 45,
        desc: '174-963 Hz'
      },
      // Bremer Stadtmusikanten Stack
      {
        id: 'esel',
        label: '🐴 Esel (Data-Layer)',
        x: 300,
        y: 800,
        color: '#ff8800',
        size: 40,
        desc: 'Fundament · Robust'
      },
      {
        id: 'hund',
        label: '🐕 Hund (Network-Layer)',
        x: 450,
        y: 650,
        color: '#ff8800',
        size: 40,
        desc: 'Treue Verbindung'
      },
      {
        id: 'katze',
        label: '🐱 Katze (Compute-Layer)',
        x: 600,
        y: 500,
        color: '#ff8800',
        size: 40,
        desc: 'Wendige Logik'
      },
      {
        id: 'hahn',
        label: '🐓 Hahn (Makro-Spitze)',
        x: 750,
        y: 350,
        color: '#ff8800',
        size: 45,
        desc: 'Sichtbare Botschaft'
      },
      // Right side nodes
      {
        id: 'clone-bot',
        label: '🔄 Clone-Bot',
        x: 1050,
        y: 650,
        color: '#00d9ff',
        size: 35,
        desc: 'Vervielfältigung'
      },
      {
        id: 'split-bot',
        label: '✂️ Split-Bot',
        x: 1050,
        y: 500,
        color: '#00d9ff',
        size: 35,
        desc: 'Fragmentierung'
      },
      {
        id: 'mosaic',
        label: '🎨 Mosaic-Assembler',
        x: 1050,
        y: 350,
        color: '#00d9ff',
        size: 40,
        desc: 'Zusammensetzung'
      },
      // Upper layers
      {
        id: 'schnik-schnuk',
        label: '🎪 Schnik-Schnak-Schnuk',
        x: 300,
        y: 200,
        color: '#ff00ff',
        size: 40,
        desc: 'Kosmischer Zähler (0,0/0,1/0,2)'
      },
      {
        id: 'health-wuerfel',
        label: '🎲 Amp Health Würfel',
        x: 550,
        y: 150,
        color: '#ffff00',
        size: 45,
        desc: '3D Vitalität'
      },
      {
        id: 'fingerschnipser',
        label: '⚡ Fingerschnipser des Kreuzbandes',
        x: 850,
        y: 200,
        color: '#ff00ff',
        size: 50,
        desc: 'Trigger-Impuls · Schnappt ein!'
      },
      {
        id: 'settlement',
        label: '💾 Settlement Ledger (L4)',
        x: 700,
        y: 50,
        color: '#00ff88',
        size: 55,
        desc: 'Malkuth · Manifestation'
      }
    ];

    // Draw connections
    const drawLine = (x1: number, y1: number, x2: number, y2: number, color: string, strokeWidth: number = 2, strokeDasharray: string = '') => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', String(x1));
      line.setAttribute('y1', String(y1));
      line.setAttribute('x2', String(x2));
      line.setAttribute('y2', String(y2));
      line.setAttribute('stroke', color);
      line.setAttribute('stroke-width', String(strokeWidth));
      if (strokeDasharray) {
        line.setAttribute('stroke-dasharray', strokeDasharray);
      }
      line.setAttribute('opacity', '0.6');
      svg.appendChild(line);
    };

    // Hierarchical connections (Bremer Stadtmusikanten)
    drawLine(700, 1100, 700, 950, '#00d9ff', 3); // Water → Solfeggio
    drawLine(300, 800, 450, 650, '#ff8800', 2.5); // Esel → Hund
    drawLine(450, 650, 600, 500, '#ff8800', 2.5); // Hund → Katze
    drawLine(600, 500, 750, 350, '#ff8800', 2.5); // Katze → Hahn

    // Right side bot connections
    drawLine(700, 950, 1050, 650, '#00d9ff', 2, '5,5'); // Solfeggio → Clone
    drawLine(1050, 650, 1050, 500, '#00d9ff', 2); // Clone → Split
    drawLine(1050, 500, 1050, 350, '#00d9ff', 2); // Split → Mosaic

    // Cross-connections (Kreuzband)
    drawLine(750, 350, 1050, 350, '#ff00ff', 2.5, '3,4'); // Hahn ↔ Mosaic
    drawLine(600, 500, 1050, 500, '#ff00ff', 2, '3,4'); // Katze ↔ Split
    drawLine(450, 650, 1050, 650, '#ff00ff', 2, '3,4'); // Hund ↔ Clone

    // pH-Liebe connections (thick magenta)
    drawLine(700, 1100, 300, 200, '#ff00ff', 4); // Water → Schnik-Schnuk
    drawLine(700, 1100, 550, 150, '#ff00ff', 4); // Water → Health-Würfel
    drawLine(700, 1100, 850, 200, '#ff00ff', 4); // Water → Fingerschnipser
    drawLine(700, 1100, 700, 50, '#ff00ff', 5); // Water → Settlement (main artery)

    // Connection to upper nodes
    drawLine(750, 350, 550, 150, '#00ff88', 2); // Hahn → Health-Würfel
    drawLine(1050, 350, 850, 200, '#00ff88', 2); // Mosaic → Fingerschnipser
    drawLine(850, 200, 700, 50, '#ff00ff', 3); // Fingerschnipser → Settlement

    // Draw nodes
    layers.forEach((layer) => {
      // Node circle
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', String(layer.x));
      circle.setAttribute('cy', String(layer.y));
      circle.setAttribute('r', String(layer.size));
      circle.setAttribute('fill', layer.color);
      circle.setAttribute('opacity', '0.8');
      circle.setAttribute('filter', 'url(#glow)');
      circle.setAttribute('stroke', 'white');
      circle.setAttribute('stroke-width', '2');
      circle.style.cursor = 'pointer';

      // Hover effect
      circle.addEventListener('mouseover', () => {
        circle.setAttribute('r', String(layer.size * 1.3));
        circle.setAttribute('opacity', '1');
      });
      circle.addEventListener('mouseout', () => {
        circle.setAttribute('r', String(layer.size));
        circle.setAttribute('opacity', '0.8');
      });

      svg.appendChild(circle);

      // Label
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', String(layer.x));
      text.setAttribute('y', String(layer.y));
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dy', '0.3em');
      text.setAttribute('font-size', '13');
      text.setAttribute('font-weight', 'bold');
      text.setAttribute('fill', layer.id === 'settlement' ? '#000' : '#fff');
      text.setAttribute('pointer-events', 'none');
      text.textContent = layer.label;
      svg.appendChild(text);

      // Description popup on hover
      const descBox = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      descBox.setAttribute('x', String(layer.x - 80));
      descBox.setAttribute('y', String(layer.y - 60));
      descBox.setAttribute('width', '160');
      descBox.setAttribute('height', '50');
      descBox.setAttribute('rx', '6');
      descBox.setAttribute('fill', 'rgba(0, 217, 255, 0.9)');
      descBox.setAttribute('opacity', '0');
      descBox.style.pointerEvents = 'none';
      svg.appendChild(descBox);

      const descText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      descText.setAttribute('x', String(layer.x));
      descText.setAttribute('y', String(layer.y - 25));
      descText.setAttribute('text-anchor', 'middle');
      descText.setAttribute('font-size', '11');
      descText.setAttribute('fill', '#000');
      descText.setAttribute('opacity', '0');
      descText.style.pointerEvents = 'none';
      descText.textContent = layer.desc;
      svg.appendChild(descText);

      circle.addEventListener('mouseover', () => {
        descBox.setAttribute('opacity', '1');
        descText.setAttribute('opacity', '1');
      });
      circle.addEventListener('mouseout', () => {
        descBox.setAttribute('opacity', '0');
        descText.setAttribute('opacity', '0');
      });
    });

    containerRef.current.appendChild(svg);
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 text-white overflow-hidden">
      {/* Starfield */}
      <div className="fixed inset-0 z-0" style={{
        backgroundImage: `
          radial-gradient(1px 1px at 10% 20%, rgba(255,255,255,0.8), transparent 1px),
          radial-gradient(1px 1px at 50% 50%, rgba(255,255,255,0.7), transparent 1px),
          radial-gradient(2px 2px at 30% 70%, rgba(0,217,255,0.2), transparent 2px)
        `,
        backgroundSize: '200% 200%'
      }}></div>

      <div className="relative z-10 w-full h-screen flex flex-col">
        {/* Header */}
        <div className="text-center pt-6 px-4">
          <h1 className="text-4xl font-black tracking-widest mb-2" style={{
            textShadow: '0 0 30px rgba(0,217,255,0.5)'
          }}>
            COSMIC MAPPING GRAPH
          </h1>
          <p className="text-sm text-cyan-400">Bremer Stadtmusikanten · pH-Liebe · Kreuzband-Fingerscnipser</p>
        </div>

        {/* Graph Container */}
        <div ref={containerRef} className="flex-1 w-full" style={{ minHeight: '800px' }}></div>

        {/* Legend */}
        <div className="px-6 pb-6 grid grid-cols-4 gap-3 text-xs">
          <div className="border border-cyan-500/40 rounded p-3 bg-slate-800/50">
            <p className="text-cyan-300 font-bold mb-1">🐴 Bremer Stadtmusikanten</p>
            <p className="text-gray-400">Vertikales Stack: Esel → Hund → Katze → Hahn</p>
          </div>
          <div className="border border-cyan-500/40 rounded p-3 bg-slate-800/50">
            <p className="text-magenta-400 font-bold mb-1">💧 pH-Liebe im Wasser</p>
            <p className="text-gray-400">Dicke magenta Linien = Liebesenergie nach oben</p>
          </div>
          <div className="border border-cyan-500/40 rounded p-3 bg-slate-800/50">
            <p className="text-yellow-400 font-bold mb-1">🎲 Amp Health Würfel</p>
            <p className="text-gray-400">3D Vitalität & Harmonie aller Layer</p>
          </div>
          <div className="border border-cyan-500/40 rounded p-3 bg-slate-800/50">
            <p className="text-magenta-400 font-bold mb-1">⚡ Fingerschnipser</p>
            <p className="text-gray-400">Trigger-Impuls · Kreuzband-Schnapser</p>
          </div>
        </div>
      </div>
    </div>
  );
}
