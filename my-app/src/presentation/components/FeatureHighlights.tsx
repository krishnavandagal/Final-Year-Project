import { ReactNode } from "react";
import {
  DatabaseIcon,
  RobotIcon,
  ShieldCheckFeatureIcon,
} from "@/presentation/components/icons/MediEdgeIcons";
import styles from "@/presentation/styles/login.module.css";

interface FeatureItem {
  id: string;
  lines: string[];
  icon: ReactNode;
  variant: "outline" | "filled";
}

const FEATURE_ITEMS: FeatureItem[] = [
  {
    id: "ai-assistance",
    lines: ["AI-Powered", "Assistance"],
    icon: <RobotIcon className={styles.featureSvg} />,
    variant: "outline",
  },
  {
    id: "secure-access",
    lines: ["Secure Access"],
    icon: <ShieldCheckFeatureIcon className={styles.featureSvg} />,
    variant: "filled",
  },
  {
    id: "offline-intelligence",
    lines: ["Offline", "Intelligence"],
    icon: <DatabaseIcon className={styles.featureSvg} />,
    variant: "outline",
  },
];

/**
 * Displays the three core platform highlights along the bottom-left hero area.
 */
export function FeatureHighlights() {
  return (
    <ul className={styles.featureList} aria-label="Key platform capabilities">
      {FEATURE_ITEMS.map((item, index) => (
        <li key={item.id} className={styles.featureListItem}>
          {index > 0 && <span className={styles.featureDivider} aria-hidden="true" />}
          <div className={styles.featureItem}>
            <div
              className={`${styles.featureIconCircle} ${
                item.variant === "filled" ? styles.featureIconCircleAccent : ""
              }`}
            >
              {item.icon}
            </div>
            <span className={styles.featureLabel}>
              {item.lines.map((line) => (
                <span key={line} className={styles.featureLabelLine}>
                  {line}
                </span>
              ))}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
