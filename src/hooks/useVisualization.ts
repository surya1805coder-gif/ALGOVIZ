import { useState, useCallback, useRef, useEffect } from 'react';

interface UseVisualizationProps {
  initialSpeed?: number;
  onSpeedChange?: (speed: number) => void;
}

export function useVisualization({ initialSpeed = 200, onSpeedChange }: UseVisualizationProps = {}) {
  const [speed, setSpeed] = useState(initialSpeed);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isStepMode, setIsStepMode] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  
  const stopRef = useRef(false);
  const pauseRef = useRef(false);
  const speedRef = useRef(speed);

  useEffect(() => { 
    speedRef.current = speed;
    onSpeedChange?.(speed);
  }, [speed, onSpeedChange]);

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
    stopRef.current = false;
    pauseRef.current = false;
    setIsPaused(false);
    setIsRunning(false);
    setIsStepMode(false);
    setCurrentStepIndex(-1);
  }, []);

  const togglePause = useCallback(() => {
    pauseRef.current = !pauseRef.current;
    setIsPaused(!isPaused);
  }, [isPaused]);

  const handleStop = useCallback(() => {
    stopRef.current = true;
    setIsRunning(false);
    resetState();
  }, [resetState]);

  const toggleStepMode = useCallback(() => {
    setIsStepMode(prev => !prev);
    setCurrentStepIndex(-1);
  }, []);

  const nextStep = useCallback(() => {
    setCurrentStepIndex(prev => prev + 1);
  }, []);

  const prevStep = useCallback(() => {
    setCurrentStepIndex(prev => prev - 1);
  }, []);

  return {
    // State
    speed,
    isRunning,
    isPaused,
    isStepMode,
    currentStepIndex,
    stopRef,
    pauseRef,
    speedRef,
    
    // Setters
    setSpeed,
    setIsRunning,
    setIsPaused,
    setIsStepMode,
    setCurrentStepIndex,
    
    // Actions
    sleep,
    resetState,
    togglePause,
    handleStop,
    toggleStepMode,
    nextStep,
    prevStep,
  };
}

export default useVisualization;
