import { useCallback, useState } from 'react';
import { SortingStep } from '../../types';

export interface UseSortingAlgorithmResult {
  steps: SortingStep[];
  comparisons: number;
  swaps: number;
  generateSteps: (array: number[], algorithmId: string) => Promise<void>;
}

export function useSortingAlgorithm(): UseSortingAlgorithmResult {
  const [steps, setSteps] = useState<SortingStep[]>([]);
  const [comparisons, setComparisons] = useState(0);
  const [swaps, setSwaps] = useState(0);

  const addStep = useCallback(
    (
      type: 'compare' | 'swap' | 'sorted',
      indices: number[],
      description: string,
      arrayState: number[],
      stepList: SortingStep[]
    ) => {
      stepList.push({
        type,
        indices,
        description,
        arrayState: [...arrayState],
        timestamp: Date.now(),
      });
    },
    []
  );

  const generateBubbleSortSteps = useCallback((arr: number[], stepList: SortingStep[]) => {
    let comp = 0, sw = 0;
    const array = [...arr];
    
    for (let i = 0; i < array.length; i++) {
      for (let j = 0; j < array.length - i - 1; j++) {
        addStep('compare', [j, j + 1], `Compare ${array[j]} and ${array[j + 1]}`, array, stepList);
        comp++;
        
        if (array[j] > array[j + 1]) {
          [array[j], array[j + 1]] = [array[j + 1], array[j]];
          addStep('swap', [j, j + 1], `Swap ${array[j + 1]} and ${array[j]}`, array, stepList);
          sw++;
        }
      }
      addStep('sorted', [array.length - 1 - i], `Element ${array[array.length - 1 - i]} is sorted`, array, stepList);
    }
    
    return { comparisons: comp, swaps: sw };
  }, [addStep]);

  const generateSelectionSortSteps = useCallback((arr: number[], stepList: SortingStep[]) => {
    let comp = 0, sw = 0;
    const array = [...arr];
    
    for (let i = 0; i < array.length - 1; i++) {
      let minIdx = i;
      for (let j = i + 1; j < array.length; j++) {
        addStep('compare', [minIdx, j], `Compare ${array[minIdx]} and ${array[j]}`, array, stepList);
        comp++;
        
        if (array[j] < array[minIdx]) {
          minIdx = j;
        }
      }
      
      if (minIdx !== i) {
        [array[i], array[minIdx]] = [array[minIdx], array[i]];
        addStep('swap', [i, minIdx], `Swap ${array[minIdx]} and ${array[i]}`, array, stepList);
        sw++;
      }
      addStep('sorted', [i], `Element ${array[i]} is sorted`, array, stepList);
    }
    addStep('sorted', [array.length - 1], `Element ${array[array.length - 1]} is sorted`, array, stepList);
    
    return { comparisons: comp, swaps: sw };
  }, [addStep]);

  const generateInsertionSortSteps = useCallback((arr: number[], stepList: SortingStep[]) => {
    let comp = 0, sw = 0;
    const array = [...arr];
    
    for (let i = 1; i < array.length; i++) {
      const key = array[i];
      let j = i - 1;
      addStep('compare', [i], `Selecting ${key} to insert`, array, stepList);
      
      while (j >= 0 && array[j] > key) {
        addStep('compare', [j, j + 1], `Compare ${array[j]} and ${key}`, array, stepList);
        comp++;
        array[j + 1] = array[j];
        addStep('swap', [j, j + 1], `Shift ${array[j]} right`, array, stepList);
        sw++;
        j--;
      }
      array[j + 1] = key;
    }
    addStep('sorted', Array.from({ length: array.length }, (_, i) => i), 'Array is fully sorted', array, stepList);
    
    return { comparisons: comp, swaps: sw };
  }, [addStep]);

  const generateMergeSortSteps = useCallback((arr: number[], stepList: SortingStep[]) => {
    let comp = 0, sw = 0;
    const array = [...arr];

    const merge = (l: number, m: number, r: number) => {
      const left = array.slice(l, m + 1);
      const right = array.slice(m + 1, r + 1);
      let i = 0, j = 0, k = l;
      
      while (i < left.length && j < right.length) {
        addStep('compare', [l + i, m + 1 + j], `Compare ${left[i]} and ${right[j]}`, array, stepList);
        comp++;
        
        if (left[i] <= right[j]) {
          array[k] = left[i];
          i++;
        } else {
          array[k] = right[j];
          j++;
        }
        addStep('swap', [k], `Place ${array[k]} at position ${k}`, array, stepList);
        sw++;
        k++;
      }
      
      while (i < left.length) {
        array[k] = left[i];
        i++; k++;
      }
      while (j < right.length) {
        array[k] = right[j];
        j++; k++;
      }
    };

    const sort = (l: number, r: number) => {
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      sort(l, m);
      sort(m + 1, r);
      merge(l, m, r);
    };

    sort(0, array.length - 1);
    
    return { comparisons: comp, swaps: sw };
  }, [addStep]);

  const generateQuickSortSteps = useCallback((arr: number[], stepList: SortingStep[]) => {
    let comp = 0, sw = 0;
    const array = [...arr];

    const partition = (low: number, high: number): number => {
      const pivot = array[high];
      let i = low - 1;
      
      for (let j = low; j < high; j++) {
        addStep('compare', [j, high], `Compare ${array[j]} with pivot ${pivot}`, array, stepList);
        comp++;
        
        if (array[j] < pivot) {
          i++;
          if (i !== j) {
            [array[i], array[j]] = [array[j], array[i]];
            addStep('swap', [i, j], `Swap ${array[j]} and ${array[i]}`, array, stepList);
            sw++;
          }
        }
      }
      
      [array[i + 1], array[high]] = [array[high], array[i + 1]];
      addStep('swap', [i + 1, high], `Place pivot ${pivot} in correct position`, array, stepList);
      sw++;
      
      return i + 1;
    };

    const sort = (low: number, high: number) => {
      if (low < high) {
        const pi = partition(low, high);
        sort(low, pi - 1);
        sort(pi + 1, high);
      }
    };

    sort(0, array.length - 1);
    
    return { comparisons: comp, swaps: sw };
  }, [addStep]);

  const generateHeapSortSteps = useCallback((arr: number[], stepList: SortingStep[]) => {
    let comp = 0, sw = 0;
    const array = [...arr];
    const n = array.length;

    const heapify = (n: number, i: number) => {
      let largest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      
      if (left < n) {
        addStep('compare', [largest, left], `Compare root ${array[largest]} with left child ${array[left]}`, array, stepList);
        comp++;
        if (array[left] > array[largest]) largest = left;
      }
      
      if (right < n) {
        addStep('compare', [largest, right], `Compare root ${array[largest]} with right child ${array[right]}`, array, stepList);
        comp++;
        if (array[right] > array[largest]) largest = right;
      }
      
      if (largest !== i) {
        [array[i], array[largest]] = [array[largest], array[i]];
        addStep('swap', [i, largest], `Swap ${array[i]} and ${array[largest]}`, array, stepList);
        sw++;
        heapify(n, largest);
      }
    };

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      heapify(n, i);
    }

    for (let i = n - 1; i > 0; i--) {
      [array[0], array[i]] = [array[i], array[0]];
      addStep('swap', [0, i], `Move max element to end`, array, stepList);
      sw++;
      heapify(i, 0);
    }
    
    return { comparisons: comp, swaps: sw };
  }, [addStep]);

  const generateSteps = useCallback(async (array: number[], algorithmId: string) => {
    const stepList: SortingStep[] = [];
    let result = { comparisons: 0, swaps: 0 };

    switch (algorithmId) {
      case 'bubble':
        result = generateBubbleSortSteps(array, stepList);
        break;
      case 'selection':
        result = generateSelectionSortSteps(array, stepList);
        break;
      case 'insertion':
        result = generateInsertionSortSteps(array, stepList);
        break;
      case 'merge':
        result = generateMergeSortSteps(array, stepList);
        break;
      case 'quick':
        result = generateQuickSortSteps(array, stepList);
        break;
      case 'heap':
        result = generateHeapSortSteps(array, stepList);
        break;
      default:
        break;
    }

    setSteps(stepList);
    setComparisons(result.comparisons);
    setSwaps(result.swaps);
  }, [generateBubbleSortSteps, generateSelectionSortSteps, generateInsertionSortSteps, generateMergeSortSteps, generateQuickSortSteps, generateHeapSortSteps]);

  return {
    steps,
    comparisons,
    swaps,
    generateSteps,
  };
}

export default useSortingAlgorithm;
