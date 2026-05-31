import { describe, it, expect } from 'vitest';
import complexityData from '../src/data/complexity';

describe('Complexity Data', () => {
  it('should have correct complexity for bubble sort', () => {
    const bubble = complexityData.sorting.bubble;
    expect(bubble.best).toBe('O(n)');
    expect(bubble.average).toBe('O(n²)');
    expect(bubble.worst).toBe('O(n²)');
    expect(bubble.space).toBe('O(1)');
  });

  it('should have correct complexity for binary search', () => {
    const binary = complexityData.searching.binary;
    expect(binary.best).toBe('O(1)');
    expect(binary.average).toBe('O(log n)');
    expect(binary.worst).toBe('O(log n)');
    expect(binary.space).toBe('O(1)');
  });

  it('should provide getComplexity function', () => {
    const bubbleComplexity = complexityData.getComplexity('bubble', 'sorting');
    expect(bubbleComplexity).toBeDefined();
    expect(bubbleComplexity?.worst).toBe('O(n²)');
  });

  it('should return undefined for unknown algorithm', () => {
    const unknown = complexityData.getComplexity('unknown', 'sorting');
    expect(unknown).toBeUndefined();
  });
});
