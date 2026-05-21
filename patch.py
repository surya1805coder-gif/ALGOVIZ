import sys

with open('src/components/SortingViz.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace getBarColor and getStepColor with getBarClass
start_idx = content.find('const getBarColor =')
end_idx = content.find('return (', start_idx)

new_helpers = '''  const getBarClass = (idx: number) => {
    if (sorted.includes(idx)) return 'sorted';
    if (swapping.includes(idx)) return 'swap';
    if (comparing.includes(idx)) return 'compare';
    return '';
  };

  const handleNextStep = async () => {
    if (!isStepMode || steps.length === 0) {
      await generateSteps();
      goToStep(0);
    } else {
      nextStep();
    }
  };
  
'''

content = content[:start_idx] + new_helpers + content[end_idx:]

# Replace return (...)
start_return = content.find('return (\\n    <div className="h-full flex gap-4">')
if start_return == -1:
    start_return = content.find('return (')

new_return = '''return (
    <>
      <aside className="sidebar stagger-2">
        <div className="sidebar-section">
          <div className="section-title mono"><span>//</span> Algorithms</div>
          <ul className="algo-list mono">
            {sortingAlgorithms.map((algo) => (
              <li 
                key={algo.id}
                className={`algo-item ${selectedAlgo.id === algo.id ? 'active' : ''}`}
                onClick={() => !isRunning && setSelectedAlgo(algo)}
              >
                {algo.name.replace(' Sort', '')} <span className="algo-tag">{algo.timeComplexity.average}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="sidebar-section" style={{ flex: 0.7 }}>
          <div className="section-title mono"><span>//</span> Data Structure</div>
          <ul className="algo-list mono">
            <li className="algo-item active">Array <span className="algo-tag">Static</span></li>
            <li className="algo-item">Linked List <span className="algo-tag">Dynamic</span></li>
            <li className="algo-item">Stack <span className="algo-tag">LIFO</span></li>
            <li className="algo-item">Queue <span className="algo-tag">FIFO</span></li>
          </ul>
        </div>
      </aside>

      <main className="canvas-area stagger-3">
        <div className="canvas-bg"></div>
        <div className="canvas-header">
          <div>
            <div className="canvas-title space">{selectedAlgo.name.replace(' Sort', '')} <span className="text-amber">Sort</span></div>
            <div className="canvas-subtitle mono"><span>//</span> {selectedAlgo.name} Visualization.</div>
          </div>
          <div className="metadata-blocks mono">
            <div className="meta-block">
              <div className="meta-label">Comparisons</div>
              <div className="meta-value">{comparisons}</div>
            </div>
            <div className="meta-block">
              <div className="meta-label text-amber">Swaps</div>
              <div className="meta-value text-amber">{swaps}</div>
            </div>
          </div>
        </div>
        <div className="visualization-container" id="viz-container">
          {array.map((value, idx) => (
            <div
              key={idx}
              className={`viz-bar ${getBarClass(idx)}`}
              style={{ height: `${value}%` }}
              data-value={value}
            />
          ))}
        </div>
      </main>

      <nav className="controls stagger-4">
        <div className="control-btns">
          <button className="ctrl-btn" onClick={() => { resetState(); setArray(generateArray(size)); }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
          <button className="ctrl-btn" onClick={prevStep} disabled={currentStepIndex <= -1}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <button className="ctrl-btn primary" onClick={isRunning ? togglePause : startSort}>
            {isRunning && !isPaused ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            )}
          </button>
          <button className="ctrl-btn" onClick={handleNextStep} disabled={isRunning}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>
        
        <div className="sliders mono">
          <div className="slider-row">
            <span>Array Size</span>
            <input type="range" min="5" max="100" value={size} onChange={(e) => handleSizeChange(parseInt(e.target.value))} />
            <span>{size}</span>
          </div>
          <div className="slider-row">
            <span>Speed</span>
            <input type="range" min="5" max="500" step="5" value={505 - speed} onChange={(e) => setSpeed(505 - parseInt(e.target.value))} />
            <span>{Math.round((505 - speed)/50)}x</span>
          </div>
        </div>
      </nav>

      <aside className="info-panel stagger-2">
        <div className="info-section">
          <div className="info-title mono"><span>&lt;&gt;</span> Complexity Analysis</div>
          <div className="complexity-grid mono">
            <div className="comp-cell">
              <div className="comp-label">Time (Best)</div>
              <div className="comp-value good">{selectedAlgo.timeComplexity.best}</div>
            </div>
            <div className="comp-cell">
              <div className="comp-label">Time (Avg)</div>
              <div className="comp-value bad">{selectedAlgo.timeComplexity.average}</div>
            </div>
            <div className="comp-cell">
              <div className="comp-label">Time (Worst)</div>
              <div className="comp-value bad">{selectedAlgo.timeComplexity.worst}</div>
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

        <div className="info-section">
          <div className="info-title mono"><span>&lt;&gt;</span> Color Legend</div>
          <div className="legend mono">
            <div className="legend-item"><div className="legend-color lc-default"></div> Unsorted</div>
            <div className="legend-item"><div className="legend-color lc-compare"></div> Comparing</div>
            <div className="legend-item"><div className="legend-color lc-swap"></div> Swapping</div>
            <div className="legend-item"><div className="legend-color lc-sorted"></div> Sorted</div>
          </div>
        </div>
      </aside>
    </>
  );
}
'''

content = content[:start_return] + new_return

with open('src/components/SortingViz.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
