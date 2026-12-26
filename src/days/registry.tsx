import type { ComponentType } from 'react';
import type { DayId, ExperienceData, ParticleController } from '../types/experience';
import { RoseDay } from './rose/RoseDay';

export interface DayComponentProps {
  data: ExperienceData;
  particlesRef: React.MutableRefObject<ParticleController | null>;
  progressBarRef: React.RefObject<HTMLDivElement>;
  onOpenedChange: (opened: boolean) => void;
  onReplay: () => void;
  onOpenCreator: () => void;
  onLockScroll: (locked: boolean) => void;
}

/**
 * Day registry — future chapters (02–08) plug in here without changing the foundation.
 */
export const DAY_COMPONENTS: Partial<Record<DayId, ComponentType<DayComponentProps>>> = {
  rose: RoseDay,
};
