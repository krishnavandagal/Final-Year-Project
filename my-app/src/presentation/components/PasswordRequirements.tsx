import { PasswordRequirementCheck } from "@/domain/value-objects/PasswordPolicy";
import { CheckCircleIcon } from "@/presentation/components/icons/RecoveryIcons";
import styles from "@/presentation/styles/recovery.module.css";

interface PasswordRequirementsProps {
  requirements: PasswordRequirementCheck[];
}

/**
 * Dynamic password strength checklist updating live as the user types.
 */
export function PasswordRequirements({ requirements }: PasswordRequirementsProps) {
  return (
    <div className={styles.requirementsPanel} aria-label="Password requirements">
      <p className={styles.requirementsHeading}>Password Requirements:</p>
      <ul className={styles.requirementsList}>
        {requirements.map((item) => (
          <li
            key={item.id}
            className={`${styles.requirementItem} ${
              item.met ? styles.requirementItemMet : styles.requirementItemPending
            }`}
          >
            {item.met ? (
              <CheckCircleIcon className={styles.requirementIconMet} />
            ) : (
              <span className={styles.requirementDot} aria-hidden="true" />
            )}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
