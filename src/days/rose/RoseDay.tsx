import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../engine/motionSpine';
import { extractInitials } from '../../data/sample';
import { WaxSeal } from '../../components/WaxSeal';
import { FallingPetals } from '../../components/FallingPetals';
import { GoldFrame } from '../../components/GoldFrame';
import type { ExperienceData, ParticleController } from '../../types/experience';

interface RoseDayProps {
  data: ExperienceData;
  particlesRef: React.MutableRefObject<ParticleController | null>;
  progressBarRef: React.RefObject<HTMLDivElement>;
  onOpenedChange: (opened: boolean) => void;
  onReplay: () => void;
  onOpenCreator: () => void;
  onLockScroll: (locked: boolean) => void;
}

/**
 * Rose Day — "Gather" (Chapter 01/08)
 *
 * Exact ScrollTrigger values implemented for the sticky Gather chapter (240vh, scrub: 0.8):
 *   progress 0.0: bouquetScale = 0.92, wordYPercent = 0,   wordScale = 1.00, wordOpacity = 0.90, singleOpacity = 0.00, leadOpacity = 0.00, heartMorph = 0.00
 *   progress 0.5: bouquetScale = 1.16, wordYPercent = -14, wordScale = 1.06, wordOpacity = 0.55, singleOpacity = 0.78, leadOpacity = 0.00, heartMorph = 0.28
 *   progress 1.0: bouquetScale = 1.34, wordYPercent = -26, wordScale = 1.12, wordOpacity = 0.18, singleOpacity = 1.00, leadOpacity = 1.00, heartMorph = 0.62
 * Message card rises right beneath Gather with backdrop-filter: blur(12px) (opacity 0 -> 1 over 0.78s expo.out).
 */
export function RoseDay({
  data,
  particlesRef,
  progressBarRef,
  onOpenedChange,
  onReplay,
  onOpenCreator,
  onLockScroll,
}: RoseDayProps) {
  const [opened, setOpened] = useState(false);
  const [showSealed, setShowSealed] = useState(true);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const sealedRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const gatherSectionRef = useRef<HTMLElement | null>(null);
  const wordRef = useRef<HTMLDivElement | null>(null);
  const bouquetWrapRef = useRef<HTMLDivElement | null>(null);
  const singleWrapRef = useRef<HTMLDivElement | null>(null);
  const petalsRef = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const leadRef = useRef<HTMLDivElement | null>(null);
  const messageCardRef = useRef<HTMLDivElement | null>(null);
  const photoSectionRef = useRef<HTMLElement | null>(null);
  const finaleSectionRef = useRef<HTMLElement | null>(null);

  const initials = extractInitials(data.giverName, data.receiverName);

  // Lock page scroll while sealed envelope is closed
  useEffect(() => {
    onLockScroll(showSealed);
    onOpenedChange(opened);
  }, [showSealed, opened, onLockScroll, onOpenedChange]);

  // Reset particle mode on initial mount (quiet ambient dust)
  useEffect(() => {
    particlesRef.current?.setMode('ambient', { strength: 0, text: initials });
  }, [particlesRef, initials]);

  // Build GSAP + ScrollTrigger timelines once the envelope opens
  useEffect(() => {
    if (!opened || !rootRef.current) return;

    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      // Overall top gold hairline progress
      if (progressBarRef.current) {
        ScrollTrigger.create({
          trigger: rootRef.current,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
            }
          },
        });
      }

      if (reduced) {
        // Still, beautiful resting composition for reduced-motion visitors
        if (wordRef.current) gsap.set(wordRef.current, { yPercent: -10, scale: 1.04, opacity: 0.72 });
        if (bouquetWrapRef.current) gsap.set(bouquetWrapRef.current, { scale: 1.02, yPercent: 0, opacity: 1 });
        if (singleWrapRef.current) gsap.set(singleWrapRef.current, { scale: 0.96, yPercent: 0, opacity: 0.85, rotate: 0 });
        if (leadRef.current) gsap.set(leadRef.current, { opacity: 1, y: 0 });
        if (scrollCueRef.current) gsap.set(scrollCueRef.current, { opacity: 0 });
        if (messageCardRef.current) gsap.set(messageCardRef.current, { opacity: 1, y: 0 });
        particlesRef.current?.setHeartMorph(0.55);
        return;
      }

      // Entrance reveal on the Loopwell hero elements
      gsap.fromTo(
        wordRef.current,
        { opacity: 0, y: 22 },
        { opacity: 0.9, y: 0, duration: 0.9, ease: 'expo.out' }
      );
      gsap.fromTo(
        bouquetWrapRef.current,
        { opacity: 0, y: 24, scale: 0.9 },
        { opacity: 1, y: 0, scale: 0.92, duration: 0.9, ease: 'expo.out', delay: 0.06 }
      );

      // Gather pinned sticky chapter (240vh, scrub: 0.8)
      const gatherTl = gsap.timeline({
        scrollTrigger: {
          trigger: gatherSectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
          onUpdate: (self) => {
            const p = self.progress;
            // Smooth faint heart emergence during Gather
            particlesRef.current?.setHeartMorph(Math.min(0.62, p * 0.62));
          },
        },
      });

      // Phase 1: 0.0 -> 0.5
      gatherTl
        .fromTo(
          wordRef.current,
          { yPercent: 0, scale: 1, opacity: 0.9 },
          { yPercent: -14, scale: 1.06, opacity: 0.55, ease: 'none', duration: 0.5 },
          0
        )
        .fromTo(
          bouquetWrapRef.current,
          { scale: 0.92, yPercent: 4, opacity: 1 },
          { scale: 1.16, yPercent: -2, opacity: 0.86, ease: 'none', duration: 0.5 },
          0
        )
        .fromTo(
          singleWrapRef.current,
          { opacity: 0, scale: 0.62, yPercent: 18, rotate: -10 },
          { opacity: 0.78, scale: 0.96, yPercent: 2, rotate: -2, ease: 'none', duration: 0.5 },
          0
        )
        .fromTo(
          scrollCueRef.current,
          { opacity: 1, y: 0 },
          { opacity: 0, y: -14, ease: 'none', duration: 0.22 },
          0
        );

      // Phase 2: 0.5 -> 1.0
      gatherTl
        .to(
          wordRef.current,
          { yPercent: -26, scale: 1.12, opacity: 0.18, ease: 'none', duration: 0.5 },
          0.5
        )
        .to(
          bouquetWrapRef.current,
          { scale: 1.34, yPercent: -8, opacity: 0.26, ease: 'none', duration: 0.5 },
          0.5
        )
        .to(
          singleWrapRef.current,
          { opacity: 1, scale: 1.18, yPercent: -6, rotate: 3, ease: 'none', duration: 0.5 },
          0.5
        )
        .fromTo(
          leadRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, ease: 'none', duration: 0.36 },
          0.64
        );

      // Petals gather inward along the same scrubbed timeline
      const petalEls = petalsRef.current?.querySelectorAll<HTMLElement>('.rose-petal') ?? [];
      petalEls.forEach((el) => {
        const dx = parseFloat(el.dataset.driftX || '0');
        const dy = parseFloat(el.dataset.driftY || '0');
        const spin = parseFloat(el.dataset.spin || '40');
        const baseRotate = parseFloat(el.dataset.baseRotate || '0');
        const baseScale = parseFloat(el.dataset.baseScale || '1');

        gatherTl.to(
          el,
          {
            x: dx,
            y: dy,
            rotate: baseRotate + spin,
            scale: baseScale * 0.92,
            ease: 'none',
            duration: 1,
          },
          0
        );
      });

      // Stage 3: Message glass card rises (reveal 22px, 0.8s expo.out, stagger 0.06s)
      if (messageCardRef.current) {
        const items = messageCardRef.current.querySelectorAll('.reveal-item');
        gsap.fromTo(
          messageCardRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: messageCardRef.current,
              start: 'top 80%',
              once: true,
            },
          }
        );
        gsap.fromTo(
          items,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.06,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: messageCardRef.current,
              start: 'top 76%',
              once: true,
            },
          }
        );
      }

      // Stage 4: Gold frame keepsake reveal
      if (photoSectionRef.current) {
        const frame = photoSectionRef.current.querySelector('.gold-frame');
        if (frame) {
          gsap.fromTo(
            frame,
            { opacity: 0, y: 22 },
            {
              opacity: 1,
              y: 0,
              duration: 0.82,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: photoSectionRef.current,
                start: 'top 78%',
                onEnter: () => {
                  particlesRef.current?.setMode('ambient', { strength: 0 });
                },
                onLeaveBack: () => {
                  particlesRef.current?.setHeartMorph(0.42);
                },
              },
            }
          );
        }
      }

      // Stage 5: Finale — particles complete the full heart
      if (finaleSectionRef.current) {
        const items = finaleSectionRef.current.querySelectorAll('.reveal-item');
        gsap.fromTo(
          items,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.82,
            stagger: 0.07,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: finaleSectionRef.current,
              start: 'top 72%',
              onEnter: () => {
                particlesRef.current?.setHeartMorph(1);
              },
              onLeaveBack: () => {
                particlesRef.current?.setMode('ambient', { strength: 0 });
              },
            },
          }
        );
      }
    }, rootRef);

    ScrollTrigger.refresh();
    return () => {
      ctx.revert();
    };
  }, [opened, particlesRef, progressBarRef]);

  const handleOpenEnvelope = () => {
    const reduced = prefersReducedMotion();
    particlesRef.current?.triggerBurst();

    if (reduced || !sealedRef.current) {
      setOpened(true);
      setShowSealed(false);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setShowSealed(false);
      },
    });

    if (flapRef.current) {
      tl.to(flapRef.current, {
        scaleY: 0.15,
        opacity: 0.25,
        duration: 0.42,
        ease: 'expo.inOut',
      });
    }

    tl.call(() => setOpened(true), [], 0.18).to(
      sealedRef.current,
      {
        opacity: 0,
        scale: 1.04,
        duration: 0.72,
        ease: 'expo.out',
      },
      0.24
    );
  };

  const handleReplayClick = () => {
    setOpened(false);
    setShowSealed(true);
    particlesRef.current?.setMode('ambient', { strength: 0 });
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0)';
    }
    onReplay();
  };

  return (
    <div ref={rootRef} className="rose-day">
      {/* =================================================================
          STAGE 1 — SEALED ENVELOPE
          ================================================================= */}
      {showSealed && (
        <section ref={sealedRef} className="sealed-stage" aria-label="Sealed Rose Day letter">
          <div className="sealed-stage__ambient" aria-hidden="true" />

          <div className="sealed-stage__header">
            <span className="micro-label">AquiraCraft</span>
            <span className="micro-label micro-label--ivory">
              Chapter 01 &middot; 07 February
            </span>
          </div>

          <div className="envelope-card">
            <div ref={flapRef} className="envelope-flap" aria-hidden="true" />
            <svg
              className="envelope-flap-line"
              viewBox="0 0 360 270"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 270 L180 132 L360 270"
                fill="none"
                stroke="rgba(201, 168, 106, 0.14)"
                strokeWidth="0.9"
              />
            </svg>

            <button
              type="button"
              className="envelope-seal-btn"
              onClick={handleOpenEnvelope}
              aria-label={`Open Rose Day letter for ${data.receiverName}`}
            >
              <WaxSeal size={88} monogram="AC" />
            </button>
          </div>

          <div className="sealed-stage__recipient">
            <span className="micro-label micro-label--ivory">For</span>
            <h1 className="sealed-stage__name">{data.receiverName}</h1>
            <button
              type="button"
              className="editorial-action sealed-stage__cta"
              onClick={handleOpenEnvelope}
            >
              Tap to open
            </button>
          </div>
        </section>
      )}

      {/* =================================================================
          STAGE 2 — GATHER (Loopwell composition + sticky ScrollTrigger)
          ================================================================= */}
      <section
        ref={gatherSectionRef}
        className="gather-section"
        aria-label="Rose Day — Gather"
      >
        <div className="gather-sticky">
          <div className="gather-candle" aria-hidden="true" />

          <div ref={wordRef} className="gather-word" aria-hidden="true">
            Roses
          </div>

          <div ref={bouquetWrapRef} className="gather-bouquet-wrap">
            <img
              src="/assets/rose-bouquet.webp"
              alt="Deep burgundy velvet roses tied with a champagne-gold silk ribbon"
              className="gather-bouquet"
              width={900}
              height={1200}
              decoding="async"
            />
          </div>

          <FallingPetals containerRef={petalsRef} />

          <div ref={singleWrapRef} className="gather-single-wrap" aria-hidden="true">
            <img
              src="/assets/single-rose.webp"
              alt=""
              className="gather-single"
              width={720}
              height={960}
              decoding="async"
            />
          </div>

          <div ref={leadRef} className="gather-transition-lead">
            <p>One bloom kept close, for the hours worth remembering.</p>
          </div>

          <div className="gather-corner gather-corner--bl">
            <span className="micro-label">01 / Gather</span>
            <span className="micro-label micro-label--ivory">Rose Day</span>
          </div>

          <div ref={scrollCueRef} className="gather-scroll-cue" aria-hidden="true">
            <span className="micro-label micro-label--ivory">Scroll</span>
            <span className="gather-scroll-line" />
          </div>

          <div className="gather-corner gather-corner--br">
            <span className="micro-label">07 Feb</span>
            <span className="micro-label micro-label--ivory">{data.receiverName}</span>
          </div>
        </div>
      </section>

      {/* =================================================================
          STAGE 3 — MESSAGE (Subtle glass card, blur <= 14px)
          ================================================================= */}
      <section className="message-section" aria-label="Message">
        <article ref={messageCardRef} className="message-card">
          <span className="micro-label reveal-item">Note &middot; 01</span>
          <h2 className="message-card__salutation reveal-item">
            My dearest {data.receiverName},
          </h2>
          <span className="hairline-rule hairline-rule--short reveal-item" aria-hidden="true" />
          <p className="message-card__body reveal-item">{data.message}</p>
          <div className="message-card__signature reveal-item">
            <span className="micro-label micro-label--ivory">Always yours</span>
            <span className="message-card__signer">{data.giverName}</span>
          </div>
        </article>
      </section>

      {/* =================================================================
          STAGE 4 — OPTIONAL PHOTO MOMENT (Gold Frame)
          ================================================================= */}
      {data.includePhotoFrame && (
        <section ref={photoSectionRef} className="photo-section" aria-label="Keepsake frame">
          <span className="micro-label">Keepsake</span>
          <GoldFrame
            initials={initials}
            giverName={data.giverName}
            receiverName={data.receiverName}
            photoUrl={data.photoUrl}
          />
        </section>
      )}

      {/* =================================================================
          STAGE 5 — FINALE
          ================================================================= */}
      <section ref={finaleSectionRef} className="finale-section" aria-label="Finale">
        <div className="finale-content">
          <span className="micro-label reveal-item">Valentine Week &middot; 01/08</span>
          <h2 className="finale-names reveal-item">
            {data.receiverName}
            <span className="serif-italic">&amp;</span>
            {data.giverName}
          </h2>
          <span className="hairline-rule hairline-rule--short reveal-item" aria-hidden="true" />
          {data.mode === 'journey' && (
            <p className="finale-tomorrow reveal-item">
              Tomorrow, another day opens.
            </p>
          )}
          <div className="finale-actions reveal-item">
            <button type="button" className="editorial-action" onClick={handleReplayClick}>
              Replay
            </button>
            <button type="button" className="editorial-action" onClick={onOpenCreator}>
              Personalise
            </button>
          </div>
        </div>

        <footer className="finale-footer">
          <span className="micro-label micro-label--ivory">Crafted privately by AquiraCraft</span>
          <a href="mailto:aquiracraft@gmail.com">aquiracraft@gmail.com</a>
        </footer>
      </section>
    </div>
  );
}
