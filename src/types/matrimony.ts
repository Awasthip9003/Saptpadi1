export type Language = 'mr' | 'en';

export type Gender = 'bride' | 'groom';

export type Religion = 'Hindu' | 'Jain' | 'Buddhist' | 'Sikh';

export type MaritalStatus = 'Never Married' | 'Divorced' | 'Widowed';

export type DietType = 'Vegetarian' | 'Eggetarian' | 'Non-Vegetarian';

export type EducationCategory =
  | 'Engineering & Tech'
  | 'Medical'
  | 'Finance & Management'
  | 'Architecture & Design'
  | 'Civil Services & Arts';

export type OccupationCategory =
  | 'Technology & Engineering'
  | 'Healthcare & Medical'
  | 'Finance & Consulting'
  | 'Architecture & Design'
  | 'Public Service & Law';

export type SortOption = 'best_match' | 'newest' | 'age_asc' | 'income_desc';

export type ActiveTab = 'discover' | 'matches' | 'shortlisted' | 'interests';

export interface HoroscopeInfo {
  rashi: string;
  rashiMr: string;
  nakshatra: string;
  nakshatraMr: string;
  manglik: 'No' | 'Yes' | 'Anshik';
}

export interface Profile {
  id: string;
  code: string;
  name: string;
  nameMr: string;
  gender: Gender;
  age: number;
  heightCm: number;
  heightLabel: string;
  city: string;
  cityMr: string;
  state: string;
  nativePlace: string;
  nativePlaceMr: string;
  religion: Religion;
  religionMr: string;
  community: string;
  communityMr: string;
  motherTongue: string;
  motherTongueMr: string;
  maritalStatus: MaritalStatus;
  diet: DietType;
  educationCategory: EducationCategory;
  degree: string;
  university: string;
  occupationCategory: OccupationCategory;
  profession: string;
  professionMr: string;
  company: string;
  annualIncomeLakh: number;
  incomeLabel: string;
  incomeLabelMr: string;
  verified: boolean;
  photoUrl?: string;
  photoProtected: boolean;
  familyType: 'Nuclear' | 'Joint';
  fatherOccupation: string;
  fatherOccupationMr: string;
  motherOccupation: string;
  motherOccupationMr: string;
  siblings: string;
  siblingsMr: string;
  horoscope: HoroscopeInfo;
  hobbies: string[];
  hobbiesMr: string[];
  bio: string;
  bioMr: string;
  partnerExpectation: string;
  partnerExpectationMr: string;
  createdDaysAgo: number;
  incomingProposal?: boolean;
  incomingNote?: string;
  incomingNoteMr?: string;
}

export interface FilterState {
  lookingFor: 'all' | Gender;
  searchQuery: string;
  ageMin: number;
  ageMax: number;
  heightMinCm: number;
  heightMaxCm: number;
  cities: string[];
  religions: Religion[];
  communities: string[];
  motherTongues: string[];
  educationCategories: EducationCategory[];
  occupationCategories: OccupationCategory[];
  maritalStatuses: MaritalStatus[];
  diets: DietType[];
  minIncomeLakh: number;
  verifiedOnly: boolean;
  withPhotoOnly: boolean;
  sortBy: SortOption;
}

export interface PartnerPreferences {
  lookingFor: 'all' | Gender;
  ageMin: number;
  ageMax: number;
  heightMinCm: number;
  heightMaxCm: number;
  preferredCities: string[];
  preferredReligions: Religion[];
  preferredCommunities: string[];
  preferredEducation: EducationCategory[];
  preferredOccupations: OccupationCategory[];
  preferredDiet: DietType[];
  preferredMaritalStatus: MaritalStatus[];
  minIncomeLakh: number;
  manglikPreference: 'any' | 'non_manglik' | 'manglik';
}

export interface MatchCriterion {
  key: string;
  labelEn: string;
  labelMr: string;
  matched: boolean;
  weight: number;
  pointsEarned: number;
  detailEn: string;
  detailMr: string;
}

export interface MatchBreakdown {
  score: number;
  matchedCount: number;
  totalCount: number;
  criteria: MatchCriterion[];
}

export interface RankedMatchResult {
  profile: Profile;
  match: MatchBreakdown;
}

export interface SearchFacets {
  cities: Record<string, number>;
  religions: Record<string, number>;
  educations: Record<string, number>;
  occupations: Record<string, number>;
}

export interface SentInterest {
  profileId: string;
  note: string;
  sentAt: string;
  status: 'pending' | 'accepted';
}

export interface ProfileActivity {
  id: string;
  profileId: string;
  type: 'profile_view' | 'photo_request';
  timeEn: string;
  timeMr: string;
  read: boolean;
  photoApproved?: boolean;
}

export interface ToastMessage {
  id: string;
  kind: 'profile_view' | 'photo_request' | 'action_info';
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}
