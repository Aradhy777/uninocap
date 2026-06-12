export interface MetricRatings {
  teachingQuality: number;
  researchOutput: number;
  careerOutcomes: number;
  studentSupport: number;
  facilities: number;
  diversity: number;
}

export interface StudentReview {
  id: string;
  author: string;
  role: "Current Student" | "Alumni" | "Prospective Student";
  rating: number;
  comment: string;
  metricRatings: {
    teachingQuality: number;
    careerOutcomes: number;
  };
  timestamp: string;
}

export interface DepartmentRating {
  name: string;
  rating: number; // overall out of 5
  metrics: MetricRatings;
  highlights: string[];
  admissionRatio: string;
  annualTuition: number;
  accreditation: string;
  studentReviews: StudentReview[];
}

export interface University {
  id: string;
  name: string;
  location: string;
  overallRating: number;
  established: number;
  studentPopulation: number;
  description: string;
  departments: DepartmentRating[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "model" | "system";
  text: string;
  timestamp: string;
  searchSources?: { title: string; uri: string }[];
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
}
