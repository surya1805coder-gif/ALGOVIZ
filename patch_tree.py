import sys

with open('src/components/TreeViz.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

start_idx = content.find('const getNodeColor =')
end_idx = content.find('const levelColors', start_idx)

new_helpers = '''  const getNodeFill = (value: number) => {
    if (current === value) return 'var(--accent-warm)';
    if (visited.includes(value)) return 'var(--accent-cool-dim)';
    return 'var(--bg-primary)';
  };
  const getNodeStroke = (value: number) => {
    if (current === value) return 'var(--accent-warm)';
    if (visited.includes(value)) return 'var(--accent-cool)';
    return 'var(--border-accent)';
  };
  const getTextColor = (value: number) => {
    if (current === value) return '#000';
    if (visited.includes(value)) return 'var(--accent-cool)';
    return 'var(--text-primary)';
  };

  const renderTree = (node: PositionedNode | null): React.ReactElement[] => {
    if (!node) return [];
    const elements: React.ReactElement[] = [];

    if (node.left) {
      elements.push(
        <line
          key={`edge-${node.value}-${node.left.value}`}
          x1={node.x} y1={node.y}
          x2={node.left.x} y2={node.left.y}
          stroke={visited.includes(node.value) && visited.includes(node.left.value) ? 'var(--accent-cool)' : 'var(--border-accent)'}
          strokeWidth="2"
          style={{ transition: 'stroke 0.3s' }}
        />
      );
      elements.push(...renderTree(node.left));
    }
    if (node.right) {
      elements.push(
        <line
          key={`edge-${node.value}-${node.right.value}`}
          x1={node.x} y1={node.y}
          x2={node.right.x} y2={node.right.y}
          stroke={visited.includes(node.value) && visited.includes(node.right.value) ? 'var(--accent-cool)' : 'var(--border-accent)'}
          strokeWidth="2"
          style={{ transition: 'stroke 0.3s' }}
        />
      );
      elements.push(...renderTree(node.right));
    }

    elements.push(
      <g key={`node-${node.value}`}>
        <motion.rect
          x={node.x - 20}
          y={node.y - 20}
          width="40"
          height="40"
          fill={getNodeFill(node.value)}
          stroke={getNodeStroke(node.value)}
          strokeWidth="2"
          animate={{ scale: current === node.value ? 1.1 : 1 }}
          transition={{ duration: 0.2 }}
        />
        <text
          x={node.x}
          y={node.y + 4}
          textAnchor="middle"
          fill={getTextColor(node.value)}
          fontSize="12"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {node.value}
        </text>
      </g>
    );

    return elements;
  };

'''

content = content[:start_idx] + new_helpers + content[end_idx:]

start_return = content.rfind('return (')

new_return = '''return (
    <>
      <aside className="sidebar stagger-2">
        <div className="sidebar-section">
          <div className="section-title mono"><span>//</span> Algorithms</div>
          <ul className="algo-list mono">
            {treeAlgorithms.map((algo) => (
              <li 
                key={algo.id}
                className={`algo-item ${selectedAlgo.id === algo.id ? 'active' : ''}`}
                onClick={() => !isRunning && (setSelectedAlgo(algo), handleNewTree())}
              >
                {algo.name} <span className="algo-tag">{algo.timeComplexity.average}</span>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="sidebar-section" style={{ flex: 0.7 }}>
          <div className="section-title mono"><span>//</span> Operations</div>
          <div className="px-6 py-4 flex flex-col gap-3">
             <div className="flex gap-2">
                <input type="number" value={insertValue} onChange={e => setInsertValue(e.target.value)} placeholder="Val" className="bg-bg-primary border border-border-accent px-2 py-1 outline-none w-1/2 text-xs mono text-text-primary" />
                <button onClick={handleInsert} disabled={isRunning} className="bg-border-accent hover:bg-text-muted text-text-primary transition-colors px-2 py-1 text-xs mono w-1/2">+ Node</button>
             </div>
             {selectedAlgo.id === 'bst-search' && (
             <div className="flex gap-2 mt-2">
                <input type="number" value={searchValue} onChange={e => setSearchValue(e.target.value)} placeholder="Target" className="bg-bg-primary border border-border-accent px-2 py-1 outline-none w-1/2 text-xs mono text-accent-warm" />
                <div className="w-1/2 text-xs mono flex items-center text-text-muted">Search</div>
             </div>
             )}
             <button onClick={handleNewTree} disabled={isRunning} className="border border-border-accent hover:bg-text-muted text-text-primary transition-colors px-2 py-1 text-xs mono mt-4 w-full">Generate New Tree</button>
          </div>
        </div>
      </aside>

      <main className="canvas-area stagger-3">
        <div className="canvas-bg"></div>
        <div className="canvas-header">
          <div>
            <div className="canvas-title space">{selectedAlgo.name}</div>
            <div className="canvas-subtitle mono"><span>//</span> Tree Visualization</div>
          </div>
          <div className="metadata-blocks mono">
            <div className="meta-block">
              <div className="meta-label">Visited</div>
              <div className="meta-value">{visited.length}</div>
            </div>
            <div className="meta-block">
              <div className="meta-label text-amber">Active</div>
              <div className="meta-value text-amber">{current !== null ? current : '-'}</div>
            </div>
          </div>
        </div>
        
        {result && (
          <div className="mx-6 mt-4 p-4 border text-center font-mono text-sm border-accent-warm text-accent-warm bg-accent-warm-dim whitespace-pre-wrap relative z-20">
            {result}
          </div>
        )}

        <div className="visualization-container" ref={containerRef} style={{ padding: 0, alignItems: 'center' }}>
          <svg className="w-full h-full relative z-10" viewBox={`0 0 ${svgWidth} 480`} preserveAspectRatio="xMidYMid meet" style={{ maxHeight: '60vh' }}>
            {positionedTree ? renderTree(positionedTree) : (
              <text x={svgWidth / 2} y={240} textAnchor="middle" fill="var(--text-muted)" fontSize="14" fontFamily="monospace">Empty tree — insert values to begin</text>
            )}
          </svg>
        </div>
      </main>

      <nav className="controls stagger-4">
        <div className="control-btns">
          <button className="ctrl-btn" onClick={handleNewTree}>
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

with open('src/components/TreeViz.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
