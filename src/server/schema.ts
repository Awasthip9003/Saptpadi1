import type {
  DietType,
  EducationCategory,
  FilterState,
  Gender,
  MaritalStatus,
  OccupationCategory,
  PartnerPreferences,
  Religion,
  SortOption,
} from '../types/matrimony.ts';

export const ALLOWED_GENDERS: ReadonlyArray<Gender> = ['bride', 'groom'];
export const ALLOWED_RELIGIONS: ReadonlyArray<Religion> = [
  'Hindu',
  'Jain',
  'Buddhist',
  'Sikh',
];
export const ALLOWED_CITIES: ReadonlyArray<string> = [
  'Pune',
  'Mumbai',
  'Bengaluru',
  'Nashik',
  'Nagpur',
  'Kolhapur',
  'Hyderabad',
  'Delhi NCR',
];
export const ALLOWED_COMMUNITIES: ReadonlyArray<string> = [
  'Maratha',
  'Brahmin',
  'CKP',
  'Kunbi',
  'Mali',
  'Lingayat',
  'Jain',
  'Navayana',
  'Khatri',
];
export const ALLOWED_TONGUES: ReadonlyArray<string> = [
  'Marathi',
  'Hindi',
  'Kannada',
  'Konkani',
  'Punjabi',
];
export const ALLOWED_EDUCATIONS: ReadonlyArray<EducationCategory> = [
  'Engineering & Tech',
  'Medical',
  'Finance & Management',
  'Architecture & Design',
  'Civil Services & Arts',
];
export const ALLOWED_OCCUPATIONS: ReadonlyArray<OccupationCategory> = [
  'Technology & Engineering',
  'Healthcare & Medical',
  'Finance & Consulting',
  'Architecture & Design',
  'Public Service & Law',
];
export const ALLOWED_MARITAL_STATUSES: ReadonlyArray<MaritalStatus> = [
  'Never Married',
  'Divorced',
  'Widowed',
];
export const ALLOWED_DIETS: ReadonlyArray<DietType> = [
  'Vegetarian',
  'Eggetarian',
  'Non-Vegetarian',
];
export const ALLOWED_SORTS: ReadonlyArray<SortOption> = [
  'best_match',
  'newest',
  'age_asc',
  'income_desc',
];

/**
 * Formal Backend Database & API Schema Specification
 * Documents the relational entities, indexed filter columns, and weighted matchmaking contract.
 */
export const MATRIMONY_BACKEND_SCHEMA = {
  version: '1.1.0',
  tables: {
    profiles: {
      primaryKey: 'id',
      indexes: [
        'idx_profiles_gender_age',
        'idx_profiles_location_city',
        'idx_profiles_religion',
        'idx_profiles_education_category',
        'idx_profiles_occupation_category',
      ],
      columns: {
        id: 'VARCHAR(32) PRIMARY KEY',
        code: 'VARCHAR(16) UNIQUE NOT NULL',
        gender: "ENUM('bride', 'groom') NOT NULL",
        age: 'SMALLINT NOT NULL CHECK (age BETWEEN 18 AND 80)',
        height_cm: 'SMALLINT NOT NULL CHECK (height_cm BETWEEN 120 AND 230)',
        city: 'VARCHAR(64) NOT NULL',
        state: 'VARCHAR(64) NOT NULL',
        religion: "ENUM('Hindu', 'Jain', 'Buddhist', 'Sikh') NOT NULL",
        community: 'VARCHAR(64) NOT NULL',
        mother_tongue: 'VARCHAR(32) NOT NULL',
        education_category: 'VARCHAR(64) NOT NULL',
        degree: 'VARCHAR(128) NOT NULL',
        occupation_category: 'VARCHAR(64) NOT NULL',
        profession: 'VARCHAR(128) NOT NULL',
        annual_income_lakh: 'INTEGER NOT NULL CHECK (annual_income_lakh >= 0)',
        marital_status: "ENUM('Never Married', 'Divorced', 'Widowed') NOT NULL",
        diet: "ENUM('Vegetarian', 'Eggetarian', 'Non-Vegetarian') NOT NULL",
        verified: 'BOOLEAN NOT NULL DEFAULT TRUE',
      },
    },
    partner_preferences: {
      primaryKey: 'user_id',
      columns: {
        user_id: 'VARCHAR(64) PRIMARY KEY',
        looking_for: "ENUM('all', 'bride', 'groom') NOT NULL DEFAULT 'all'",
        age_min: 'SMALLINT NOT NULL DEFAULT 22',
        age_max: 'SMALLINT NOT NULL DEFAULT 36',
        height_min_cm: 'SMALLINT NOT NULL DEFAULT 152',
        height_max_cm: 'SMALLINT NOT NULL DEFAULT 190',
        preferred_cities: 'TEXT[] NOT NULL DEFAULT {}',
        preferred_religions: 'TEXT[] NOT NULL DEFAULT {}',
        preferred_educations: 'TEXT[] NOT NULL DEFAULT {}',
        preferred_occupations: 'TEXT[] NOT NULL DEFAULT {}',
        min_income_lakh: 'INTEGER NOT NULL DEFAULT 0',
      },
    },
  },
  searchFilterContract: {
    categories: ['ageRange', 'location', 'education', 'occupation', 'religion'],
    optionalRefinements: [
      'lookingFor',
      'heightRange',
      'community',
      'motherTongue',
      'maritalStatus',
      'diet',
      'minIncomeLakh',
      'verifiedOnly',
      'withPhotoOnly',
    ],
  },
  matchmakingWeights: {
    age: 18,
    location: 16,
    religion: 16,
    education: 15,
    occupation: 15,
    income: 8,
    height: 6,
    lifestyleAndHoroscope: 6,
  },
} as const;

export const DEFAULT_SERVER_FILTERS: FilterState = {
  lookingFor: 'all',
  searchQuery: '',
  ageMin: 21,
  ageMax: 40,
  heightMinCm: 152,
  heightMaxCm: 190,
  cities: [],
  religions: [],
  communities: [],
  motherTongues: [],
  educationCategories: [],
  occupationCategories: [],
  maritalStatuses: [],
  diets: [],
  minIncomeLakh: 0,
  verifiedOnly: false,
  withPhotoOnly: false,
  sortBy: 'best_match',
};

export const DEFAULT_SERVER_PREFERENCES: PartnerPreferences = {
  lookingFor: 'all',
  ageMin: 24,
  ageMax: 32,
  heightMinCm: 155,
  heightMaxCm: 185,
  preferredCities: ['Pune', 'Mumbai', 'Bengaluru'],
  preferredReligions: ['Hindu'],
  preferredCommunities: [],
  preferredEducation: [
    'Engineering & Tech',
    'Finance & Management',
    'Medical',
    'Architecture & Design',
  ],
  preferredOccupations: [
    'Technology & Engineering',
    'Finance & Consulting',
    'Healthcare & Medical',
    'Architecture & Design',
  ],
  preferredDiet: ['Vegetarian', 'Eggetarian'],
  preferredMaritalStatus: ['Never Married'],
  minIncomeLakh: 12,
  manglikPreference: 'any',
};

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function filterAllowlist<T extends string>(
  input: unknown,
  allowlist: ReadonlyArray<T>
): T[] {
  if (!Array.isArray(input)) return [];
  const allowedSet = new Set<string>(allowlist);
  const out: T[] = [];
  for (const item of input) {
    if (typeof item === 'string' && allowedSet.has(item) && !out.includes(item as T)) {
      out.push(item as T);
    }
  }
  return out;
}

export function validateSearchFilters(raw: unknown): FilterState {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const lookingForRaw = input.lookingFor;
  const lookingFor: 'all' | Gender =
    lookingForRaw === 'bride' || lookingForRaw === 'groom' ? lookingForRaw : 'all';

  const ageMin = clampInt(input.ageMin, 18, 70, DEFAULT_SERVER_FILTERS.ageMin);
  const ageMax = Math.max(
    ageMin,
    clampInt(input.ageMax, 18, 70, DEFAULT_SERVER_FILTERS.ageMax)
  );

  const heightMinCm = clampInt(
    input.heightMinCm,
    130,
    220,
    DEFAULT_SERVER_FILTERS.heightMinCm
  );
  const heightMaxCm = Math.max(
    heightMinCm,
    clampInt(input.heightMaxCm, 130, 220, DEFAULT_SERVER_FILTERS.heightMaxCm)
  );

  const searchQuery =
    typeof input.searchQuery === 'string' ? input.searchQuery.slice(0, 120).trim() : '';

  const sortByRaw = input.sortBy;
  const sortBy: SortOption = ALLOWED_SORTS.includes(sortByRaw as SortOption)
    ? (sortByRaw as SortOption)
    : 'best_match';

  return {
    lookingFor,
    searchQuery,
    ageMin,
    ageMax,
    heightMinCm,
    heightMaxCm,
    cities: filterAllowlist(input.cities, ALLOWED_CITIES),
    religions: filterAllowlist(input.religions, ALLOWED_RELIGIONS),
    communities: filterAllowlist(input.communities, ALLOWED_COMMUNITIES),
    motherTongues: filterAllowlist(input.motherTongues, ALLOWED_TONGUES),
    educationCategories: filterAllowlist(input.educationCategories, ALLOWED_EDUCATIONS),
    occupationCategories: filterAllowlist(input.occupationCategories, ALLOWED_OCCUPATIONS),
    maritalStatuses: filterAllowlist(input.maritalStatuses, ALLOWED_MARITAL_STATUSES),
    diets: filterAllowlist(input.diets, ALLOWED_DIETS),
    minIncomeLakh: clampInt(input.minIncomeLakh, 0, 200, 0),
    verifiedOnly: Boolean(input.verifiedOnly),
    withPhotoOnly: Boolean(input.withPhotoOnly),
    sortBy,
  };
}

export function validatePartnerPreferences(raw: unknown): PartnerPreferences {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const lookingForRaw = input.lookingFor;
  const lookingFor: 'all' | Gender =
    lookingForRaw === 'bride' || lookingForRaw === 'groom' ? lookingForRaw : 'all';

  const ageMin = clampInt(input.ageMin, 18, 70, DEFAULT_SERVER_PREFERENCES.ageMin);
  const ageMax = Math.max(
    ageMin,
    clampInt(input.ageMax, 18, 70, DEFAULT_SERVER_PREFERENCES.ageMax)
  );

  const heightMinCm = clampInt(
    input.heightMinCm,
    130,
    220,
    DEFAULT_SERVER_PREFERENCES.heightMinCm
  );
  const heightMaxCm = Math.max(
    heightMinCm,
    clampInt(input.heightMaxCm, 130, 220, DEFAULT_SERVER_PREFERENCES.heightMaxCm)
  );

  const manglikRaw = input.manglikPreference;
  const manglikPreference: PartnerPreferences['manglikPreference'] =
    manglikRaw === 'non_manglik' || manglikRaw === 'manglik' ? manglikRaw : 'any';

  return {
    lookingFor,
    ageMin,
    ageMax,
    heightMinCm,
    heightMaxCm,
    preferredCities: filterAllowlist(input.preferredCities, ALLOWED_CITIES),
    preferredReligions: filterAllowlist(input.preferredReligions, ALLOWED_RELIGIONS),
    preferredCommunities: filterAllowlist(input.preferredCommunities, ALLOWED_COMMUNITIES),
    preferredEducation: filterAllowlist(input.preferredEducation, ALLOWED_EDUCATIONS),
    preferredOccupations: filterAllowlist(input.preferredOccupations, ALLOWED_OCCUPATIONS),
    preferredDiet: filterAllowlist(input.preferredDiet, ALLOWED_DIETS),
    preferredMaritalStatus: filterAllowlist(
      input.preferredMaritalStatus,
      ALLOWED_MARITAL_STATUSES
    ),
    minIncomeLakh: clampInt(input.minIncomeLakh, 0, 200, 0),
    manglikPreference,
  };
}

export function validateTopMatchLimit(rawLimit: unknown): number {
  return clampInt(rawLimit, 1, 20, 5);
}
