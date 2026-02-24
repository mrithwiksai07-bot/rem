
export interface SymptomData {
  textInput: string;
  weight: number;
  bp_sys: number;
  bp_dia: number;
  hr: number;
  hasDiabetes: boolean;
  hasSugar: boolean;
  hasBP: boolean;
  isSmoking: boolean;
  isAlcohol: boolean;
  occupation?: string;
  existingDiseases?: string[];
  riskFactors?: string[];
  language: string;
  userType: 'Patient' | 'Doctor';
  travelMode?: 'Walking' | 'Cycling' | 'Driving' | 'Public Transport';
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface RankedDiagnosis {
  name: string;
  likelihood: 'High' | 'Moderate' | 'Low';
  probabilityScore: number; // 0-100
  severity: 'High' | 'Moderate' | 'Low' | 'Critical';
  confidenceLevel: 'High' | 'Medium' | 'Low';
  reasoning: string;
  recommendedNextTest: string;
  tieBreakerSymptoms: string[]; // Specific symptoms to ask the user to differentiate
}

export interface ManagementOptions {
  firstLine: string;
  alternative: string;
}

export interface NearbyFacility {
  name: string;
  type: 'Hospital' | 'Lab' | 'Clinic';
  distance: string;
  travelTime: string;
  mapsUrl: string;
  isEmergencyCapable: boolean;
  lat?: number;
  lng?: number;
  rating?: number;
  icuAvailable?: boolean;
  cardiacFacility?: boolean;
  emergency24x7?: boolean;
  hasLab?: boolean;
  specialists?: string[];
}

export interface RoutingResult {
  selectedHospital: string;
  qualificationMatch: 'Full' | 'Partial';
  availableSpecialist: string;
  availableTests: string[];
  estimatedTravelTime: string;
  emergencyRequired: 'Yes' | 'No';
  navigationLink: string;
  reason: string;
  lat?: number;
  lng?: number;
}

export interface DiagnosisResult {
  assessmentStatus: string;
  messageToUser: string;
  nextStep: string;
  emergencyWarning: 'Yes' | 'No';
  isLikelyCHF: boolean;
  isEmergency: boolean; 
  status: 'STABLE' | 'URGENT_DATA_REQUIRED' | 'EMERGENCY';
  confidenceScore: number; 
  stage: 'A' | 'B' | 'C' | 'D' | 'N/A';
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  summary: string;
  clinicalReasoning: string;
  rankedDiagnoses: RankedDiagnosis[];
  otherPossibleCauses?: string[];
  highestSeverityCondition?: string;
  investigations: string[];
  missingCriticalData: string[];
  missingOptionalData: string[];
  requiredTests: string[];
  managementOptions: ManagementOptions;
  redFlags: string[];
  recommendations: string[];
  consequenceMitigation: string; 
  fluidGuideline: string;
  personalizedFluidLimit?: number; 
  personalizedSaltLimit?: number;  
  costWarning: string;
  nextCheckupSchedule: string;
  disclaimer: string;
  alternatives: string[]; 
  contextValidation?: {
    contextStatus: 'Complete' | 'Partial' | 'Missing';
    confidenceAdjustment: 'None' | 'Slightly Reduced' | 'Reduced';
    additionalInformationRequested: string[];
    safetyNote: string;
  };
  nearbyFacilities?: NearbyFacility[];
  routing?: RoutingResult;
  specialistRecommendation?: {
    specialty: string;
    reason: string;
    suggestedDoctors?: string[]; // To be populated by search or model knowledge
  };
  historicalTrendInsights?: string;
}

export interface ClinicalRecord {
  id: string;
  date: string;
  bp: string;
  hr: number;
  weight: number;
  symptomScore: number; 
  riskScore: number;
  medications: string;
  notes: string;
  status: 'Improving' | 'Stable' | 'Worsening';
  dietAdherence?: boolean;
  dietBenefits?: string;
}

export interface DietPlan {
  title: string;
  condition: string;
  meals: {
    breakfast: string;
    lunch: string;
    dinner: string;
    snacks: string;
  };
  nutritionalGoals: string[];
  restrictions: string[];
}
