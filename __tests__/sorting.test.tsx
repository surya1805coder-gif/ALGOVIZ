import { describe, it, expect } from 'vitest';
import { useSortingAlgorithm } from '../src/hooks/sorting/useSortingAlgorithm';

describe('useSortingAlgorithm', () => {
  it('should generate steps for bubble sort', async () => {
    const { result } = renderHook(() => useSortingAlgorithm());
    
    const testArray = [5, 3, 8, 1];
    await result.current.generateSteps(testArray, 'bubble');
    
    expect(result.current.steps.length).toBeGreaterThan(0);
  });

  it('should track comparisons and swaps correctly', async () => {
    const { result } = renderHook(() => useSortingAlgorithm());
    
    const testArray = [3, 2, 1];
    await result.current.generateSteps(testArray, 'bubble');
    
    expect(result.current.comparisons).toBeGreaterThan(0);
    expect(result.current.swaps).toBeGreaterThan(0);
  });

  it('should handle already sorted array', async () => {
    const { result } = renderHook(() => useSortingAlgorithm());
    
    const testArray = [1, 2, 3, 4];
    await result.current.generateSteps(testArray, 'bubble');
    
    expect(result.current.steps.length).toBeGreaterThan(0);
    expect(result.current.swaps).toBe(0);
  });
});
