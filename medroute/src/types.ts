export interface DiseasePrediction {
  diseaseName: string;
  probability: string;
  explanation: string;
}

export interface DrugInteractionAlert {
  severity: 'High' | 'Moderate' | 'Low';
  drugsInvolved: string;
  description: string;
}

export interface TriageData {
  specialty: string;
  urgency: 'Emergency' | 'Urgent' | 'Routine';
  justification: string;
  firstAid: string[];
  symptomSummary: string;
  diseasePredictions?: DiseasePrediction[];
  recommendedTests?: string[];
  drugInteractionAlerts?: DrugInteractionAlert[];
  treatmentSuggestions?: string[];
  isFallback?: boolean;
}

export interface Ticket {
  id: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  symptoms: string;
  submittedAt: string;
  status: 'Pending Triage' | 'Pending Review' | 'In Consultation' | 'Resolved';
  triage?: TriageData;
  doctorNotes?: string;
  prescription?: string;
  assignedDoctorId?: string;
  assignedDoctorName?: string;
  resolvedAt?: string;
  originalSymptoms?: string;
  patientLanguage?: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  reason: string;
  status: 'Pending' | 'Scheduled' | 'Completed' | 'Cancelled' | 'Declined';
  bookedAt: string;
}
