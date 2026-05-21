import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sortingAlgorithms } from '../data/algorithms';
import { AlgorithmInfo, SortingStep } from '../types';
import { Play, Pause, RotateCcw, Shuffle, Info, ChevronDown, SkipBack, SkipForward, List, Gauge, Code, Layers, GitBranch, Edit3 } from 'lucide-react';

const SPEED_OPTIONS = [
  { label: '🐢 Slow', value: 500 },
  { label: '🚶 Normal', value: 200 },
  { label: '⚡ Fast', value: 80 },
  { label: '🚀 Very Fast', value: 30 },
  { label: '⚡ Instant', value: 5 },
];

const SIZE_OPTIONS = [
  { label: '10', value: 10 },
  { label: '25', value: 25 },
  { label: '50', value: 50 },
  { label: '75', value: 75 },
  { label: '100', value: 100 },
];

function generateArray(size: number): number[] {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 95) + 5);
}

export default function SortingViz() {
  const [array, setArray] = useState<number[]>(() => generateArray(25));
  const [comparing, setComparing] = useState<number[]>([]);
  const [swapping, setSwapping] = useState<number[]>([]);
  const [sorted, setSorted] = useState<number[]>([]);
  const [selectedAlgo, setSelectedAlgo] = useState<AlgorithmInfo>(sortingAlgorithms[0]);
  const [speed, setSpeed] = useState(200);
  const [size, setSize] = useState(25);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [comparisons, setComparisons] = useState(0);
  const [swaps, setSwaps] = useState(0);
  const [showAlgoDropdown, setShowAlgoDropdown] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  
  // Step-by-step state
  const [steps, setSteps] = useState<SortingStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [isStepMode, setIsStepMode] = useState(false);

  const stopRef = useRef(false);
  const pauseRef = useRef(false);
  const speedRef = useRef(speed);

  useEffect(() => { speedRef.current = speed; }, [speed]);

  const sleep = useCallback(() => {
    return new Promise<void>((resolve) => {
      const check = () => {
        if (stopRef.current) { resolve(); return; }
        if (pauseRef.current) { setTimeout(check, 50); return; }
        setTimeout(resolve, speedRef.current);
      };
      check();
    });
  }, []);

  const resetState = useCallback(() => {
    setComparing([]);
    setSwapping([]);
    setSorted([]);
    setComparisons(0);
    setSwaps(0);
    stopRef.current = false;
    pauseRef.current = false;
    setIsPaused(false);
    setSteps([]);
    setCurrentStepIndex(-1);
    setIsStepMode(false);
  }, []);

  const handleNewArray = useCallback(() => {
    stopRef.current = true;
    setIsRunning(false);
    resetState();
    const newArr = generateArray(size);
    setArray(newArr);
  }, [size, resetState]);

  const handleCustomArray = useCallback(() => {
    const nums = customInput.split(/[\s,]+/).map(Number).filter(n => !isNaN(n) && n > 0 && n <= 100);
    if (nums.length > 0) {
      stopRef.current = true;
      setIsRunning(false);
      resetState();
      setArray(nums);
      setSize(nums.length);
      setShowCustomInput(false);
      setCustomInput('');
    }
  }, [customInput, resetState]);

  const handleSizeChange = useCallback((newSize: number) => {
    setSize(newSize);
    stopRef.current = true;
    setIsRunning(false);
    resetState();
    setArray(generateArray(newSize));
  }, [resetState]);

  const togglePause = useCallback(() => {
    pauseRef.current = !pauseRef.current;
    setIsPaused(!isPaused);
  }, [isPaused]);

  // Stop handler - kept for future use
  const handleStop = useCallback(() => {
    stopRef.current = true;
    setIsRunning(false);
    resetState();
  }, [resetState]);
  void(handleStop);

  // Add step to history
  const addStep = useCallback((type: 'compare' | 'swap' | 'sorted', indices: number[], description: string, arrayState: number[]) => {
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
      setArray(generateArray(size));
      setComparing([]);
      setSwapping([]);
      setSorted([]);
      return;
    }
    
    const step = steps[stepIndex];
    setArray(step.arrayState);
    
    if (step.type === 'compare') {
      setComparing(step.indices);
      setSwapping([]);
    } else if (step.type === 'swap') {
      setComparing([]);
      setSwapping(step.indices);
    } else if (step.type === 'sorted') {
      setComparing([]);
      setSwapping([]);
      setSorted(step.indices);
    }
  }, [steps, size]);

  const nextStep = useCallback(() => {
    goToStep(currentStepIndex + 1);
  }, [currentStepIndex, goToStep]);

  const prevStep = useCallback(() => {
    goToStep(currentStepIndex - 1);
  }, [currentStepIndex, goToStep]);

  // Generate all steps for step-by-step mode
  const generateSteps = useCallback(async () => {
    const arr = [...array];
    const generatedSteps: SortingStep[] = [];
    let comp = 0, sw = 0;

    const addGeneratedStep = (type: 'compare' | 'swap' | 'sorted', indices: number[], description: string) => {
      generatedSteps.push({
        type,
        indices,
        description,
        arrayState: [...arr],
        timestamp: Date.now()
      });
    };

    // Algorithm selection
    switch(selectedAlgo.id) {
      case 'bubble':
        for (let i = 0; i < arr.length; i++) {
          for (let j = 0; j < arr.length - i - 1; j++) {
            addGeneratedStep('compare', [j, j + 1], `Compare ${arr[j]} and ${arr[j + 1]}`);
            comp++;
            if (arr[j] > arr[j + 1]) {
              [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
              addGeneratedStep('swap', [j, j + 1], `Swap ${arr[j + 1]} and ${arr[j]}`);
              sw++;
            }
          }
          addGeneratedStep('sorted', [arr.length - 1 - i], `Element ${arr[arr.length - 1 - i]} is sorted`);
        }
        break;
      
      case 'selection':
        for (let i = 0; i < arr.length - 1; i++) {
          let minIdx = i;
          for (let j = i + 1; j < arr.length; j++) {
            addGeneratedStep('compare', [minIdx, j], `Compare ${arr[minIdx]} and ${arr[j]}`);
            comp++;
            if (arr[j] < arr[minIdx]) {
              minIdx = j;
            }
          }
          if (minIdx !== i) {
            [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
            addGeneratedStep('swap', [i, minIdx], `Swap ${arr[minIdx]} and ${arr[i]}`);
            sw++;
          }
          addGeneratedStep('sorted', [i], `Element ${arr[i]} is sorted`);
        }
        addGeneratedStep('sorted', [arr.length - 1], `Element ${arr[arr.length - 1]} is sorted`);
        break;
      
      case 'insertion':
        for (let i = 1; i < arr.length; i++) {
          let key = arr[i];
          let j = i - 1;
          addGeneratedStep('compare', [i], `Selecting ${key} to insert`);
          while (j >= 0 && arr[j] > key) {
            addGeneratedStep('compare', [j, j + 1], `Compare ${arr[j]} and ${key}`);
            comp++;
            arr[j + 1] = arr[j];
            addGeneratedStep('swap', [j, j + 1], `Shift ${arr[j]} right`);
            sw++;
            j--;
          }
          arr[j + 1] = key;
        }
        addGeneratedStep('sorted', Array.from({ length: arr.length }, (_, i) => i), 'Array is fully sorted');
        break;
    }

    setSteps(generatedSteps);
    setIsStepMode(true);
    setCurrentStepIndex(-1);
  }, [array, selectedAlgo]);

  // Sorting Algorithms with step recording
  const runBubbleSort = useCallback(async () => {
    const arr = [...array];
    let comp = 0, sw = 0;
    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        if (stopRef.current) return;
        setComparing([j, j + 1]);
        comp++;
        setComparisons(comp);
        addStep('compare', [j, j + 1], `Compare ${arr[j]} and ${arr[j + 1]}`, arr);
        await sleep();
        if (arr[j] > arr[j + 1]) {
          setSwapping([j, j + 1]);
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          sw++;
          setSwaps(sw);
          setArray([...arr]);
          addStep('swap', [j, j + 1], `Swap ${arr[j + 1]} and ${arr[j]}`, arr);
          await sleep();
          setSwapping([]);
        }
        setComparing([]);
      }
      setSorted(prev => [...prev, arr.length - 1 - i]);
      addStep('sorted', [arr.length - 1 - i], `Element ${arr[arr.length - 1 - i]} is sorted`, arr);
    }
  }, [array, sleep, addStep]);

  const runSelectionSort = useCallback(async () => {
    const arr = [...array];
    let comp = 0, sw = 0;
    for (let i = 0; i < arr.length - 1; i++) {
      let minIdx = i;
      setComparing([i]);
      for (let j = i + 1; j < arr.length; j++) {
        if (stopRef.current) return;
        setComparing([minIdx, j]);
        comp++;
        setComparisons(comp);
        addStep('compare', [minIdx, j], `Compare ${arr[minIdx]} and ${arr[j]}`, arr);
        await sleep();
        if (arr[j] < arr[minIdx]) {
          minIdx = j;
        }
      }
      if (minIdx !== i) {
        setSwapping([i, minIdx]);
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        sw++;
        setSwaps(sw);
        setArray([...arr]);
        addStep('swap', [i, minIdx], `Swap ${arr[minIdx]} and ${arr[i]}`, arr);
        await sleep();
        setSwapping([]);
      }
      setComparing([]);
      setSorted(prev => [...prev, i]);
      addStep('sorted', [i], `Element ${arr[i]} is sorted`, arr);
    }
    setSorted(prev => [...prev, arr.length - 1]);
  }, [array, sleep, addStep]);

  const runInsertionSort = useCallback(async () => {
    const arr = [...array];
    let comp = 0, sw = 0;
    for (let i = 1; i < arr.length; i++) {
      let key = arr[i];
      let j = i - 1;
      setComparing([i]);
      addStep('compare', [i], `Selecting ${key} to insert`, arr);
      await sleep();
      while (j >= 0 && arr[j] > key) {
        if (stopRef.current) return;
        setComparing([j, j + 1]);
        comp++;
        setComparisons(comp);
        setSwapping([j, j + 1]);
        arr[j + 1] = arr[j];
        sw++;
        setSwaps(sw);
        setArray([...arr]);
        addStep('swap', [j, j + 1], `Shift ${arr[j]} right`, arr);
        await sleep();
        setSwapping([]);
        j--;
      }
      arr[j + 1] = key;
      setArray([...arr]);
      setComparing([]);
    }
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
    addStep('sorted', Array.from({ length: arr.length }, (_, i) => i), 'Array is fully sorted', arr);
  }, [array, sleep, addStep]);

  const runMergeSort = useCallback(async () => {
    const arr = [...array];
    let comp = 0, sw = 0;

    const merge = async (l: number, m: number, r: number) => {
      const left = arr.slice(l, m + 1);
      const right = arr.slice(m + 1, r + 1);
      let i = 0, j = 0, k = l;
      
      while (i < left.length && j < right.length) {
        if (stopRef.current) return;
        setComparing([l + i, m + 1 + j]);
        comp++;
        setComparisons(comp);
        addStep('compare', [l + i, m + 1 + j], `Compare ${left[i]} and ${right[j]}`, arr);
        await sleep();
        
        if (left[i] <= right[j]) {
          arr[k] = left[i];
          i++;
        } else {
          arr[k] = right[j];
          j++;
        }
        sw++;
        setSwaps(sw);
        setArray([...arr]);
        addStep('swap', [k], `Place ${arr[k]} at position ${k}`, arr);
        k++;
      }
      
      while (i < left.length) {
        arr[k] = left[i];
        setArray([...arr]);
        i++; k++;
      }
      while (j < right.length) {
        arr[k] = right[j];
        setArray([...arr]);
        j++; k++;
      }
    };

    const sort = async (l: number, r: number) => {
      if (l >= r || stopRef.current) return;
      const m = Math.floor((l + r) / 2);
      await sort(l, m);
      await sort(m + 1, r);
      await merge(l, m, r);
    };

    await sort(0, arr.length - 1);
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
  }, [array, sleep, addStep]);

  const runQuickSort = useCallback(async () => {
    const arr = [...array];
    let comp = 0, sw = 0;

    const partition = async (low: number, high: number): Promise<number> => {
      const pivot = arr[high];
      let i = low - 1;
      
      for (let j = low; j < high; j++) {
        if (stopRef.current) return -1;
        setComparing([j, high]);
        comp++;
        setComparisons(comp);
        addStep('compare', [j, high], `Compare ${arr[j]} with pivot ${pivot}`, arr);
        await sleep();
        
        if (arr[j] < pivot) {
          i++;
          if (i !== j) {
            setSwapping([i, j]);
            [arr[i], arr[j]] = [arr[j], arr[i]];
            sw++;
            setSwaps(sw);
            setArray([...arr]);
            addStep('swap', [i, j], `Swap ${arr[j]} and ${arr[i]}`, arr);
            await sleep();
            setSwapping([]);
          }
        }
      }
      
      setSwapping([i + 1, high]);
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      sw++;
      setSwaps(sw);
      setArray([...arr]);
      addStep('swap', [i + 1, high], `Place pivot ${pivot} in correct position`, arr);
      await sleep();
      setSwapping([]);
      
      return i + 1;
    };

    const sort = async (low: number, high: number) => {
      if (low < high && !stopRef.current) {
        const pi = await partition(low, high);
        if (pi !== -1) {
          setSorted(prev => [...prev, pi]);
          await sort(low, pi - 1);
          await sort(pi + 1, high);
        }
      }
    };

    await sort(0, arr.length - 1);
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
  }, [array, sleep, addStep]);

  const runHeapSort = useCallback(async () => {
    const arr = [...array];
    let comp = 0, sw = 0;
    const n = arr.length;

    const heapify = async (n: number, i: number) => {
      let largest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      
      if (left < n) {
        setComparing([largest, left]);
        comp++;
        setComparisons(comp);
        addStep('compare', [largest, left], `Compare root ${arr[largest]} with left child ${arr[left]}`, arr);
        await sleep();
        if (arr[left] > arr[largest]) largest = left;
      }
      
      if (right < n) {
        setComparing([largest, right]);
        comp++;
        setComparisons(comp);
        addStep('compare', [largest, right], `Compare root ${arr[largest]} with right child ${arr[right]}`, arr);
        await sleep();
        if (arr[right] > arr[largest]) largest = right;
      }
      
      if (largest !== i) {
        setSwapping([i, largest]);
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        sw++;
        setSwaps(sw);
        setArray([...arr]);
        addStep('swap', [i, largest], `Swap ${arr[largest]} and ${arr[i]}`, arr);
        await sleep();
        setSwapping([]);
        await heapify(n, largest);
      }
    };

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      if (stopRef.current) return;
      await heapify(n, i);
    }

    for (let i = n - 1; i > 0; i--) {
      if (stopRef.current) return;
      setSwapping([0, i]);
      [arr[0], arr[i]] = [arr[i], arr[0]];
      sw++;
      setSwaps(sw);
      setArray([...arr]);
      addStep('swap', [0, i], `Move root ${arr[i]} to end`, arr);
      await sleep();
      setSwapping([]);
      setSorted(prev => [...prev, i]);
      await heapify(i, 0);
    }
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
  }, [array, sleep, addStep]);

  const startSort = useCallback(async () => {
    setIsRunning(true);
    resetState();
    
    switch(selectedAlgo.id) {
      case 'bubble': await runBubbleSort(); break;
      case 'selection': await runSelectionSort(); break;
      case 'insertion': await runInsertionSort(); break;
      case 'merge': await runMergeSort(); break;
      case 'quick': await runQuickSort(); break;
      case 'heap': await runHeapSort(); break;
    }
    
    setIsRunning(false);
    setComparing([]);
    setSwapping([]);
  }, [selectedAlgo, runBubbleSort, runSelectionSort, runInsertionSort, runMergeSort, runQuickSort, runHeapSort, resetState]);

    const getBarClass = (idx: number) => {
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
  
return (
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
