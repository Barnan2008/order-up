import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ChefHat,
  ClipboardCheck,
  CloudRain,
  Flame,
  MessageSquareText,
  Users,
} from 'lucide-react';
import useFocusTrap from '../hooks/useFocusTrap';

const TICKETS = [
  {
    id: 'track',
    number: '01',
    icon: ClipboardCheck,
    text: 'Track every task from To Do to Served.',
    tone: 'orange',
  },
  {
    id: 'chefs',
    number: '02',
    icon: Users,
    text: 'See who is cooking what and who is overloaded.',
    tone: 'amber',
  },
  {
    id: 'overdue',
    number: '03',
    icon: AlertCircle,
    text: 'Catch overdue orders before they are forgotten.',
    tone: 'red',
  },
  {
    id: 'chat',
    number: '04',
    icon: MessageSquareText,
    text: 'Turn group chat messages into orders you approve.',
    tone: 'orange',
  },
  {
    id: 'weather',
    number: '05',
    icon: CloudRain,
    text: 'Get rain warnings for outdoor events.',
    tone: 'blue',
  },
];

export default function WelcomeScreen({ onEnter }) {
  const containerRef = useRef(null);
  const ctaRef = useRef(null);
  const exitTimerRef = useRef(null);
  const [isExiting, setIsExiting] = useState(false);

  useFocusTrap(containerRef, true);

  const handleExit = useCallback(() => {
    if (exitTimerRef.current !== null) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onEnter();
      return;
    }

    setIsExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      onEnter();
    }, 620);
  }, [onEnter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      ctaRef.current?.focus();
    }, 20);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleExit();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleExit]);

  return (
    <div
      className={`welcome-overlay ${isExiting ? 'is-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-heading"
    >
      <div className="welcome-stage" ref={containerRef}>
        <header className="welcome-hero">
          <div className="welcome-logo-wrap" aria-hidden="true">
            <span className="welcome-logo-ring" />
            <div className="welcome-logo">
              <ChefHat size={29} strokeWidth={2.1} />
            </div>
          </div>

          <h1 id="welcome-heading" className="welcome-heading">
            <span className="welcome-heading-lead">Welcome to</span>{' '}
            <span className="welcome-heading-brand">
              ORDER <span className="welcome-heading-accent">UP</span>
            </span>
          </h1>

          <div className="welcome-tagline-wrap">
            <span className="welcome-tagline-rule left" aria-hidden="true" />
            <p className="welcome-tagline">Your team. Your kitchen.</p>
            <span className="welcome-tagline-rule right" aria-hidden="true" />
          </div>
        </header>

        <div className="pass-rail-section" aria-label="ORDER UP highlights">
          <div className="pass-rail" aria-hidden="true">
            <span className="pass-rail-rivet left" />
            <span className="pass-rail-rivet right" />
          </div>

          <ul className="pass-tickets-row">
            {TICKETS.map(({ id, number, icon: Icon, text, tone }, index) => (
              <li
                key={id}
                className={`pass-ticket-wrap ticket-${index + 1}`}
              >
                <div className="pass-ticket">
                  <span className="ticket-clip" aria-hidden="true" />
                  <div className="pass-ticket-top">
                    <span className="pass-ticket-num tabular-nums">
                      #{number}
                    </span>
                    <span
                      className={`pass-ticket-icon ${tone}`}
                      aria-hidden="true"
                    >
                      <Icon size={16} strokeWidth={2.2} />
                    </span>
                  </div>
                  <hr className="pass-ticket-rule" aria-hidden="true" />
                  <p className="pass-ticket-text">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="welcome-cta-wrap">
          <div className="welcome-cta-fire-wrap">
            <span className="welcome-cta-fire-aura" aria-hidden="true" />
            <svg
              className="welcome-cta-flames"
              viewBox="0 0 420 110"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="flameOuterGrad" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#e62500" />
                  <stop offset="48%" stopColor="#ff570d" />
                  <stop offset="100%" stopColor="#ff9a1c" />
                </linearGradient>
                <linearGradient id="flameInnerGrad" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#ff6a00" />
                  <stop offset="55%" stopColor="#ffae19" />
                  <stop offset="100%" stopColor="#ffe169" />
                </linearGradient>
                <linearGradient id="flameWispGrad" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#ff4d00" />
                  <stop offset="100%" stopColor="#ffc845" />
                </linearGradient>
              </defs>

              {/* Outer sweeping flame crest wrapping shoulders */}
              <path
                className="flame-layer-outer"
                fill="url(#flameOuterGrad)"
                d="M12,110
                   C4,98 2,86 6,74
                   C11,83 18,86 22,74
                   C25,62 21,50 28,40
                   C31,52 38,57 44,48
                   C49,40 46,27 56,18
                   C60,30 68,36 74,47
                   C78,54 81,56 85,48
                   C90,37 95,24 108,16
                   C107,30 114,42 124,49
                   C129,52 134,47 137,39
                   C142,27 146,13 158,6
                   C157,21 168,32 178,42
                   C184,48 189,45 193,37
                   C198,27 205,19 216,14
                   C213,27 221,39 231,45
                   C238,49 243,43 247,34
                   C253,21 259,9 271,4
                   C271,19 279,32 288,41
                   C294,47 300,46 305,36
                   C311,24 318,16 330,12
                   C327,26 335,38 345,45
                   C351,49 356,46 361,37
                   C366,27 371,20 379,16
                   C378,30 385,44 394,54
                   C398,48 403,44 408,40
                   C408,54 404,67 409,79
                   C412,73 416,71 418,68
                   C420,82 416,96 408,110 Z"
              />

              {/* Inner golden-amber flame licks */}
              <path
                className="flame-layer-inner"
                fill="url(#flameInnerGrad)"
                d="M36,110
                   C32,96 34,82 42,72
                   C46,81 52,82 56,74
                   C62,62 66,46 76,38
                   C78,51 86,60 95,66
                   C101,70 106,65 110,56
                   C116,44 123,33 135,28
                   C134,42 143,53 153,60
                   C160,64 166,58 171,48
                   C178,35 186,25 198,21
                   C196,35 205,47 215,54
                   C222,59 229,56 234,46
                   C240,34 248,26 259,23
                   C258,36 266,48 276,55
                   C283,60 290,56 295,47
                   C302,35 310,27 321,25
                   C319,39 327,51 336,58
                   C343,63 349,60 354,52
                   C360,42 367,36 376,34
                   C375,49 381,64 388,76
                   C391,82 390,98 384,110 Z"
              />

              {/* Floating detached flame wisps */}
              <path
                className="flame-wisp flame-wisp-1"
                fill="url(#flameWispGrad)"
                d="M34,34 C29,24 30,14 38,6 C37,16 42,23 41,31 C40,35 36,37 34,34 Z"
              />
              <path
                className="flame-wisp flame-wisp-2"
                fill="url(#flameWispGrad)"
                d="M128,26 C126,16 130,6 139,1 C138,11 143,18 139,25 C136,29 130,30 128,26 Z"
              />
              <path
                className="flame-wisp flame-wisp-3"
                fill="url(#flameWispGrad)"
                d="M226,24 C224,15 227,6 235,2 C236,11 241,17 236,24 C233,28 228,28 226,24 Z"
              />
              <path
                className="flame-wisp flame-wisp-4"
                fill="url(#flameWispGrad)"
                d="M352,29 C350,20 353,12 361,6 C362,15 367,22 362,28 C359,32 354,32 352,29 Z"
              />
            </svg>
            <button
              ref={ctaRef}
              type="button"
              className="btn-primary welcome-cta"
              onClick={handleExit}
            >
              <Flame size={18} className="welcome-cta-flame" aria-hidden="true" />
              <span>Let&apos;s dive into the kitchen dashboard</span>
              <ArrowRight
                size={18}
                className="welcome-cta-arrow"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
