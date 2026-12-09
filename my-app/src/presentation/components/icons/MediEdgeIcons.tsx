import { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

/**
 * MediEdge AI glowing teal/cyan medical cross brand mark with diagonal pulse curve.
 */
export function MediEdgeLogoIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="mediedgeCrossGrad" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#35f1f7" />
          <stop offset="55%" stopColor="#08c8d8" />
          <stop offset="100%" stopColor="#0090b2" />
        </linearGradient>
      </defs>
      <path
        d="M19 6C19 4.89543 19.8954 4 21 4H27C28.1046 4 29 4.89543 29 6V19H42C43.1046 19 44 19.8954 44 21V27C44 28.1046 43.1046 29 42 29H29V42C29 43.1046 28.1046 44 27 44H21C19.8954 44 19 43.1046 19 42V29H6C4.89543 29 4 28.1046 4 27V21C4 19.8954 4.89543 19 6 19H19V6Z"
        fill="url(#mediedgeCrossGrad)"
      />
      <path
        d="M14 29.5C18.5 28.5 23.5 24 27 16.5C26 23.5 22.5 29.5 14 33.5"
        stroke="#06294b"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.72"
      />
      <path
        d="M22.5 16.5C24.5 21 28 24.5 34.5 26"
        stroke="#06294b"
        strokeWidth="1.9"
        strokeLinecap="round"
        opacity="0.65"
      />
    </svg>
  );
}

/**
 * Cute AI robot head icon for the "AI-Powered Assistance" highlight.
 */
export function RobotIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <line x1="14" y1="3.5" x2="14" y2="7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="14" cy="2.8" r="1.4" fill="currentColor" />
      <rect x="6" y="7" width="16" height="12.5" rx="4.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 11.5V15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M24 11.5V15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="10.8" cy="12.4" r="1.4" fill="currentColor" />
      <circle cx="17.2" cy="12.4" r="1.4" fill="currentColor" />
      <path d="M11.2 16.1C12.2 17 15.8 17 16.8 16.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9.5 22.5C10.5 20.8 17.5 20.8 18.5 22.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Teal/cyan shield with checkmark for the "Secure Access" highlight.
 */
export function ShieldCheckFeatureIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M14 3.5L22.5 6.8V13.4C22.5 18.8 18.9 23.1 14 24.8C9.1 23.1 5.5 18.8 5.5 13.4V6.8L14 3.5Z"
        fill="currentColor"
        fillOpacity="0.9"
      />
      <path
        d="M10.5 14.1L12.9 16.5L17.8 11.4"
        stroke="#062844"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Stacked database cylinder icon for the "Offline Intelligence" highlight.
 */
export function DatabaseIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <ellipse cx="14" cy="7.5" rx="7.5" ry="2.8" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6.5 7.5V19.5C6.5 21.05 9.86 22.3 14 22.3C18.14 22.3 21.5 21.05 21.5 19.5V7.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6.5 11.6C6.5 13.15 9.86 14.4 14 14.4C18.14 14.4 21.5 13.15 21.5 11.6" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6.5 15.6C6.5 17.15 9.86 18.4 14 18.4C18.14 18.4 21.5 17.15 21.5 15.6" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

/**
 * Medical heart with ECG pulse wave at the top of the login card.
 */
export function MedicalHeartPulseIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 56 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="heartPulseGrad" x1="8" y1="6" x2="48" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1bd3d8" />
          <stop offset="100%" stopColor="#0095b6" />
        </linearGradient>
      </defs>
      <path
        d="M28 45.5C28 45.5 6 32.3 6 16.8C6 9.8 11.5 4.5 18.2 4.5C22.4 4.5 26.1 6.7 28 10.1C29.9 6.7 33.6 4.5 37.8 4.5C44.5 4.5 50 9.8 50 16.8C50 32.3 28 45.5 28 45.5Z"
        fill="url(#heartPulseGrad)"
      />
      <path
        d="M11.5 23.5H19.5L22.6 15.8L26.8 30.2L31 18.6L33.7 23.5H44.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function UserOutlineIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <circle cx="10" cy="6.5" r="3.2" stroke="currentColor" strokeWidth="1.55" />
      <path
        d="M4 16.5C4.6 13.7 7 12.2 10 12.2C13 12.2 15.4 13.7 16 16.5"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LockOutlineIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <rect x="4" y="8.8" width="12" height="8.2" rx="2" stroke="currentColor" strokeWidth="1.55" />
      <path
        d="M6.8 8.8V6.3C6.8 4.4 8.2 3 10 3C11.8 3 13.2 4.4 13.2 6.3V8.8"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <circle cx="10" cy="12.9" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function EyeIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M2.2 10C3.8 6.8 6.7 5 10 5C13.3 5 16.2 6.8 17.8 10C16.2 13.2 13.3 15 10 15C6.7 15 3.8 13.2 2.2 10Z"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="2.3" stroke="currentColor" strokeWidth="1.55" />
    </svg>
  );
}

export function EyeOffIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M3.2 3.2L16.8 16.8"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <path
        d="M8.1 5.3C8.7 5.1 9.3 5 10 5C13.3 5 16.2 6.8 17.8 10C17.1 11.4 16.1 12.6 14.9 13.5"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <path
        d="M5.4 6.4C4.1 7.3 3 8.5 2.2 10C3.8 13.2 6.7 15 10 15C11.1 15 12.2 14.8 13.2 14.3"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <path
        d="M8.3 8.4C7.9 8.8 7.7 9.4 7.7 10C7.7 11.3 8.7 12.3 10 12.3C10.6 12.3 11.2 12.1 11.6 11.7"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M4 10H15.5M11.5 5.5L16 10L11.5 14.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ShieldCheckSolidIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M10 2L16.5 4.6V9.7C16.5 13.8 13.7 17.2 10 18.5C6.3 17.2 3.5 13.8 3.5 9.7V4.6L10 2Z"
        fill="currentColor"
      />
      <path
        d="M7.3 10.2L9.2 12.1L12.9 8.2"
        stroke="#FFFFFF"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
