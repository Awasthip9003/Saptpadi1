import type {
  FilterState,
  MatchBreakdown,
  MatchCriterion,
  PartnerPreferences,
  Profile,
  RankedMatchResult,
  SearchFacets,
} from '../types/matrimony.ts';

/**
 * Weighted Matchmaking Compatibility Algorithm
 * Evaluates each profile across 8 weighted compatibility dimensions (total 100 pts)
 * and ranks candidates for the Top 5 dashboard recommendations.
 */
export function computeMatchCompatibility(
  profile: Profile,
  prefs: PartnerPreferences
): MatchBreakdown {
  const criteria: MatchCriterion[] = [];

  // 1. Age Range (18 pts; partial 9 pts if within ±2 years)
  const ageExact = profile.age >= prefs.ageMin && profile.age <= prefs.ageMax;
  const ageNear =
    !ageExact && profile.age >= prefs.ageMin - 2 && profile.age <= prefs.ageMax + 2;
  const agePoints = ageExact ? 18 : ageNear ? 9 : 0;
  criteria.push({
    key: 'age',
    labelEn: 'Age Range',
    labelMr: 'वय मर्यादा',
    matched: ageExact,
    weight: 18,
    pointsEarned: agePoints,
    detailEn: `${profile.age} yrs (pref: ${prefs.ageMin}–${prefs.ageMax})`,
    detailMr: `${profile.age} वर्षे (अपेक्षा: ${prefs.ageMin}–${prefs.ageMax})`,
  });

  // 2. Location (16 pts)
  const cityOk =
    prefs.preferredCities.length === 0 || prefs.preferredCities.includes(profile.city);
  criteria.push({
    key: 'location',
    labelEn: 'Location',
    labelMr: 'शहर / ठिकाण',
    matched: cityOk,
    weight: 16,
    pointsEarned: cityOk ? 16 : 0,
    detailEn: profile.city,
    detailMr: profile.cityMr,
  });

  // 3. Religion (16 pts)
  const religionOk =
    prefs.preferredReligions.length === 0 ||
    prefs.preferredReligions.includes(profile.religion);
  criteria.push({
    key: 'religion',
    labelEn: 'Religion',
    labelMr: 'धर्म',
    matched: religionOk,
    weight: 16,
    pointsEarned: religionOk ? 16 : 0,
    detailEn: `${profile.religion} (${profile.community})`,
    detailMr: `${profile.religionMr} (${profile.communityMr})`,
  });

  // 4. Education (15 pts)
  const eduOk =
    prefs.preferredEducation.length === 0 ||
    prefs.preferredEducation.includes(profile.educationCategory);
  criteria.push({
    key: 'education',
    labelEn: 'Education',
    labelMr: 'शिक्षण',
    matched: eduOk,
    weight: 15,
    pointsEarned: eduOk ? 15 : 0,
    detailEn: profile.degree,
    detailMr: profile.degree,
  });

  // 5. Occupation (15 pts)
  const occupationOk =
    prefs.preferredOccupations.length === 0 ||
    prefs.preferredOccupations.includes(profile.occupationCategory);
  criteria.push({
    key: 'occupation',
    labelEn: 'Occupation',
    labelMr: 'व्यवसाय / कार्यक्षेत्र',
    matched: occupationOk,
    weight: 15,
    pointsEarned: occupationOk ? 15 : 0,
    detailEn: profile.profession,
    detailMr: profile.professionMr,
  });

  // 6. Income (8 pts)
  const incomeOk = profile.annualIncomeLakh >= prefs.minIncomeLakh;
  criteria.push({
    key: 'income',
    labelEn: 'Annual Income',
    labelMr: 'वार्षिक उत्पन्न',
    matched: incomeOk,
    weight: 8,
    pointsEarned: incomeOk ? 8 : 0,
    detailEn: profile.incomeLabel,
    detailMr: profile.incomeLabelMr,
  });

  // 7. Height (6 pts)
  const heightOk =
    profile.heightCm >= prefs.heightMinCm && profile.heightCm <= prefs.heightMaxCm;
  criteria.push({
    key: 'height',
    labelEn: 'Height',
    labelMr: 'उंची',
    matched: heightOk,
    weight: 6,
    pointsEarned: heightOk ? 6 : 0,
    detailEn: profile.heightLabel,
    detailMr: profile.heightLabel,
  });

  // 8. Lifestyle, Marital Status & Horoscope (6 pts split)
  const dietOk =
    prefs.preferredDiet.length === 0 || prefs.preferredDiet.includes(profile.diet);
  const maritalOk =
    prefs.preferredMaritalStatus.length === 0 ||
    prefs.preferredMaritalStatus.includes(profile.maritalStatus);
  const manglikOk =
    prefs.manglikPreference === 'any' ||
    (prefs.manglikPreference === 'non_manglik' && profile.horoscope.manglik === 'No') ||
    (prefs.manglikPreference === 'manglik' && profile.horoscope.manglik !== 'No');
  const lifestyleMatched = dietOk && maritalOk && manglikOk;
  const lifestylePts = (dietOk ? 2 : 0) + (maritalOk ? 2 : 0) + (manglikOk ? 2 : 0);

  criteria.push({
    key: 'lifestyle',
    labelEn: 'Lifestyle & Horoscope',
    labelMr: 'जीवनशैली व पत्रिका',
    matched: lifestyleMatched,
    weight: 6,
    pointsEarned: lifestylePts,
    detailEn: `${profile.diet} · ${profile.maritalStatus}`,
    detailMr: `${
      profile.diet === 'Vegetarian'
        ? 'शाकाहारी'
        : profile.diet === 'Eggetarian'
          ? 'अंडी-शाकाहारी'
          : 'मांसाहारी'
    }`,
  });

  const earnedSum = criteria.reduce((sum, c) => sum + c.pointsEarned, 0);
  const genderPenalty =
    prefs.lookingFor !== 'all' && prefs.lookingFor !== profile.gender ? 25 : 0;
  const score = Math.max(10, Math.min(100, earnedSum - genderPenalty));
  const matchedCount = criteria.filter((c) => c.matched).length;

  return {
    score,
    matchedCount,
    totalCount: criteria.length,
    criteria,
  };
}

export function getTopCompatibleMatches(
  profiles: ReadonlyArray<Profile>,
  prefs: PartnerPreferences,
  limit = 5
): RankedMatchResult[] {
  const pool =
    prefs.lookingFor === 'all'
      ? profiles
      : profiles.filter((p) => p.gender === prefs.lookingFor);

  const scored: RankedMatchResult[] = pool.map((profile) => ({
    profile,
    match: computeMatchCompatibility(profile, prefs),
  }));

  scored.sort((a, b) => {
    if (b.match.score !== a.match.score) return b.match.score - a.match.score;
    if (b.match.matchedCount !== a.match.matchedCount) {
      return b.match.matchedCount - a.match.matchedCount;
    }
    const photoBias = (b.profile.photoUrl ? 1 : 0) - (a.profile.photoUrl ? 1 : 0);
    if (photoBias !== 0) return photoBias;
    return a.profile.createdDaysAgo - b.profile.createdDaysAgo;
  });

  return scored.slice(0, limit);
}

export function computeSearchFacets(profiles: ReadonlyArray<Profile>): SearchFacets {
  const cities: Record<string, number> = {};
  const religions: Record<string, number> = {};
  const educations: Record<string, number> = {};
  const occupations: Record<string, number> = {};

  for (const p of profiles) {
    cities[p.city] = (cities[p.city] ?? 0) + 1;
    religions[p.religion] = (religions[p.religion] ?? 0) + 1;
    educations[p.educationCategory] = (educations[p.educationCategory] ?? 0) + 1;
    occupations[p.occupationCategory] = (occupations[p.occupationCategory] ?? 0) + 1;
  }

  return { cities, religions, educations, occupations };
}

export function searchAndFilterProfiles(
  profiles: ReadonlyArray<Profile>,
  filters: FilterState,
  prefs: PartnerPreferences
): { results: RankedMatchResult[]; facets: SearchFacets } {
  const q = filters.searchQuery.trim().toLowerCase();

  const filtered = profiles.filter((p) => {
    if (filters.lookingFor !== 'all' && p.gender !== filters.lookingFor) return false;
    if (p.age < filters.ageMin || p.age > filters.ageMax) return false;
    if (p.heightCm < filters.heightMinCm || p.heightCm > filters.heightMaxCm) return false;
    if (filters.cities.length > 0 && !filters.cities.includes(p.city)) return false;
    if (filters.religions.length > 0 && !filters.religions.includes(p.religion))
      return false;
    if (filters.communities.length > 0 && !filters.communities.includes(p.community))
      return false;
    if (
      filters.motherTongues.length > 0 &&
      !filters.motherTongues.includes(p.motherTongue)
    )
      return false;
    if (
      filters.educationCategories.length > 0 &&
      !filters.educationCategories.includes(p.educationCategory)
    )
      return false;
    if (
      filters.occupationCategories.length > 0 &&
      !filters.occupationCategories.includes(p.occupationCategory)
    )
      return false;
    if (
      filters.maritalStatuses.length > 0 &&
      !filters.maritalStatuses.includes(p.maritalStatus)
    )
      return false;
    if (filters.diets.length > 0 && !filters.diets.includes(p.diet)) return false;
    if (p.annualIncomeLakh < filters.minIncomeLakh) return false;
    if (filters.verifiedOnly && !p.verified) return false;
    if (filters.withPhotoOnly && !p.photoUrl) return false;

    if (q) {
      const searchable = [
        p.name,
        p.nameMr,
        p.code,
        p.city,
        p.cityMr,
        p.religion,
        p.religionMr,
        p.profession,
        p.professionMr,
        p.occupationCategory,
        p.community,
        p.communityMr,
        p.degree,
        p.university,
        p.company,
        p.nativePlace,
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(q)) return false;
    }

    return true;
  });

  const results: RankedMatchResult[] = filtered.map((profile) => ({
    profile,
    match: computeMatchCompatibility(profile, prefs),
  }));

  results.sort((a, b) => {
    if (filters.sortBy === 'best_match') {
      if (b.match.score !== a.match.score) return b.match.score - a.match.score;
      const photoDiff = (b.profile.photoUrl ? 1 : 0) - (a.profile.photoUrl ? 1 : 0);
      if (photoDiff !== 0) return photoDiff;
      return a.profile.createdDaysAgo - b.profile.createdDaysAgo;
    }
    if (filters.sortBy === 'newest') {
      return a.profile.createdDaysAgo - b.profile.createdDaysAgo;
    }
    if (filters.sortBy === 'age_asc') {
      return a.profile.age - b.profile.age;
    }
    if (filters.sortBy === 'income_desc') {
      return b.profile.annualIncomeLakh - a.profile.annualIncomeLakh;
    }
    return 0;
  });

  return {
    results,
    facets: computeSearchFacets(profiles),
  };
}
