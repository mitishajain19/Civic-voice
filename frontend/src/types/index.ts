export interface Complaint {
  id: string;
  complaint_text: string;
  language: string;
  category: string;
  department_name: string;
  sentiment: string;
  sentiment_score: number;
  urgency: 'Critical' | 'High' | 'Medium' | 'Low' | string;
  urgency_score: number;
  urgency_reason?: string;
  entities?: {
    locations?: string[];
    durations?: string[];
    services?: string[];
    infrastructure?: string[];
    organizations?: string[];
  };
  latitude: number;
  longitude: number;
  formatted_address?: string;
  place_id?: string;
  locality: string;
  cluster_id?: number | null;
  status: 'Submitted' | 'In Progress' | 'Investigating' | 'Resolved' | string;
  citizen_name?: string;
  citizen_phone?: string;
  image_url?: string;
  is_demo: boolean;
  created_at: string;
  updated_at?: string;
  similar_complaints_count?: number;
}

export interface Cluster {
  id: number;
  cluster_code: string;
  title: string;
  category: string;
  department_name: string;
  total_complaints: number;
  representative_text?: string;
  keywords: string[];
  languages: string[];
  localities: string[];
  avg_similarity: number;
  status: string;
  first_observed_at: string;
  last_observed_at: string;
  complaints?: Array<{
    id: string;
    text: string;
    category: string;
    language: string;
    urgency: string;
    locality: string;
    status: string;
    created_at: string;
  }>;
}

export interface IssueAlert {
  id: number;
  issue_name: string;
  category: string;
  locality: string;
  previous_period_count: number;
  current_period_count: number;
  percentage_change: number;
  z_score: number;
  severity: 'Critical Spike' | 'Emerging' | 'Watchlist' | string;
  ai_observation: string;
  supporting_evidence: Array<{
    id?: string;
    text?: string;
    urgency?: string;
    date?: string;
  }>;
  detected_at: string;
}

export interface AnalyticsOverview {
  overview: {
    total_complaints: number;
    active_complaints: number;
    critical_issues: number;
    resolved_complaints: number;
    recurring_issues: number;
    total_localities: number;
    avg_resolution_days: number;
  };
  category_distribution: Array<{
    category: string;
    count: number;
    percentage: number;
    critical_count: number;
    color: string;
  }>;
  sentiment_distribution: Array<{
    sentiment: string;
    count: number;
    percentage: number;
  }>;
  urgency_distribution: Array<{
    urgency: string;
    count: number;
    percentage: number;
  }>;
  language_distribution: Array<{
    language: string;
    count: number;
    percentage: number;
  }>;
  trends: Array<{
    date: string;
    total: number;
    critical: number;
    resolved: number;
  }>;
  locality_stats: Array<{
    locality: string;
    count: number;
    top_category: string;
    urgency_level: string;
    latitude: number;
    longitude: number;
  }>;
}

export interface NLPAnalysisResult {
  original_text: string;
  cleaned_text: string;
  language: string;
  language_confidence: number;
  category: string;
  category_confidence: number;
  category_probabilities: Record<string, number>;
  department: string;
  sentiment: string;
  sentiment_score: number;
  urgency: string;
  urgency_score: number;
  urgency_reason: string;
  entities: {
    locations: string[];
    durations: string[];
    services: string[];
    infrastructure: string[];
    organizations: string[];
  };
  embedding_dimension: number;
  similar_stored_complaints: Array<{
    id: string;
    complaint_text: string;
    similarity_score: number;
    category: string;
    language: string;
    locality: string;
    urgency: string;
    status: string;
  }>;
}

export interface ReportItem {
  id: string;
  title: string;
  generated_by: string;
  date_range: string;
  department: string;
  locality: string;
  category: string;
  total_complaints: number;
  download_url: string;
  created_at: string;
}
