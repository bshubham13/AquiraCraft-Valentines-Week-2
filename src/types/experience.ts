export type DayId =
  | 'rose'
  | 'propose'
  | 'chocolate'
  | 'teddy'
  | 'promise'
  | 'hug'
  | 'kiss'
  | 'valentine';

export type JourneyMode = 'single' | 'journey';

export type ParticleMode = 'ambient' | 'heart' | 'initials' | 'burst';

export interface DayDefinition {
  id: DayId;
  numeral: string; // '01' .. '08'
  index: number; // 1 .. 8
  name: string; // 'Rose', 'Propose', ...
  chapterTitle: string; // 'Gather', ...
  dateLabel: string; // '07 February'
  implemented: boolean;
  teaser: string;
}

export interface ExperienceData {
  giverName: string;
  receiverName: string;
  message: string;
  mode: JourneyMode;
  selectedDayId: DayId;
  includePhotoFrame: boolean;
  /** Optional photo data URL only if supplied externally later; never uploaded here. */
  photoUrl?: string | null;
}

export interface ParticleController {
  setMode: (mode: ParticleMode, options?: { strength?: number; text?: string }) => void;
  setHeartMorph: (amount: number) => void;
  triggerBurst: (originX?: number, originY?: number) => void;
  setPaused: (paused: boolean) => void;
}
