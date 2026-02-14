
export enum WorkflowStatus {
  DRAFT = 'DRAFT',
  AI_PROPOSED = 'AI_PROPOSED',
  TEACHER_REVIEWED = 'TEACHER_REVIEWED',
  STUDENT_DECIDED = 'STUDENT_DECIDED',
  FINALIZED = 'FINALIZED'
}

export interface StudentProfile {
  fullName: string;
  grade: string;
  ethnicity: string;
  location: string;
  interests: string[];
  strengths: string[];
  familyCondition: string;
  localLivelihoodContext: string;
}

export interface CareerSuggestion {
  title: string;
  description: string;
  relevanceReason: string;
  educationPath: string;
  localOpportunities: string[];
  risksAndChallenges: string;
}

export interface CareerReport {
  id: string;
  studentProfile: StudentProfile;
  suggestions: CareerSuggestion[];
  aiReasoning: string;
  teacherComment?: string;
  status: WorkflowStatus;
  createdAt: string;
}
