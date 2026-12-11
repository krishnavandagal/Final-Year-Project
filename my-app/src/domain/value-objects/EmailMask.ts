const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates basic email syntax without external dependencies.
 */
export function isValidEmailAddress(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

/**
 * Dynamically masks an email address for safe UI display (e.g., "r*****e@gmail.com").
 */
export function maskEmailAddress(rawEmail: string): string {
  const email = rawEmail.trim();
  const atIndex = email.indexOf("@");
  if (atIndex <= 0) {
    return "";
  }

  const localPart = email.slice(0, atIndex);
  const domainPart = email.slice(atIndex + 1);
  if (!domainPart) {
    return "";
  }

  if (localPart.length === 1) {
    return `${localPart}*@${domainPart}`;
  }

  if (localPart.length === 2) {
    return `${localPart[0]}*@${domainPart}`;
  }

  const maskCount = Math.min(Math.max(localPart.length - 2, 3), 5);
  return `${localPart[0]}${"*".repeat(maskCount)}${localPart[localPart.length - 1]}@${domainPart}`;
}
