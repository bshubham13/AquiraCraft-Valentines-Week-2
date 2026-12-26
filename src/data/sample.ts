import type { ExperienceData } from '../types/experience';

export const SAMPLE_EXPERIENCE: ExperienceData = {
  giverName: 'Julian',
  receiverName: 'Elena',
  message:
    'I kept thinking of how quiet the room becomes the moment you walk into it. If I could gather every small, ordinary hour we shared this year and tie it with a ribbon, it would look a little like these roses—deep, unhurried, and meant only for you.',
  mode: 'journey',
  selectedDayId: 'rose',
  includePhotoFrame: true,
  photoUrl: null,
};

export function extractInitials(giver: string, receiver: string): string {
  const g = giver.trim().charAt(0).toUpperCase() || 'A';
  const r = receiver.trim().charAt(0).toUpperCase() || 'E';
  return `${r} & ${g}`;
}
