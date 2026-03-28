export const CALENDLY_URL = "https://calendly.com/your-name";
export const LINKEDIN_URL = "https://www.linkedin.com/in/your-profile/";

export const HIGH_FIT_THRESHOLD = 70;
export const SESSION_QUESTION_LIMIT = 20;
export const SESSION_WARNING_AT = 15;

export function isHighFit(score: number): boolean {
  return score >= HIGH_FIT_THRESHOLD;
}

export function getCTAUrl(score: number): string {
  return isHighFit(score) ? CALENDLY_URL : LINKEDIN_URL;
}

export function getCTALabel(score: number): string {
  return isHighFit(score)
    ? "Schedule a Call"
    : "Connect on LinkedIn";
}
