import sys

with open('src/components/GraphViz.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

start_idx = content.find('const getNodeColor =')
end_idx = content.find('const levelColors', start_idx)

new_helpers = '''  const getNodeFill = (id: string) => {
    if (current === id) return 'var(--accent-warm)';
    if (visited.includes(id)) return 'var(--accent-cool-dim)';
    return 'var(--bg-primary)';
  };
  const getNodeStroke = (id: string) => {
    if (current === id) return 'var(--accent-warm)';
    if (visited.includes(id)) return 'var(--accent-cool)';
    return 'var(--border-accent)';
  };
  const getEdgeStroke = (from: string, to: string) => {
    return isEdgeActive(from, to) ? 'var(--accent-warm)' : 'var(--border-accent)';
  };
  const getTextColor = (id: string) => {
    if (current === id) return '#000';
    if (visited.includes(id)) return 'var(--accent-cool)';
    return 'var(--text-primary)';
  };

  const isEdgeActive = (from: string, to: string): boolean => {
    if (!activeEdge) return false;
    return (activeEdge.from === from && activeEdge.to === to) ||
           (activeEdge.from === to && activeEdge.to === from);
  };
'''

content = content[:start_idx] + new_helpers + content[end_idx:]

start_return = content.find('  return (\\n    <div className="flex flex-col h-full">')
if start_return == -1:
    print("Could not find start_return!")
    sys.exit(1)

new_return = '''  return (
    <>
      <aside className="sidebar stagger-2">
        <div className="sidebar-section">
          <div className="section-title mono"><span>//</span> Algorithms</div>
          <ul className="algo-list mono">
            {graphAlgorithms.map((algo) => (
              <li 
                key={algo.id}
                className={`algo-item ${selectedAlgo.id === algo.id ? 'active' : ''}`}
                onClick={() => !isRunning && (setSelectedAlgo(algo), handleReset())}
              >
                {algo.name} <span className="algo-tag">{algo.timeComplexity.average}</span>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="sidebar-section">
          <div className="section-title mono"><span>//</span> Graph Setup</div>
          <div className="px-6 py-4 flex flex-col gap-3">
             <div className="flex items-center justify-between text-xs mono text-text-primary">
               <span>Start Node:</span>
               <select 
                 value={startNode} 
                 onChange={e => setStartNode(e.target.value)} 
                 disabled={isRunning}
                 className="bg-bg-primary border border-border-accent px-2 py-1 outline-none text-accent-warm"
               >
                 {nodes.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
               </select>
             </div>
             
             <div className="flex gap-2 text-text-primary">
                <input type="text" value={newNodeLabel} onChange={e => setNewNodeLabel(e.target.value)} placeholder="Node" className="bg-bg-primary border border-border-accent px-2 py-1 outline-none w-1/2 text-xs mono" />
                <button onClick={addNode} disabled={isRunning} className="bg-border-accent hover:bg-text-muted transition-colors px-2 py-1 text-xs mono w-1/2">+ Node</button>
             </div>
             
             <div className="flex gap-1 text-text-primary">
                <select value={edgeFrom} onChange={e => setEdgeFrom(e.target.value)} className="bg-bg-primary border border-border-accent px-1 py-1 outline-none w-1/3 text-xs mono">
                  <option value="">From</option>
                  {nodes.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
                </select>
                <select value={edgeTo} onChange={e => setEdgeTo(e.target.value)} className="bg-bg-primary border border-border-accent px-1 py-1 outline-none w-1/3 text-xs mono">
                  <option value="">To</option>
                  {nodes.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
                </select>
                <input type="number" value={edgeWeight} onChange={e => setEdgeWeight(e.target.value)} placeholder="W" className="bg-bg-primary border border-border-accent px-1 py-1 outline-none w-1/4 text-xs mono" />
             </div>
             <button onClick={addEdge} disabled={isRunning} className="bg-border-accent text-text-primary hover:bg-text-muted transition-colors px-2 py-1 text-xs mono w-full">+ Edge</button>
             <button onClick={handleDefaultGraph} disabled={isRunning} className="border border-border-accent text-text-primary hover:bg-text-muted transition-colors px-2 py-1 text-xs mono mt-2">Reset to Default</button>
          </div>
        </div>
      </aside>

      <main className="canvas-area stagger-3">
        <div className="canvas-bg"></div>
        <div className="canvas-header">
          <div>
            <div className="canvas-title space">{selectedAlgo.name}</div>
            <div className="canvas-subtitle mono"><span>//</span> Graph Visualization</div>
          </div>
          <div className="metadata-blocks mono">
            <div className="meta-block">
              <div className="meta-label">Visited</div>
              <div className="meta-value">{visited.length}</div>
            </div>
            <div className="meta-block">
              <div className="meta-label text-amber">Active</div>
              <div className="meta-value text-amber">{current ? current : '-'}</div>
            </div>
          </div>
        </div>
        
        {result && (
          <div className="mx-6 mt-4 p-4 border text-center font-mono text-sm border-accent-warm text-accent-warm bg-accent-warm-dim whitespace-pre-wrap relative z-20">
            {result}
          </div>
        )}

        <div className="visualization-container" style={{ padding: 0, alignItems: 'center' }}>
          <svg ref={svgRef} className="w-full h-full relative z-10" viewBox="0 0 420 460" style={{ maxHeight: '60vh' }}>
            {/* Edges */}
            {edges.map(edge => {
              const fromNode = nodes.find(n => n.id === edge.from);
              const toNode = nodes.find(n => n.id === edge.to);
              if (!fromNode || !toNode) return null;
              const isActive = isEdgeActive(edge.from, edge.to);
              return (
                <g key={`${edge.from}-${edge.to}`}>
                  <line
                    x1={fromNode.x} y1={fromNode.y}
                    x2={toNode.x} y2={toNode.y}
                    stroke={getEdgeStroke(edge.from, edge.to)}
                    strokeWidth={isActive ? 3 : 1.5}
                    style={{ transition: 'all 0.2s' }}
                  />
                  {/* Weight label */}
                  <rect
                    x={(fromNode.x + toNode.x) / 2 - 10}
                    y={(fromNode.y + toNode.y) / 2 - 10}
                    width="20" height="20"
                    fill="var(--bg-primary)"
                    stroke={getEdgeStroke(edge.from, edge.to)}
                  />
                  <text
                    x={(fromNode.x + toNode.x) / 2}
                    y={(fromNode.y + toNode.y) / 2 + 4}
                    textAnchor="middle"
                    fill={isActive ? 'var(--accent-warm)' : 'var(--text-secondary)'}
                    fontSize="11"
                    fontFamily="monospace"
                  >
                    {edge.weight}
                  </text>
                </g>
              );
            })}

            {/* Nodes */}
            {nodes.map(node => (
              <g key={node.id}>
                <motion.rect
                  x={node.x - 22}
                  y={node.y - 22}
                  width="44"
                  height="44"
                  fill={getNodeFill(node.id)}
                  stroke={getNodeStroke(node.id)}
                  strokeWidth="2"
                  animate={{ scale: current === node.id ? 1.1 : 1 }}
                  transition={{ duration: 0.2 }}
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fill={getTextColor(node.id)}
                  fontSize="14"
                  fontFamily="monospace"
                >
                  {node.label}
                </text>
                {/* Delete button */}
                {!isRunning && (
                  <g
                    onClick={() => removeNode(node.id)}
                    className="cursor-pointer"
                    style={{ opacity: 0.7 }}
                  >
                    <rect x={node.x + 14} y={node.y - 30} width="16" height="16" fill="var(--bg-primary)" stroke="var(--accent-hot)" />
                    <text x={node.x + 22} y={node.y - 18} textAnchor="middle" fill="var(--accent-hot)" fontSize="12">×</text>
                  </g>
                )}
              </g>
            ))}
          </svg>
        </div>
      </main>

      <nav className="controls stagger-4">
        <div className="control-btns">
          <button className="ctrl-btn" onClick={handleReset}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
          <button className="ctrl-btn primary" onClick={runAlgorithm}>
            {isRunning ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            )}
          </button>
        </div>
        
        <div className="sliders mono">
          <div className="slider-row">
            <span>Speed</span>
            <input type="range" min="5" max="600" step="5" value={605 - speed} onChange={(e) => setSpeed(605 - parseInt(e.target.value))} />
            <span>{speed}ms</span>
          </div>
        </div>
      </nav>

      <aside className="info-panel stagger-2">
        <div className="info-section">
          <div className="info-title mono"><span>&lt;&gt;</span> Distances Map</div>
          <div className="mono text-xs text-text-primary leading-relaxed p-2 max-h-32 overflow-y-auto">
             {Object.entries(distances).filter(([, v]) => v !== Infinity).map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-border-accent py-1">
                   <span>Node {k}</span>
                   <span className="text-accent-cool">{v}</span>
                </div>
             ))}
             {Object.keys(distances).length === 0 && <div className="text-text-muted">No paths calculated yet.</div>}
          </div>
        </div>

        <div className="info-section">
          <div className="info-title mono"><span>&lt;&gt;</span> Complexity</div>
          <div className="complexity-grid mono">
            <div className="comp-cell">
              <div className="comp-label">Time (Avg)</div>
              <div className="comp-value bad">{selectedAlgo.timeComplexity.average}</div>
            </div>
            <div className="comp-cell">
              <div className="comp-label">Space</div>
              <div className="comp-value good">{selectedAlgo.spaceComplexity}</div>
            </div>
          </div>
        </div>

        <div className="info-section">
          <div className="info-title mono"><span>&lt;&gt;</span> Details</div>
          <div className="mono text-xs text-text-secondary leading-relaxed p-2">
            {selectedAlgo.description}
          </div>
        </div>
      </aside>
    </>
  );
}
'''

content = content[:start_return] + new_return

with open('src/components/GraphViz.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
