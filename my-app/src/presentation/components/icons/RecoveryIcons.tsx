import { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

/**
 * Glowing holographic envelope illustration with cyan orbital rings for Verify Email.
 */
export function GlowingEnvelopeIllustration(props: IconProps) {
  return (
    <svg
      viewBox="0 0 260 156"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="envBodyGrad" x1="72" y1="28" x2="188" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1de7f8" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#0996d4" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#06599c" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="envBorderGrad" x1="72" y1="28" x2="188" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6cf5ff" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>
        <radialGradient id="envPlatformGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#35f1ff" stopOpacity="0.55" />
          <stop offset="65%" stopColor="#08b6d9" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#08b6d9" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Bottom glow platform */}
      <ellipse cx="130" cy="128" rx="92" ry="18" fill="url(#envPlatformGlow)" />
      <ellipse
        cx="130"
        cy="127"
        rx="74"
        ry="11.5"
        stroke="#3be9f8"
        strokeWidth="1.6"
        strokeOpacity="0.72"
      />
      <ellipse
        cx="130"
        cy="127"
        rx="54"
        ry="7"
        stroke="#7ff7ff"
        strokeWidth="1.1"
        strokeOpacity="0.48"
      />

      {/* Orbital cyan rings */}
      <ellipse
        cx="130"
        cy="74"
        rx="114"
        ry="32"
        stroke="#36e6f6"
        strokeWidth="1.2"
        strokeOpacity="0.34"
        strokeDasharray="160 18 44 14"
      />
      <ellipse
        cx="130"
        cy="82"
        rx="102"
        ry="25"
        stroke="#48efff"
        strokeWidth="1.25"
        strokeOpacity="0.46"
        strokeDasharray="120 22 68 18"
      />

      {/* Glowing Envelope */}
      <rect
        x="72"
        y="30"
        width="116"
        height="82"
        rx="14"
        fill="url(#envBodyGrad)"
        stroke="url(#envBorderGrad)"
        strokeWidth="2.8"
      />
      <path
        d="M78 39L124.2 74.6C127.6 77.2 132.4 77.2 135.8 74.6L182 39"
        stroke="#7ff7ff"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M80 103L111 73"
        stroke="#3ce7f7"
        strokeWidth="1.6"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
      <path
        d="M180 103L149 73"
        stroke="#3ce7f7"
        strokeWidth="1.6"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />

      {/* Subtle spark dots */}
      <circle cx="42" cy="48" r="1.8" fill="#6bf4ff" opacity="0.75" />
      <circle cx="218" cy="54" r="1.6" fill="#6bf4ff" opacity="0.7" />
      <circle cx="204" cy="108" r="1.5" fill="#6bf4ff" opacity="0.6" />
    </svg>
  );
}

/**
 * Glowing holographic shield with padlock illustration for Reset Password.
 */
export function GlowingShieldLockIllustration(props: IconProps) {
  return (
    <svg
      viewBox="0 0 260 166"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="shieldBodyGrad" x1="86" y1="18" x2="174" y2="142" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2de8fa" stopOpacity="0.52" />
          <stop offset="55%" stopColor="#0b8ad1" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#074d8c" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id="shieldStrokeGrad" x1="86" y1="18" x2="174" y2="142" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8af9ff" />
          <stop offset="100%" stopColor="#14b8e6" />
        </linearGradient>
        <radialGradient id="shieldPlatformGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#35f1ff" stopOpacity="0.58" />
          <stop offset="65%" stopColor="#08b6d9" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#08b6d9" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Bottom platform */}
      <ellipse cx="130" cy="142" rx="92" ry="16" fill="url(#shieldPlatformGlow)" />
      <ellipse
        cx="130"
        cy="141"
        rx="74"
        ry="10.5"
        stroke="#3be9f8"
        strokeWidth="1.5"
        strokeOpacity="0.72"
      />

      {/* Orbital rings */}
      <ellipse
        cx="130"
        cy="78"
        rx="112"
        ry="32"
        stroke="#48efff"
        strokeWidth="1.2"
        strokeOpacity="0.34"
        strokeDasharray="150 18 52 16"
      />
      <ellipse
        cx="130"
        cy="88"
        rx="98"
        ry="25"
        stroke="#5df2ff"
        strokeWidth="1.25"
        strokeOpacity="0.46"
        strokeDasharray="115 20 68 18"
      />

      {/* Outer and inner shield */}
      <path
        d="M130 16L179 34V74.5C179 107.5 157.8 131.6 130 142C102.2 131.6 81 107.5 81 74.5V34L130 16Z"
        fill="url(#shieldBodyGrad)"
        stroke="url(#shieldStrokeGrad)"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M130 25L170 39.8V74C170 101.8 152.5 122.4 130 131.4C107.5 122.4 90 101.8 90 74V39.8L130 25Z"
        stroke="#7ef8ff"
        strokeWidth="1.15"
        strokeOpacity="0.42"
        strokeLinejoin="round"
      />

      {/* Centered white padlock */}
      <path
        d="M118.5 72.5V64.5C118.5 58.1 123.6 53 130 53C136.4 53 141.5 58.1 141.5 64.5V72.5"
        stroke="#E9FAFF"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <rect x="111.5" y="71.5" width="37" height="31" rx="7" fill="#EBFBFF" />
      <circle cx="130" cy="84" r="3.4" fill="#0B79B8" />
      <path d="M130 86.5V93.5" stroke="#0B79B8" strokeWidth="2.8" strokeLinecap="round" />

      <circle cx="44" cy="46" r="1.8" fill="#6bf4ff" opacity="0.72" />
      <circle cx="216" cy="52" r="1.6" fill="#6bf4ff" opacity="0.68" />
    </svg>
  );
}

/**
 * Envelope with verification check badge used at the top of the Verify Email card.
 */
export function EnvelopeCheckBadgeIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <circle cx="32" cy="32" r="32" fill="url(#cardBadgeBg)" />
      <defs>
        <linearGradient id="cardBadgeBg" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c7f6fb" />
          <stop offset="100%" stopColor="#a7ecf6" />
        </linearGradient>
      </defs>
      <rect x="16" y="21" width="30" height="22" rx="4" fill="#056696" />
      <path
        d="M18 24L31 33.5L44 24"
        stroke="#BCEEF7"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="40" r="9.5" fill="#0A82AF" stroke="#B7F1F9" strokeWidth="2" />
      <path
        d="M40 40L42.8 42.8L48.2 37.2"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Lock badge used at the top of the Reset Password card.
 */
export function LockCircleBadgeIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="lockBadgeBg" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c7f6fb" />
          <stop offset="100%" stopColor="#a7ecf6" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="32" fill="url(#lockBadgeBg)" />
      <path
        d="M25.5 29V24.5C25.5 20.9 28.4 18 32 18C35.6 18 38.5 20.9 38.5 24.5V29"
        stroke="#065E8D"
        strokeWidth="3.1"
        strokeLinecap="round"
      />
      <rect x="20.5" y="28.5" width="23" height="18.5" rx="4.5" fill="#065E8D" />
      <circle cx="32" cy="36.2" r="2.1" fill="#BCEEF7" />
      <path d="M32 38V41.5" stroke="#BCEEF7" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function EditPencilIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M11.6 3.4L14.6 6.4M3.5 14.5L6.8 13.8L14.4 6.2C14.8 5.8 14.8 5.2 14.4 4.8L13.2 3.6C12.8 3.2 12.2 3.2 11.8 3.6L4.2 11.2L3.5 14.5Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M14.5 9A5.5 5.5 0 1 1 12.9 5.1"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M13.5 2.5V5.5H10.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M14 9H4M7.5 5L3.5 9L7.5 13"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LockFilledIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M8.5 10V7.5C8.5 5.57 10.07 4 12 4C13.93 4 15.5 5.57 15.5 7.5V10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect x="5.5" y="10" width="13" height="10" rx="2.5" fill="currentColor" />
      <circle cx="12" cy="14.5" r="1.3" fill="#072242" />
      <path d="M12 15.5V17.3" stroke="#072242" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function HeartPulseOutlineIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 26 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M13 21.2C13 21.2 3.5 15.1 3.5 8.6C3.5 5.3 6 3 9 3C10.9 3 12.4 3.9 13 5.2C13.6 3.9 15.1 3 17 3C20 3 22.5 5.3 22.5 8.6C22.5 15.1 13 21.2 13 21.2Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M6.2 11.4H9.8L11.2 8.2L13.1 14.3L14.9 9.5L16.1 11.4H19.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CheckCircleIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <circle cx="9" cy="9" r="8" fill="currentColor" />
      <path
        d="M5.6 9.2L7.9 11.5L12.6 6.7"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SuccessCheckCircleIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="successRingGrad" x1="8" y1="8" x2="72" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="38" fill="#E6FAF6" stroke="#A7F3D0" strokeWidth="2" />
      <circle cx="40" cy="40" r="28" fill="url(#successRingGrad)" />
      <path
        d="M28 40.5L36 48.5L52.5 31.5"
        stroke="#FFFFFF"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
