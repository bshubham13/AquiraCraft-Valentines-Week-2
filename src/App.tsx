import { useCallback, useEffect, useRef, useState } from 'react';
import { createMotionSpine, type MotionSpine } from './engine/motionSpine';
import { SAMPLE_EXPERIENCE } from './data/sample';
import { getDayById } from './data/days';
import { DAY_COMPONENTS } from './days/registry';
import { ParticleLayer } from './components/ParticleLayer';
import { Chrome } from './components/Chrome';
import { SealedDayModal } from './components/SealedDayModal';
import { CreatorShell } from './components/CreatorShell';
import type { DayDefinition, ExperienceData, ParticleController } from './types/experience';

export function App() {
  const [data, setData] = useState<ExperienceData>(SAMPLE_EXPERIENCE);
  const [opened, setOpened] = useState(false);
  const [sealedPreview, setSealedPreview] = useState<DayDefinition | null>(null);
  const [creatorOpen, setCreatorOpen] = useState(false);

  const spineRef = useRef<MotionSpine | null>(null);
  const particlesRef = useRef<ParticleController | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  // Single motion spine (GSAP + ScrollTrigger + Lenis)
  useEffect(() => {
    const spine = createMotionSpine();
    spineRef.current = spine;
    return () => {
      spine.destroy();
      spineRef.current = null;
    };
  }, []);

  const handleParticlesReady = useCallback((controller: ParticleController) => {
    particlesRef.current = controller;
  }, []);

  const handleLockScroll = useCallback((locked: boolean) => {
    spineRef.current?.setLocked(locked);
  }, []);

  const handleReplay = useCallback(() => {
    spineRef.current?.scrollToTop(true);
    spineRef.current?.refresh();
  }, []);

  const handleSelectDay = useCallback((day: DayDefinition) => {
    if (day.implemented) {
      setSealedPreview(null);
      setData((prev) => ({ ...prev, selectedDayId: day.id }));
      spineRef.current?.scrollToTop(false);
    } else {
      setSealedPreview(day);
    }
  }, []);

  const handleApplyCreator = useCallback((next: ExperienceData) => {
    setData(next);
    const targetDay = getDayById(next.selectedDayId);
    if (!targetDay.implemented) {
      setSealedPreview(targetDay);
    } else {
      setSealedPreview(null);
    }
    spineRef.current?.refresh();
  }, []);

  // Active day falls back to Rose Day whenever a future chapter is not yet implemented
  const requestedDay = getDayById(data.selectedDayId);
  const activeDay = requestedDay.implemented ? requestedDay : getDayById('rose');
  const ActiveDayComponent = DAY_COMPONENTS[activeDay.id] ?? DAY_COMPONENTS.rose!;

  return (
    <>
      {/* Single Canvas2D particle layer */}
      <ParticleLayer onReady={handleParticlesReady} />

      {/* Shared Chrome (progress hairline, corner micro-label, numeral rail) */}
      {opened && (
        <Chrome
          activeDay={activeDay}
          mode={data.mode}
          progressRef={progressBarRef}
          onSelectDay={handleSelectDay}
          onOpenCreator={() => setCreatorOpen(true)}
          showRail={opened}
        />
      )}

      {/* Main Experience */}
      <main className="app-shell">
        <ActiveDayComponent
          data={data}
          particlesRef={particlesRef}
          progressBarRef={progressBarRef}
          onOpenedChange={setOpened}
          onReplay={handleReplay}
          onOpenCreator={() => setCreatorOpen(true)}
          onLockScroll={handleLockScroll}
        />
      </main>

      {/* Sealed Future Day Preview (02–08) */}
      {sealedPreview && (
        <SealedDayModal day={sealedPreview} onClose={() => setSealedPreview(null)} />
      )}

      {/* Creator Form Shell (Preview only) */}
      {creatorOpen && (
        <CreatorShell
          value={data}
          onApply={handleApplyCreator}
          onClose={() => setCreatorOpen(false)}
        />
      )}

      {/* Tactile atmosphere overlays */}
      <div className="film-grain" aria-hidden="true" />
      <div className="vignette-overlay" aria-hidden="true" />
    </>
  );
}

export default App;
