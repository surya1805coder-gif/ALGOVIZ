import { useState, useCallback, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { treeAlgorithms } from '../data/algorithms';

interface TNode {
  value: number;
  left: TNode | null;
  right: TNode | null;
}

interface PositionedNode {
  value: number;
  x: number;
  y: number;
  left: PositionedNode | null;
  right: PositionedNode | null;
}

const SPEED_OPTIONS = [
  { label: 'Slow', value: 600 },
  { label: 'Normal', value: 300 },
  { label: 'Fast', value: 100 },
];

function insertBST(root: TNode | null, value: number): TNode {
  if (!root) return { value, left: null, right: null };
  if (value < root.value) root.left = insertBST(root.left, value);
  else if (value > root.value) root.right = insertBST(root.right, value);
  return root;
}

function buildDefaultTree(): TNode {
  const values = [50, 30, 70, 20, 40, 60, 80, 10, 25, 35, 45, 55, 65, 75, 90];
  let root: TNode | null = null;
  for (const v of values) {
    root = insertBST(root, v);
  }
  return root!;
}

function positionTree(root: TNode | null, width: number): PositionedNode | null {
  if (!root) return null;
  const levels: TNode[][] = [];
  const queue: (TNode | null)[] = [root];

  while (queue.length > 0) {
    const levelSize = queue.length;
    const level: TNode[] = [];
    for (let i = 0; i < levelSize; i++) {
      const node = queue.shift();
      if (node) {
        level.push(node);
        queue.push(node.left);
        queue.push(node.right);
      } else {
        queue.push(null);
        queue.push(null);
      }
    }
    if (level.length === 0) break;
    levels.push(level);
    if (levels.length > 6) break;
  }

  // Assign positions using recursive layout
  const nodePositions = new Map<TNode, { x: number; y: number }>();
  const levelHeight = 70;
  const startY = 40;

  function assignX(node: TNode | null, left: number, right: number, depth: number): number {
    if (!node) return (left + right) / 2;
    const x = (left + right) / 2;
    nodePositions.set(node, { x, y: startY + depth * levelHeight });
    const mid = (left + right) / 2;
    assignX(node.left, left, mid, depth + 1);
    assignX(node.right, mid, right, depth + 1);
    return x;
  }

  assignX(root, 30, width - 30, 0);

  function buildPos(node: TNode | null): PositionedNode | null {
    if (!node) return null;
    const pos = nodePositions.get(node)!;
    return {
      value: node.value,
      x: pos.x,
      y: pos.y,
      left: buildPos(node.left),
      right: buildPos(node.right),
    };
  }

  return buildPos(root);
}

export default function TreeViz() {
  const [root, setRoot] = useState<TNode | null>(buildDefaultTree);
  const [selectedAlgo, setSelectedAlgo] = useState(treeAlgorithms[0]);
  const [speed, setSpeed] = useState(300);
  const [isRunning, setIsRunning] = useState(false);
  const [visited, setVisited] = useState<number[]>([]);
  const [current, setCurrent] = useState<number | null>(null);
  const [result, setResult] = useState<string>('');
  const [showAlgoDropdown, setShowAlgoDropdown] = useState(false);
  const [insertValue, setInsertValue] = useState('');
  const [searchValue, setSearchValue] = useState('');
  const [svgWidth, setSvgWidth] = useState(700);
  const containerRef = useRef<HTMLDivElement>(null);
  const stopRef = useRef(false);
  const speedRef = useRef(speed);

  useEffect(() => { speedRef.current = speed; }, [speed]);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setSvgWidth(containerRef.current.clientWidth - 32);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const sleep = useCallback(() => {
    return new Promise<void>((resolve) => {
      if (stopRef.current) { resolve(); return; }
      setTimeout(resolve, speedRef.current);
    });
  }, []);

  const resetViz = useCallback(() => {
    setVisited([]);
    setCurrent(null);
    setResult('');
    stopRef.current = false;
  }, []);

  const handleInsert = useCallback(() => {
    const val = parseInt(insertValue);
    if (isNaN(val)) return;
    stopRef.current = true;
    setIsRunning(false);
    resetViz();
    setRoot(prev => insertBST(prev, val));
    setInsertValue('');
  }, [insertValue, resetViz]);

  const handleNewTree = useCallback(() => {
    stopRef.current = true;
    setIsRunning(false);
    resetViz();
    const values = Array.from({ length: 12 }, () => Math.floor(Math.random() * 99) + 1);
    let newRoot: TNode | null = null;
    for (const v of values) {
      newRoot = insertBST(newRoot, v);
    }
    setRoot(newRoot);
  }, [resetViz]);

  // Collect all node values for position lookup
  const getAllNodes = useCallback((node: TNode | null): TNode[] => {
    if (!node) return [];
    return [node, ...getAllNodes(node.left), ...getAllNodes(node.right)];
  }, []);

  // Traversals
  const runInorder = useCallback(async () => {
    const order: number[] = [];
    const traverse = async (node: TNode | null) => {
      if (!node || stopRef.current) return;
      await traverse(node.left);
      if (stopRef.current) return;
      setCurrent(node.value);
      await sleep();
      order.push(node.value);
      setVisited([...order]);
      await traverse(node.right);
    };
    await traverse(root);
    setCurrent(null);
    setResult(`Inorder: ${order.join(' → ')}`);
  }, [root, sleep]);

  const runPreorder = useCallback(async () => {
    const order: number[] = [];
    const traverse = async (node: TNode | null) => {
      if (!node || stopRef.current) return;
      setCurrent(node.value);
      await sleep();
      order.push(node.value);
      setVisited([...order]);
      await traverse(node.left);
      await traverse(node.right);
    };
    await traverse(root);
    setCurrent(null);
    setResult(`Preorder: ${order.join(' → ')}`);
  }, [root, sleep]);

  const runPostorder = useCallback(async () => {
    const order: number[] = [];
    const traverse = async (node: TNode | null) => {
      if (!node || stopRef.current) return;
      await traverse(node.left);
      await traverse(node.right);
      if (stopRef.current) return;
      setCurrent(node.value);
      await sleep();
      order.push(node.value);
      setVisited([...order]);
    };
    await traverse(root);
    setCurrent(null);
    setResult(`Postorder: ${order.join(' → ')}`);
  }, [root, sleep]);

  const runLevelOrder = useCallback(async () => {
    if (!root) return;
    const order: number[] = [];
    const queue: TNode[] = [root];
    while (queue.length > 0) {
      if (stopRef.current) return;
      const node = queue.shift()!;
      setCurrent(node.value);
      await sleep();
      order.push(node.value);
      setVisited([...order]);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    setCurrent(null);
    setResult(`Level Order: ${order.join(' → ')}`);
  }, [root, sleep]);

  const runBSTSearch = useCallback(async () => {
    const target = parseInt(searchValue);
    if (isNaN(target) || !root) return;
    let node = root;
    const path: number[] = [];
    while (node) {
      if (stopRef.current) return;
      setCurrent(node.value);
      path.push(node.value);
      setVisited([...path]);
      await sleep();
      if (node.value === target) {
        setCurrent(null);
        setResult(`Found ${target}! Path: ${path.join(' → ')}`);
        return;
      } else if (target < node.value) {
        node = node.left!;
      } else {
        node = node.right!;
      }
    }
    setCurrent(null);
    setResult(`${target} not found in BST`);
  }, [root, searchValue, sleep]);

  const runBSTInsert = useCallback(async () => {
    const val = parseInt(insertValue);
    if (isNaN(val) || !root) return;

    // Animate the insertion path
    const path: number[] = [];
    let node: TNode | null = root;
    while (node) {
      if (stopRef.current) return;
      setCurrent(node.value);
      path.push(node.value);
      setVisited([...path]);
      await sleep();
      if (val < node.value) {
        if (!node.left) break;
        node = node.left;
      } else if (val > node.value) {
        if (!node.right) break;
        node = node.right;
      } else {
        setCurrent(null);
        setResult(`${val} already exists in BST`);
        return;
      }
    }

    // Insert
    setRoot(prev => insertBST(prev, val));
    setCurrent(null);
    setResult(`Inserted ${val}! Path: ${path.join(' → ')}`);
    setInsertValue('');
  }, [root, insertValue, sleep]);

  const runAlgorithm = useCallback(async () => {
    if (isRunning) {
      stopRef.current = true;
      setIsRunning(false);
      return;
    }

    if (selectedAlgo.id === 'bst-search' && !searchValue) return;
    if (selectedAlgo.id === 'bst-insert' && !insertValue) return;

    setIsRunning(true);
    resetViz();

    const algoMap: Record<string, () => Promise<void>> = {
      inorder: runInorder,
      preorder: runPreorder,
      postorder: runPostorder,
      levelorder: runLevelOrder,
      'bst-search': runBSTSearch,
      'bst-insert': runBSTInsert,
    };

    const algo = algoMap[selectedAlgo.id];
    if (algo) await algo();
    setIsRunning(false);
  }, [isRunning, selectedAlgo, searchValue, insertValue, resetViz, runInorder, runPreorder, runPostorder, runLevelOrder, runBSTSearch, runBSTInsert]);

  const positionedTree = positionTree(root, svgWidth);

    const getNodeFill = (value: number) => {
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

const levelColors: Record<string, string> = {
    beginner: 'text-neon-green',
    intermediate: 'text-neon-yellow',
    advanced: 'text-neon-red',
  };

  const levelBg: Record<string, string> = {
    beginner: 'bg-neon-green/10 border-neon-green/30',
    intermediate: 'bg-neon-yellow/10 border-neon-yellow/30',
    advanced: 'bg-neon-red/10 border-neon-red/30',
  };

  return (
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
