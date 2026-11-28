/**
 * Compatibility scoring intentionally relies on partner preferences, age,
 * education, occupation, location, marital status, and lifestyle.
 * It NEVER uses sub-community / sub-caste or sensitive personal attributes to rank profiles.
 */
export function computeCompatibilityScore(viewerProfile, candidateProfile) {
  if (!viewerProfile || !candidateProfile) return 75;

  let score = 40; // Base compatibility baseline within community platform
  const prefs = viewerProfile.partnerPreferences || {};

  // 1. Age preference fit (up to 20 pts)
  const minAge = Number(prefs.minAge) || 21;
  const maxAge = Number(prefs.maxAge) || 35;
  if (candidateProfile.age >= minAge && candidateProfile.age <= maxAge) {
    score += 20;
  } else {
    const distance = Math.min(
      Math.abs(candidateProfile.age - minAge),
      Math.abs(candidateProfile.age - maxAge)
    );
    score += Math.max(0, 15 - distance * 3);
  }

  // 2. Location preference fit (up to 15 pts)
  const prefLoc = (prefs.preferredLocation || '').toLowerCase();
  const candCity = (candidateProfile.city || '').toLowerCase();
  const candState = (candidateProfile.state || '').toLowerCase();
  if (
    !prefLoc ||
    prefLoc.includes('any') ||
    prefLoc.includes('india') ||
    (candCity && prefLoc.includes(candCity)) ||
    (candState && prefLoc.includes(candState))
  ) {
    score += 15;
  } else if (viewerProfile.state && viewerProfile.state === candidateProfile.state) {
    score += 10;
  }

  // 3. Education & career fit (up to 15 pts)
  const prefEdu = (prefs.education || '').toLowerCase();
  const candEdu = `${candidateProfile.highestEducation || ''} ${candidateProfile.educationCategory || ''}`.toLowerCase();
  if (
    !prefEdu ||
    prefEdu.includes('any') ||
    prefEdu.includes('graduate') ||
    candEdu.split(/\s+/).some((tok) => tok.length > 2 && prefEdu.includes(tok))
  ) {
    score += 15;
  } else if (viewerProfile.educationCategory === candidateProfile.educationCategory) {
    score += 10;
  }

  // 4. Marital status & lifestyle fit (up to 10 pts)
  const prefMarital = (prefs.maritalStatus || 'Never Married').toLowerCase();
  if (
    prefMarital.includes('any') ||
    (candidateProfile.maritalStatus || '').toLowerCase() === prefMarital
  ) {
    score += 5;
  }

  if (
    viewerProfile.lifestyle?.diet &&
    candidateProfile.lifestyle?.diet &&
    viewerProfile.lifestyle.diet === candidateProfile.lifestyle.diet
  ) {
    score += 5;
  }

  return Math.min(99, Math.max(50, Math.round(score)));
}
