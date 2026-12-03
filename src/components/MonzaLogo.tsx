const MONZA_TRACK_PATH =
  'M 28 52 L 88 52 L 91 49 L 94 52 L 99 50 C 111 45 112 27 98 20 L 76 14 L 72 11 L 68 15 L 62 14 C 53 10 44 11 41 16 L 38 22 C 36 25 38 28 42 29 L 26 34 L 22 31 L 18 35 L 14 35 C 7 38 7 52 28 52 Z';

/**
 * Logo minimalista con el trazado de Monza y un punto blanco recorriendo la vuelta.
 */
export function MonzaLogo() {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <svg
      viewBox="0 0 120 64"
      aria-hidden="true"
      className="w-[70px] h-[38px] sm:w-[80px] sm:h-[42px] overflow-visible"
    >
      {/* Halo sutil de pista */}
      <path
        d={MONZA_TRACK_PATH}
        fill="none"
        stroke="rgba(255, 255, 255, 0.14)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Trazado principal */}
      <path
        d={MONZA_TRACK_PATH}
        fill="none"
        stroke="rgba(255, 255, 255, 0.55)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Marca discreta de meta */}
      <line
        x1="58"
        y1="49"
        x2="58"
        y2="55"
        stroke="rgba(255, 255, 255, 0.45)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {prefersReducedMotion ? (
        <circle cx="58" cy="52" r="2.3" fill="#FFFFFF" />
      ) : (
        <>
          <circle r="4.5" fill="rgba(255, 255, 255, 0.25)">
            <animateMotion
              dur="8s"
              repeatCount="indefinite"
              path={MONZA_TRACK_PATH}
            />
          </circle>
          <circle r="2.2" fill="#FFFFFF">
            <animateMotion
              dur="8s"
              repeatCount="indefinite"
              path={MONZA_TRACK_PATH}
            />
          </circle>
        </>
      )}
    </svg>
  );
}
