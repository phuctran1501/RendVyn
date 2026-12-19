'use client';

import { useReducedMotion } from 'framer-motion';
import {
  MOTION_PRESETS,
  REDUCED_MOTION_PRESETS,
  type MotionPreset,
} from '@/constants/motion';

export function useMotionPreset(preset: MotionPreset) {
  const shouldReduce = useReducedMotion();
  return (shouldReduce ? REDUCED_MOTION_PRESETS : MOTION_PRESETS)[preset];
}
