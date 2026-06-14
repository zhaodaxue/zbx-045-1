export interface SimilarCase {
  queueNumber: number;
  nicknameMasked: string;
  stationId: string;
  description: string;
}

export function hasCommonSubstring(a: string, b: string, minLength = 2): boolean {
  if (!a || !b) return false;
  const s1 = a.trim();
  const s2 = b.trim();
  if (s1.length < minLength || s2.length < minLength) return false;

  for (let i = 0; i <= s1.length - minLength; i++) {
    const substr = s1.slice(i, i + minLength);
    if (s2.includes(substr)) {
      return true;
    }
  }
  return false;
}

export function maskNickname(nickname: string): string {
  if (!nickname) return "*";
  const trimmed = nickname.trim();
  if (trimmed.length === 0) return "*";
  return trimmed[0] + "*";
}
