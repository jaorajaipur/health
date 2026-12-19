export type RouteId =
  | 'home'
  | 'pharmacy'
  | 'diagnostics'
  | 'symptom-checker'
  | 'nursing'
  | 'equipment'
  | 'insurance'
  | 'records'
  | 'profile';

export interface GenericSubstitute {
  name: string;
  salt: string;
  price: number;
  savingsPercent: number;
}

export interface MedicineItem {
  id: string;
  name: string;
  salt: string;
  pack: string;
  price: number;
  mrp: number;
  rxRequired: boolean;
  category: 'cardiac' | 'wellness' | 'otc' | 'recovery';
  genericSubstitute?: GenericSubstitute;
}

export interface CartItem {
  id: string;
  medicineId: string;
  quantity: number;
  usingGeneric: boolean;
}

export interface TestPanel {
  id: string;
  title: string;
  count: number;
  icon: string;
  color: 'primary' | 'secondary' | 'tertiary';
  tests: string;
}

export interface DiagnosticPackage {
  id: string;
  name: string;
  shortName: string;
  testCount: number;
  summary: string;
  sampleType: string;
  reportTime: string;
  fastingLabel: string;
  fastingInstruction: string;
  fastingTone: 'warning' | 'error' | 'primary';
  price: number;
  mrp: number;
  panels: TestPanel[];
}

export interface Caregiver {
  id: string;
  name: string;
  role: string;
  experienceYears: number;
  gender: 'Female' | 'Male';
  visitRate: number;
  shift12Rate: number;
  shift24Rate: number;
  verified: boolean;
  specialties: string[];
  image: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  specs: string;
  badge: string;
  image?: string;
  icon: string;
  rentWeekly: number;
  rentMonthly: number;
  rentQuarterly: number;
  deposit: number;
  buyPrice: number;
}

export type RecordCategory = 'prescriptions' | 'lab-reports' | 'invoices';
export type FamilyMember = 'Self' | 'Parents';

export interface HealthRecord {
  id: string;
  title: string;
  category: RecordCategory;
  member: FamilyMember;
  date: string;
  size: string;
  provider: string;
  accent: 'primary' | 'secondary' | 'tertiary';
  notes?: string;
  fileName?: string;
}

export interface InsuranceClaim {
  id: string;
  title: string;
  category: string;
  amount: number;
  status: 'Submitted' | 'Under Review' | 'Approved';
  date: string;
  step: 1 | 2 | 3;
}

export interface BookingEntry {
  id: string;
  type: 'Pharmacy' | 'Diagnostics' | 'Nursing' | 'Equipment' | 'Video Consult';
  title: string;
  date: string;
  slot?: string;
  amount: number;
  status: 'Confirmed' | 'Scheduled' | 'In Transit' | 'Active Rental';
  details: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  targetRoute: RouteId;
  tone: 'primary' | 'secondary' | 'warning' | 'tertiary';
}

export interface TriageResult {
  urgency: 'low' | 'moderate' | 'high';
  urgencyLabel: string;
  headline: string;
  summary: string;
  possibleCauses: string[];
  selfCareTips: string[];
  redFlags: string[];
  recommendedAction: 'video_consult' | 'pharmacy_otc' | 'lab_test' | 'home_nursing' | 'emergency';
  recommendedTestOrOtc?: string;
}

export interface TriageMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  triage?: TriageResult;
  timestamp: string;
}

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  abhaId: string;
  abhaLinked: boolean;
  bloodGroup: string;
  age: number;
  location: string;
  address: string;
}
