import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { searchingAlgorithms } from '../data/algorithms';
import { AlgorithmInfo, SearchStep } from '../types';
import { RotateCcw, Shuffle, Info, ChevronDown, Search, Target, SkipBack, SkipForward, List, Gauge, Code, Layers, GitBranch, Edit3 } from 'lucide-react';

function generateArray(size: number): number[] {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 99) + 1);
}

function getSortedArray(size: number): number[] {
  return generateArray(size).sort((a, b) => a - b);
}

export default function SearchingViz() {
  const [array, setArray] = useState<number[]>(() => getSortedArray(20));
  const [target, setTarget] = useState<number>(0);
  const [current, setCurrent] = useState(-1);
  const [found, setFound] = useState(-1);
  const [checked, setChecked] = useState<number[]>([]);
  const [range, setRange] = useState<[number, number]>([-1, -1]);
  const [selectedAlgo, setSelectedAlgo] = useState<AlgorithmInfo>(searchingAlgorithms[0]);
  const [speed, setSpeed] = useState(300);
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<string>('');
  const [comparisons, setComparisons] = useState(0);
  const [showAlgoDropdown, setShowAlgoDropdown] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [targetInput, setTargetInput] = useState('');
  const [needsSorted, setNeedsSorted] = useState(false);
  
  // Step-by-step state
  const [steps, setSteps] = useState<SearchStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [isStepMode, setIsStepMode] = useState(false);

  const stopRef = useRef(false);
  const speedRef = useRef(speed);

  useEffect(() => { speedRef.current = speed; }, [speed]);

  const sleep = useCallback(() => {
    return new Promise<void>((resolve) => {
      const check = () => {
        if (stopRef.current) { resolve(); return; }
        setTimeout(resolve, speedRef.current);
      };
      check();
    });
  }, []);

  const resetState = useCallback(() => {
    setCurrent(-1);
    setFound(-1);
    setChecked([]);
    setRange([-1, -1]);
    setResult('');
    setComparisons(0);
    stopRef.current = false;
    setSteps([]);
    setCurrentStepIndex(-1);
    setIsStepMode(false);
  }, []);

  const handleNewArray = useCallback(() => {
    stopRef.current = true;
    setIsRunning(false);
    resetState();
    const sortedAlgos = ['binary', 'jump', 'interpolation', 'exponential', 'ternary'];
    const needSorted = sortedAlgos.includes(selectedAlgo.id);
    setNeedsSorted(needSorted);
    const newArr = needSorted ? getSortedArray(20) : generateArray(20);
    setArray(newArr);
    setTarget(newArr[Math.floor(Math.random() * newArr.length)]);
    setTargetInput(String(newArr[Math.floor(Math.random() * newArr.length)]));
  }, [selectedAlgo.id, resetState]);

  useEffect(() => {
    const sortedAlgos = ['binary', 'jump', 'interpolation', 'exponential', 'ternary'];
    const needSorted = sortedAlgos.includes(selectedAlgo.id);
    setNeedsSorted(needSorted);
    if (needSorted) {
      const sorted = [...array].sort((a, b) => a - b);
      setArray(sorted);
    }
    resetState();
  }, [selectedAlgo]);

  useEffect(() => {
    if (array.length > 0 && !isRunning) {
      const t = array[Math.floor(Math.random() * array.length)];
      setTarget(t);
      setTargetInput(String(t));
    }
  }, [array]);

  const handleCustomArray = useCallback(() => {
    const nums = customInput.split(/[\s,]+/).map(Number).filter(n => !isNaN(n) && n > 0 && n <= 100);
    if (nums.length > 0) {
      stopRef.current = true;
      setIsRunning(false);
      resetState();
      setArray(needsSorted ? nums.sort((a, b) => a - b) : nums);
      setShowCustomInput(false);
      setCustomInput('');
    }
  }, [customInput, needsSorted, resetState]);

  const handleTargetChange = useCallback((val: string) => {
    setTargetInput(val);
    const num = parseInt(val);
    if (!isNaN(num)) {
      setTarget(num);
      resetState();
    }
  }, [resetState]);

  // Add step to history
  const addStep = useCallback((type: 'compare' | 'found' | 'not-found' | 'range-update', indices: number[], description: string, arrayState: number[]) => {
    setSteps(prev => [...prev, {
      type,
      indices,
      description,
      arrayState: [...arrayState],
      timestamp: Date.now()
    }]);
  }, []);

  // Step navigation
  const goToStep = useCallback((stepIndex: number) => {
    if (stepIndex < -1 || stepIndex >= steps.length) return;
    
    setCurrentStepIndex(stepIndex);
    
    if (stepIndex === -1) {
      setCurrent(-1);
      setFound(-1);
      setChecked([]);
      setRange([-1, -1]);
      setResult('');
      setComparisons(0);
      return;
    }
    
    const step = steps[stepIndex];
    
    if (step.type === 'compare') {
      setCurrent(step.indices[0]);
      setChecked(prev => [...new Set([...prev, step.indices[0]])]);
      setComparisons(stepIndex + 1);
    } else if (step.type === 'found') {
      setFound(step.indices[0]);
      setResult(`Found at index ${step.indices[0]}`);
    } else if (step.type === 'not-found') {
      setResult('Not found');
    } else if (step.type === 'range-update') {
      setRange([step.indices[0], step.indices[1]]);
    }
  }, [steps]);

  const nextStep = useCallback(() => {
    goToStep(currentStepIndex + 1);
  }, [currentStepIndex, goToStep]);

  const prevStep = useCallback(() => {
    goToStep(currentStepIndex - 1);
  }, [currentStepIndex, goToStep]);

  // Search Algorithms
  const runLinearSearch = useCallback(async () => {
    for (let i = 0; i < array.length; i++) {
      if (stopRef.current) return;
      setCurrent(i);
      setComparisons(prev => prev + 1);
      addStep('compare', [i], `Checking index ${i}: ${array[i]}`, array);
      await sleep();
      setChecked(prev => [...prev, i]);
      
      if (array[i] === target) {
        setFound(i);
        addStep('found', [i], `Found ${target} at index ${i}!`, array);
        setResult(`Found at index ${i} after ${i + 1} comparisons`);
        return;
      }
    }
    addStep('not-found', [], `${target} not found in array`, array);
    setResult('Not found');
  }, [array, target, sleep, addStep]);

  const runBinarySearch = useCallback(async () => {
    let left = 0, right = array.length - 1;
    let comp = 0;
    
    while (left <= right && !stopRef.current) {
      const mid = Math.floor((left + right) / 2);
      setRange([left, right]);
      addStep('range-update', [left, right], `Search range: [${left}, ${right}]`, array);
      setCurrent(mid);
      setComparisons(++comp);
      addStep('compare', [mid], `Checking mid index ${mid}: ${array[mid]}`, array);
      await sleep();
      setChecked(prev => [...prev, mid]);
      
      if (array[mid] === target) {
        setFound(mid);
        addStep('found', [mid], `Found ${target} at index ${mid}!`, array);
        setResult(`Found at index ${mid} after ${comp} comparisons`);
        return;
      }
      
      if (array[mid] < target) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }
    addStep('not-found', [], `${target} not found in array`, array);
    setResult('Not found');
  }, [array, target, sleep, addStep]);

  const runJumpSearch = useCallback(async () => {
    const n = array.length;
    const jump = Math.floor(Math.sqrt(n));
    let prev = 0, curr = 0;
    let comp = 0;

    while (curr < n && array[curr] < target && !stopRef.current) {
      setCurrent(curr);
      setComparisons(++comp);
      addStep('compare', [curr], `Jump check index ${curr}: ${array[curr]}`, array);
      await sleep();
      setChecked(prev => [...prev, curr]);
      prev = curr;
      curr += jump;
    }

    addStep('range-update', [prev, Math.min(curr, n - 1)], `Linear search from ${prev} to ${Math.min(curr, n - 1)}`, array);
    
    for (let i = prev; i < Math.min(curr, n); i++) {
      if (stopRef.current) return;
      setCurrent(i);
      setComparisons(++comp);
      addStep('compare', [i], `Checking index ${i}: ${array[i]}`, array);
      await sleep();
      setChecked(prev => [...prev, i]);
      
      if (array[i] === target) {
        setFound(i);
        addStep('found', [i], `Found ${target} at index ${i}!`, array);
        setResult(`Found at index ${i} after ${comp} comparisons`);
        return;
      }
    }
    addStep('not-found', [], `${target} not found in array`, array);
    setResult('Not found');
  }, [array, target, sleep, addStep]);

  const runInterpolationSearch = useCallback(async () => {
    let lo = 0, hi = array.length - 1;
    let comp = 0;

    while (lo <= hi && target >= array[lo] && target <= array[hi] && !stopRef.current) {
      // Prevent division by zero when all values in current range are equal.
      if (array[hi] === array[lo]) {
        setCurrent(lo);
        setComparisons(++comp);
        addStep('compare', [lo], `Checking index ${lo}: ${array[lo]}`, array);
        await sleep();
        setChecked(prev => [...prev, lo]);

        if (array[lo] === target) {
          setFound(lo);
          addStep('found', [lo], `Found ${target} at index ${lo}!`, array);
          setResult(`Found at index ${lo} after ${comp} comparisons`);
        } else {
          addStep('not-found', [], `${target} not found in array`, array);
          setResult('Not found');
        }
        return;
      }

      const pos = lo + Math.floor(((target - array[lo]) * (hi - lo)) / (array[hi] - array[lo]));
      setRange([lo, hi]);
      addStep('range-update', [lo, hi], `Estimated position: ${pos}`, array);
      setCurrent(pos);
      setComparisons(++comp);
      addStep('compare', [pos], `Checking estimated index ${pos}: ${array[pos]}`, array);
      await sleep();
      setChecked(prev => [...prev, pos]);

      if (array[pos] === target) {
        setFound(pos);
        addStep('found', [pos], `Found ${target} at index ${pos}!`, array);
        setResult(`Found at index ${pos} after ${comp} comparisons`);
        return;
      }
      if (array[pos] < target) lo = pos + 1;
      else hi = pos - 1;
    }
    addStep('not-found', [], `${target} not found in array`, array);
    setResult('Not found');
  }, [array, target, sleep, addStep]);

  const runExponentialSearch = useCallback(async () => {
    let comp = 0;
    
    if (array[0] === target) {
      setFound(0);
      setResult(`Found at index 0 after 1 comparison`);
      return;
    }

    let bound = 1;
    while (bound < array.length && array[bound] < target && !stopRef.current) {
      setCurrent(bound);
      setComparisons(++comp);
      addStep('compare', [bound], `Bound check index ${bound}: ${array[bound]}`, array);
      await sleep();
      setChecked(prev => [...prev, bound]);
      bound *= 2;
    }

    const left = Math.floor(bound / 2);
    const right = Math.min(bound, array.length - 1);
    setRange([left, right]);
    addStep('range-update', [left, right], `Binary search from ${left} to ${right}`, array);
    
    let l = left, r = right;
    while (l <= r && !stopRef.current) {
      const mid = Math.floor((l + r) / 2);
      setCurrent(mid);
      setComparisons(++comp);
      addStep('compare', [mid], `Binary check index ${mid}: ${array[mid]}`, array);
      await sleep();
      setChecked(prev => [...prev, mid]);

      if (array[mid] === target) {
        setFound(mid);
        addStep('found', [mid], `Found ${target} at index ${mid}!`, array);
        setResult(`Found at index ${mid} after ${comp} comparisons`);
        return;
      }
      if (array[mid] < target) l = mid + 1;
      else r = mid - 1;
    }
    addStep('not-found', [], `${target} not found in array`, array);
    setResult('Not found');
  }, [array, target, sleep, addStep]);

  const runTernarySearch = useCallback(async () => {
    let l = 0, r = array.length - 1;
    let comp = 0;

    while (l <= r && !stopRef.current) {
      const mid1 = l + Math.floor((r - l) / 3);
      const mid2 = r - Math.floor((r - l) / 3);
      setRange([l, r]);
      addStep('range-update', [l, r], `Range [${l}, ${r}], mids at ${mid1} and ${mid2}`, array);
      
      setCurrent(mid1);
      setComparisons(++comp);
      addStep('compare', [mid1], `First mid index ${mid1}: ${array[mid1]}`, array);
      await sleep();
      setChecked(prev => [...prev, mid1]);

      if (array[mid1] === target) {
        setFound(mid1);
        addStep('found', [mid1], `Found ${target} at index ${mid1}!`, array);
        setResult(`Found at index ${mid1} after ${comp} comparisons`);
        return;
      }

      setCurrent(mid2);
      setComparisons(++comp);
      addStep('compare', [mid2], `Second mid index ${mid2}: ${array[mid2]}`, array);
      await sleep();
      setChecked(prev => [...prev, mid2]);

      if (array[mid2] === target) {
        setFound(mid2);
        addStep('found', [mid2], `Found ${target} at index ${mid2}!`, array);
        setResult(`Found at index ${mid2} after ${comp} comparisons`);
        return;
      }

      if (target < array[mid1]) r = mid1 - 1;
      else if (target > array[mid2]) l = mid2 + 1;
      else { l = mid1 + 1; r = mid2 - 1; }
    }
    addStep('not-found', [], `${target} not found in array`, array);
    setResult('Not found');
  }, [array, target, sleep, addStep]);

  const startSearch = useCallback(async () => {
    setIsRunning(true);
    resetState();
    
    switch(selectedAlgo.id) {
      case 'linear': await runLinearSearch(); break;
      case 'binary': await runBinarySearch(); break;
      case 'jump': await runJumpSearch(); break;
      case 'interpolation': await runInterpolationSearch(); break;
      case 'exponential': await runExponentialSearch(); break;
      case 'ternary': await runTernarySearch(); break;
    }
    
    setIsRunning(false);
  }, [selectedAlgo, runLinearSearch, runBinarySearch, runJumpSearch, runInterpolationSearch, runExponentialSearch, runTernarySearch, resetState]);

    const getCellClass = (idx: number) => {
    if (found === idx) return 'found';
    if (current === idx) return 'current';
    if (checked.includes(idx)) return 'checked';
    if (range[0] !== null && range[1] !== null && idx >= range[0] && idx <= range[1]) return 'in-range';
    return 'default';
  };

  const handleNextStep = async () => {
    if (!isStepMode || steps.length === 0) {
      // Auto-generate if not available
      if (selectedAlgo.id === 'linear') {
         runLinearSearch();
      } else {
         runBinarySearch();
      }
    } else {
      nextStep();
    }
  };
return (
    <>
      <aside className="sidebar stagger-2">
        <div className="sidebar-section">
          <div className="section-title mono"><span>//</span> Algorithms</div>
          <ul className="algo-list mono">
            {searchingAlgorithms.map((algo) => (
              <li 
                key={algo.id}
                className={`algo-item ${selectedAlgo.id === algo.id ? 'active' : ''}`}
                onClick={() => !isRunning && setSelectedAlgo(algo)}
              >
                {algo.name.replace(' Search', '')} <span className="algo-tag">{algo.timeComplexity.average}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="canvas-area stagger-3">
        <div className="canvas-bg"></div>
        <div className="canvas-header">
          <div>
            <div className="canvas-title space">{selectedAlgo.name.replace(' Search', '')} <span className="text-amber">Search</span></div>
            <div className="canvas-subtitle mono"><span>//</span> {selectedAlgo.name} Visualization.</div>
          </div>
          <div className="metadata-blocks mono">
            <div className="meta-block">
              <div className="meta-label">Comparisons</div>
              <div className="meta-value">{comparisons}</div>
            </div>
            <div className="meta-block">
              <div className="meta-label text-amber">Checked</div>
              <div className="meta-value text-amber">{checked.length}</div>
            </div>
          </div>
        </div>
        
        {result && (
          <div className="mx-6 mt-4 p-4 border text-center font-mono font-bold uppercase text-sm border-accent-warm text-accent-warm bg-accent-warm-dim">
            {result}
          </div>
        )}

        <div className="visualization-container" style={{ flexWrap: 'wrap', gap: '8px', padding: '48px 24px', alignItems: 'center' }}>
          {array.map((value, idx) => (
            <div
              key={idx}
              className={`search-cell ${getCellClass(idx)}`}
            >
              {value}
            </div>
          ))}
        </div>
      </main>

      <nav className="controls stagger-4">
        <div className="control-btns">
          <button className="ctrl-btn" onClick={() => { resetState(); setArray(generateArray(array.length, selectedAlgo.id === 'binary')); }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
          <button className="ctrl-btn" onClick={prevStep} disabled={currentStepIndex <= -1}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <button className="ctrl-btn primary" onClick={startSearch}>
            {isRunning ? (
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
            <input type="range" min="5" max="100" value={array.length} onChange={(e) => setArray(generateArray(parseInt(e.target.value), selectedAlgo.id === 'binary'))} />
            <span>{array.length}</span>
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
          <div className="info-title mono"><span>&lt;&gt;</span> Search Target</div>
          <div className="flex gap-2">
            <input 
              type="number" 
              value={target}
              onChange={(e) => setTarget(parseInt(e.target.value) || 0)}
              className="bg-bg-primary border border-border-accent text-text-primary px-3 py-2 font-mono w-full outline-none"
            />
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
