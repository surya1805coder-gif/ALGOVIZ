import { AlgorithmCategory } from '../types';

export interface ComplexityData {
  best: string;
  average: string;
  worst: string;
  space: string;
}

export const sortingComplexity: Record<string, ComplexityData> = {
  bubble: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  selection: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  insertion: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  merge: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
  quick: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)' },
  heap: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)' },
  shell: { best: 'O(n log n)', average: 'O(n log² n)', worst: 'O(n²)', space: 'O(1)' },
  cocktail: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
};

export const searchingComplexity: Record<string, ComplexityData> = {
  linear: { best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
  binary: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1)' },
  jump: { best: 'O(1)', average: 'O(√n)', worst: 'O(√n)', space: 'O(1)' },
  interpolation: { best: 'O(1)', average: 'O(log log n)', worst: 'O(n)', space: 'O(1)' },
  exponential: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1)' },
  ternary: { best: 'O(1)', average: 'O(log₃ n)', worst: 'O(log₃ n)', space: 'O(1)' },
};

export const graphComplexity: Record<string, ComplexityData> = {
  bfs: { best: 'O(V+E)', average: 'O(V+E)', worst: 'O(V+E)', space: 'O(V)' },
  dfs: { best: 'O(V+E)', average: 'O(V+E)', worst: 'O(V+E)', space: 'O(V)' },
  dijkstra: { best: 'O(E log V)', average: 'O(E log V)', worst: 'O(V²)', space: 'O(V)' },
  prim: { best: 'O(E log V)', average: 'O(E log V)', worst: 'O(V²)', space: 'O(V)' },
  kruskal: { best: 'O(E log E)', average: 'O(E log E)', worst: 'O(E log E)', space: 'O(V)' },
};

export const treeComplexity: Record<string, ComplexityData> = {
  inorder: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(h)' },
  preorder: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(h)' },
  postorder: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(h)' },
  levelorder: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(w)' },
  'bst-search': { best: 'O(1)', average: 'O(log n)', worst: 'O(n)', space: 'O(h)' },
  'bst-insert': { best: 'O(1)', average: 'O(log n)', worst: 'O(n)', space: 'O(h)' },
};

export function getComplexity(algorithmId: string, category: AlgorithmCategory): ComplexityData | undefined {
  switch (category) {
    case 'sorting':
      return sortingComplexity[algorithmId];
    case 'searching':
      return searchingComplexity[algorithmId];
    case 'graphs':
      return graphComplexity[algorithmId];
    case 'trees':
      return treeComplexity[algorithmId];
    default:
      return undefined;
  }
}

export default {
  sorting: sortingComplexity,
  searching: searchingComplexity,
  graphs: graphComplexity,
  trees: treeComplexity,
  getComplexity,
};
