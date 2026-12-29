"use client";

import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Crown,
  Gift,
  Heart,
  Lock,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

const SLIDE_DURATION_MS = 11_000;

interface LoveSlide {
  id: string;
  roman: string;
  chapter: string;
  icon: typeof Heart;
  quote: ReactNode;
  subtitle: string;
  isScript?: boolean;
}

const SLIDES: LoveSlide[] = [
  {
    id: "forever",
    roman: "I",
    chapter: "Mon serment",
    icon: Heart,
    quote: "I love you forever",
    subtitle:
      "Hier, aujourd'hui, demain… et à chaque battement de mon cœur.",
    isScript: true,
  },
  {
    id: "cadeau",
    roman: "II",
    chapter: "Mon cadeau d'amour",
    icon: Gift,
    quote: (
      <>
        Je ne peux pas te donner la vie que tu mérites,
        <br />
        <span className="queen-accent-text">
          mais je peux te faire ce cadeau d&apos;amour.
        </span>
      </>
    ),
    subtitle:
      "Rien n'est trop beau pour toi ; j'espère que ces mots te feront sourire.",
  },
  {
    id: "bonne-annee",
    roman: "III",
    chapter: "Pour la nouvelle année",
    icon: Sparkles,
    quote: (
      <>
        Bonne année, <span className="queen-accent-text">ma reine</span>&nbsp;!
      </>
    ),
    subtitle:
      "Que cette année t'apporte tout le bonheur, l'amour et la magie que tu mérites.",
  },
  {
    id: "refuge",
    roman: "IV",
    chapter: "Notre refuge",
    icon: Heart,
    quote: (
      <>
        À chaque fois que tu seras triste ou seule, viens ici sur cette page, et
        tu sauras que <span className="queen-accent-text">moi, au moins, je t&apos;aime.</span>
      </>
    ),
    subtitle:
      "Même au plus loin de toi, ce petit coin reste à toi, pour toujours.",
  },
];

function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface PetalSpec {
  id: string;
  left: number;
  size: number;
  fallDuration: number;
  fallDelay: number;
  swayDuration: number;
  swayDelay: number;
  swayDistance: number;
  spinDuration: number;
  spinDelay: number;
  variant: number;
  opacity: number;
  blur: number;
}

function buildPetals(seed: number, count: number, prefix: string, nearLayer: boolean): PetalSpec[] {
  const rand = createSeededRandom(seed);
  return Array.from({ length: count }, (_, index) => ({
    id: `${prefix}-${index}`,
    left: rand() * 100,
    size: nearLayer ? 26 + rand() * 30 : 12 + rand() * 20,
    fallDuration: nearLayer ? 15 + rand() * 10 : 18 + rand() * 14,
    fallDelay: -rand() * 30,
    swayDuration: 3.2 + rand() * 3.4,
    swayDelay: -rand() * 6,
    swayDistance: 24 + rand() * 54,
    spinDuration: 7 + rand() * 9,
    spinDelay: -rand() * 8,
    variant: Math.floor(rand() * 3),
    opacity: nearLayer ? 0.55 + rand() * 0.3 : 0.45 + rand() * 0.4,
    blur: nearLayer ? 1.4 : 0,
  }));
}

const BACK_PETALS = buildPetals(202601, 26, "back", false);
const FRONT_PETALS = buildPetals(202602, 12, "front", true);

const BOKEH_LIGHTS = (() => {
  const rand = createSeededRandom(202603);
  return Array.from({ length: 22 }, (_, index) => ({
    id: `bokeh-${index}`,
    left: rand() * 100,
    top: rand() * 100,
    size: 28 + rand() * 96,
    duration: 9 + rand() * 12,
    delay: -rand() * 15,
  }));
})();

const GOLD_SPARKLES = (() => {
  const rand = createSeededRandom(202604);
  return Array.from({ length: 38 }, (_, index) => ({
    id: `sparkle-${index}`,
    left: rand() * 100,
    top: rand() * 100,
    size: 2 + rand() * 3.5,
    duration: 2.4 + rand() * 3.5,
    delay: -rand() * 6,
  }));
})();

const PETAL_GRADIENTS = [
  ["#ffd1dc", "#f4729b", "#c2285c"],
  ["#ffe4ec", "#fb8fab", "#d94b79"],
  ["#ffb3c6", "#e0457b", "#9d174d"],
];

function RosePetal({
  id,
  variant,
  size,
}: {
  id: string;
  variant: number;
  size: number;
}) {
  const gradId = `grad-${id}`;
  const sheenId = `sheen-${id}`;
  const [c1, c2, c3] = PETAL_GRADIENTS[variant % PETAL_GRADIENTS.length];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 108"
      fill="none"
      aria-hidden="true"
      style={{ display: "block", overflow: "visible" }}
    >
      <defs>
        <linearGradient id={gradId} x1="18" y1="8" x2="86" y2="102" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={c1} />
          <stop offset="48%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
        <radialGradient id={sheenId} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(36 30) rotate(55) scale(42 30)">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M50 7C74 -1 103 20 99 54C96 82 75 103 51 99C48 98 47 96 50 93C53 96 52 98 49 99C25 103 4 82 1 54C-3 20 26 -1 50 7Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M50 7C74 -1 103 20 99 54C96 82 75 103 51 99C48 98 47 96 50 93C53 96 52 98 49 99C25 103 4 82 1 54C-3 20 26 -1 50 7Z"
        fill={`url(#${sheenId})`}
      />
      <path
        d="M50 10C49 34 49 62 50 91"
        stroke="#ffffff"
        strokeOpacity="0.28"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface BurstParticle {
  id: number;
  kind: "petal" | "heart";
  left: number;
  size: number;
  delay: number;
  duration: number;
  drift: number;
  variant: number;
}

export function MaReineExperience() {
  const [{ index: activeIndex, progress }, setSlideshow] = useState({
    index: 0,
    progress: 0,
  });
  const [isPlaying, setIsPlaying] = useState(true);
  const [bursts, setBursts] = useState<BurstParticle[]>([]);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const burstIdRef = useRef(0);
  const touchStartXRef = useRef<number | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const goTo = useCallback((index: number) => {
    const total = SLIDES.length;
    setSlideshow({
      index: ((index % total) + total) % total,
      progress: 0,
    });
  }, []);

  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  // Lecture automatique avec progression fluide et pause exacte
  useEffect(() => {
    if (!isPlaying) return;
    let frameId = 0;
    let lastTime: number | null = null;

    const tick = (now: number) => {
      if (lastTime === null) lastTime = now;
      const delta = now - lastTime;
      lastTime = now;

      if (document.visibilityState === "visible") {
        setSlideshow((prev) => {
          const nextProgress = prev.progress + delta / SLIDE_DURATION_MS;
          if (nextProgress >= 1) {
            return { index: (prev.index + 1) % SLIDES.length, progress: 0 };
          }
          return { index: prev.index, progress: nextProgress };
        });
      }
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying, activeIndex]);

  // Navigation clavier (←, →, Espace)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      } else if (event.key === " ") {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName;
        if (tag === "BUTTON" || tag === "A" || tag === "INPUT" || tag === "TEXTAREA") {
          return;
        }
        event.preventDefault();
        setIsPlaying((playing) => !playing);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  // Empêche le défilement de la page admin derrière l'expérience plein écran
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const releaseLoveBurst = () => {
    const nowId = burstIdRef.current;
    burstIdRef.current += 100;

    const fresh: BurstParticle[] = Array.from({ length: 44 }, (_, i) => ({
      id: nowId + i,
      kind: i % 4 === 0 ? "heart" : "petal",
      left: Math.random() * 94 + 2,
      size: 16 + Math.random() * 26,
      delay: Math.random() * 0.9,
      duration: 4.2 + Math.random() * 2.8,
      drift: (Math.random() - 0.5) * 180,
      variant: i % 3,
    }));

    setBursts((prev) => [...prev, ...fresh]);

    window.setTimeout(() => {
      const ids = new Set(fresh.map((p) => p.id));
      setBursts((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 8500);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 4, y: px * 5 });
  };

  const currentSlide = SLIDES[activeIndex];
  const ChapterIcon = currentSlide.icon;

  return (
    <div className="queen-viewport register-shell">
      {/* Ambiances lumineuses et orbes hérités de register, version glamour */}
      <div className="register-orb register-orb-one queen-orb" />
      <div className="register-orb register-orb-two queen-orb" />
      <div className="register-orb register-orb-three queen-orb" />
      <div className="queen-aurora" aria-hidden="true" />
      <div className="queen-rays" aria-hidden="true" />

      {/* Lumières bokeh dorées et poussière d'étoiles */}
      <div className="queen-bokeh-layer" aria-hidden="true">
        {BOKEH_LIGHTS.map((b) => (
          <span
            key={b.id}
            className="queen-bokeh"
            style={
              {
                left: `${b.left}%`,
                top: `${b.top}%`,
                width: `${b.size}px`,
                height: `${b.size}px`,
                "--bokeh-duration": `${b.duration}s`,
                "--bokeh-delay": `${b.delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="queen-sparkle-layer" aria-hidden="true">
        {GOLD_SPARKLES.map((s) => (
          <span
            key={s.id}
            className="queen-sparkle"
            style={
              {
                left: `${s.left}%`,
                top: `${s.top}%`,
                width: `${s.size}px`,
                height: `${s.size}px`,
                "--sparkle-duration": `${s.duration}s`,
                "--sparkle-delay": `${s.delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Pluie de pétales de rose en arrière-plan (profondeur de champ) */}
      <div className="queen-petal-layer queen-petal-layer-back" aria-hidden="true">
        {BACK_PETALS.map((p) => (
          <div
            key={p.id}
            className="queen-petal-fall"
            style={
              {
                left: `${p.left}%`,
                "--fall-duration": `${p.fallDuration}s`,
                "--fall-delay": `${p.fallDelay}s`,
                "--petal-opacity": p.opacity,
                "--petal-blur": `${p.blur}px`,
              } as CSSProperties
            }
          >
            <div
              className="queen-petal-sway"
              style={
                {
                  "--sway-duration": `${p.swayDuration}s`,
                  "--sway-delay": `${p.swayDelay}s`,
                  "--sway-distance": `${p.swayDistance}px`,
                } as CSSProperties
              }
            >
              <div
                className="queen-petal-spin"
                style={
                  {
                    "--spin-duration": `${p.spinDuration}s`,
                    "--spin-delay": `${p.spinDelay}s`,
                  } as CSSProperties
                }
              >
                <RosePetal id={p.id} variant={p.variant} size={p.size} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Boutons flottants haut de page */}
      <div className="queen-topbar">
        <Link href="/admin/dashboard" className="queen-back-link">
          <ArrowLeft size={16} />
          <span>Espace admin</span>
        </Link>
        <span className="queen-private-badge">
          <Lock size={13} />
          <span>Un coin rien qu&apos;à toi</span>
        </span>
      </div>

      {/* Carte principale façon diapositive */}
      <main className="queen-stage">
        <div
          ref={cardRef}
          className="queen-card-shell"
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          onTouchStart={(event) => {
            touchStartXRef.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const startX = touchStartXRef.current;
            const endX = event.changedTouches[0]?.clientX;
            touchStartXRef.current = null;
            if (startX === null || endX === undefined) return;
            const delta = endX - startX;
            if (Math.abs(delta) > 55) {
              if (delta < 0) goNext();
              else goPrev();
            }
          }}
        >
          <div
            className="queen-card"
            style={
              {
                transform: `perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              } as CSSProperties
            }
          >
            <span className="queen-corner queen-corner-tl" aria-hidden="true" />
            <span className="queen-corner queen-corner-tr" aria-hidden="true" />
            <span className="queen-corner queen-corner-bl" aria-hidden="true" />
            <span className="queen-corner queen-corner-br" aria-hidden="true" />

            <header className="queen-card-header">
              <div className="queen-crest" aria-hidden="true">
                <span className="queen-crest-ring">
                  <Crown size={26} strokeWidth={1.6} />
                </span>
              </div>
              <p className="queen-eyebrow">Pour ma reine</p>
              <div className="queen-divider" aria-hidden="true">
                <span />
                <Heart size={11} fill="currentColor" />
                <span />
              </div>
            </header>

            <section
              className="queen-slideshow"
              role="region"
              aria-roledescription="diaporama"
              aria-label="Messages d'amour pour ma reine"
              aria-live="polite"
            >
              <div key={`chapter-${currentSlide.id}`} className="queen-chapter-pill">
                <ChapterIcon size={14} strokeWidth={1.9} />
                <span>{currentSlide.chapter}</span>
                <em>{currentSlide.roman}</em>
              </div>

              <div key={`quote-${currentSlide.id}`} className="queen-quote-stage">
                <blockquote
                  className={`queen-quote${currentSlide.isScript ? " queen-quote-script" : ""}`}
                >
                  {currentSlide.quote}
                </blockquote>
                <p className="queen-subtitle">{currentSlide.subtitle}</p>
              </div>
            </section>

            {/* Barres de progression / sélecteur de diapositives */}
            <div className="queen-slide-dots" role="tablist" aria-label="Choisir un message">
              {SLIDES.map((slide, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Message ${slide.roman} : ${slide.chapter}`}
                    onClick={() => goTo(index)}
                    className={`queen-dot${isActive ? " queen-dot-active" : ""}`}
                  >
                    <span className="queen-dot-numeral">{slide.roman}</span>
                    <span className="queen-dot-track" aria-hidden="true">
                      <span
                        className="queen-dot-fill"
                        style={{
                          transform: `scaleX(${isActive ? progress : 0})`,
                        }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Contrôles du diaporama + bouton pluie de pétales */}
            <div className="queen-controls">
              <div className="queen-nav-group">
                <button
                  type="button"
                  onClick={goPrev}
                  className="queen-icon-btn"
                  aria-label="Message précédent"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((playing) => !playing)}
                  className="queen-icon-btn"
                  aria-label={isPlaying ? "Mettre en pause" : "Lire le diaporama"}
                >
                  {isPlaying ? <Pause size={17} /> : <Play size={17} />}
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="queen-icon-btn"
                  aria-label="Message suivant"
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              <button
                type="button"
                onClick={releaseLoveBurst}
                className="queen-magic-btn"
              >
                <Heart size={16} fill="currentColor" />
                <span>Pluie de pétales</span>
              </button>
            </div>

            <footer className="queen-card-footer">
              <span className="queen-hint">← → ou glisse le doigt pour feuilleter</span>
              <p className="queen-signature">Ton amour, pour toujours</p>
            </footer>
          </div>
        </div>
      </main>

      {/* Pétales au premier plan (passent devant la caméra, léger flou cinéma) */}
      <div className="queen-petal-layer queen-petal-layer-front" aria-hidden="true">
        {FRONT_PETALS.map((p) => (
          <div
            key={p.id}
            className="queen-petal-fall"
            style={
              {
                left: `${p.left}%`,
                "--fall-duration": `${p.fallDuration}s`,
                "--fall-delay": `${p.fallDelay}s`,
                "--petal-opacity": p.opacity,
                "--petal-blur": `${p.blur}px`,
              } as CSSProperties
            }
          >
            <div
              className="queen-petal-sway"
              style={
                {
                  "--sway-duration": `${p.swayDuration}s`,
                  "--sway-delay": `${p.swayDelay}s`,
                  "--sway-distance": `${p.swayDistance}px`,
                } as CSSProperties
              }
            >
              <div
                className="queen-petal-spin"
                style={
                  {
                    "--spin-duration": `${p.spinDuration}s`,
                    "--spin-delay": `${p.spinDelay}s`,
                  } as CSSProperties
                }
              >
                <RosePetal id={p.id} variant={p.variant} size={p.size} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pluie de pétales déclenchée au clic */}
      {bursts.length > 0 && (
        <div className="queen-burst-layer" aria-hidden="true">
          {bursts.map((p) => (
            <span
              key={p.id}
              className={`queen-burst-item${p.kind === "heart" ? " queen-burst-heart" : ""}`}
              style={
                {
                  left: `${p.left}%`,
                  "--burst-duration": `${p.duration}s`,
                  "--burst-delay": `${p.delay}s`,
                  "--burst-drift": `${p.drift}px`,
                } as CSSProperties
              }
            >
              {p.kind === "heart" ? (
                <Heart size={p.size} fill="#e94f87" color="#c9356b" />
              ) : (
                <RosePetal id={`burst-${p.id}`} variant={p.variant} size={p.size} />
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
