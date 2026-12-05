import {
  ALLOWED_CITIES,
  ALLOWED_COMMUNITIES,
  ALLOWED_DIETS,
  ALLOWED_EDUCATIONS,
  ALLOWED_MARITAL_STATUSES,
  ALLOWED_OCCUPATIONS,
  ALLOWED_RELIGIONS,
  ALLOWED_TONGUES,
  DEFAULT_SERVER_FILTERS,
  DEFAULT_SERVER_PREFERENCES,
} from '../server/schema.ts';
import {
  computeMatchCompatibility,
  getTopCompatibleMatches,
  searchAndFilterProfiles,
} from '../server/matchmakingEngine.ts';
import type { FilterState, PartnerPreferences } from '../types/matrimony.ts';

export const DEFAULT_FILTERS: FilterState = DEFAULT_SERVER_FILTERS;
export const DEFAULT_PREFERENCES: PartnerPreferences = DEFAULT_SERVER_PREFERENCES;

export const HEIGHT_OPTIONS: Array<{ cm: number; label: string }> = [
  { cm: 152, label: `5'0" (152 cm)` },
  { cm: 155, label: `5'1" (155 cm)` },
  { cm: 157, label: `5'2" (157 cm)` },
  { cm: 160, label: `5'3" (160 cm)` },
  { cm: 163, label: `5'4" (163 cm)` },
  { cm: 165, label: `5'5" (165 cm)` },
  { cm: 168, label: `5'6" (168 cm)` },
  { cm: 170, label: `5'7" (170 cm)` },
  { cm: 173, label: `5'8" (173 cm)` },
  { cm: 175, label: `5'9" (175 cm)` },
  { cm: 178, label: `5'10" (178 cm)` },
  { cm: 180, label: `5'11" (180 cm)` },
  { cm: 183, label: `6'0" (183 cm)` },
  { cm: 188, label: `6'2" (188 cm)` },
  { cm: 190, label: `6'3" (190 cm)` },
];

export const ALL_CITIES = [...ALLOWED_CITIES];
export const ALL_RELIGIONS = [...ALLOWED_RELIGIONS];
export const ALL_COMMUNITIES = [...ALLOWED_COMMUNITIES];
export const ALL_TONGUES = [...ALLOWED_TONGUES];
export const ALL_EDUCATION = [...ALLOWED_EDUCATIONS];
export const ALL_OCCUPATIONS = [...ALLOWED_OCCUPATIONS];
export const ALL_MARITAL_STATUSES = [...ALLOWED_MARITAL_STATUSES];
export const ALL_DIETS = [...ALLOWED_DIETS];

export const calculateCompatibility = computeMatchCompatibility;
export const filterAndSortProfiles = searchAndFilterProfiles;
export const getTopMatches = getTopCompatibleMatches;
