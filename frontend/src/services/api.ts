import { 
  AnalyticsOverview, Complaint, Cluster, IssueAlert, 
  NLPAnalysisResult, ReportItem 
} from '../types';

const BASE_URL = '';

export async function fetchAnalyticsOverview(filters?: {
  category?: string;
  locality?: string;
  urgency?: string;
  status?: string;
}): Promise<AnalyticsOverview> {
  const params = new URLSearchParams();
  if (filters?.category) params.append('category', filters.category);
  if (filters?.locality) params.append('locality', filters.locality);
  if (filters?.urgency) params.append('urgency', filters.urgency);
  if (filters?.status) params.append('status', filters.status);

  const res = await fetch(`${BASE_URL}/api/analytics/overview?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch analytics');
  return res.json();
}

export async function fetchComplaints(filters?: {
  category?: string;
  urgency?: string;
  status?: string;
  locality?: string;
  language?: string;
  cluster_id?: number;
  search?: string;
  skip?: number;
  limit?: number;
}): Promise<Complaint[]> {
  const params = new URLSearchParams();
  if (filters?.category) params.append('category', filters.category);
  if (filters?.urgency) params.append('urgency', filters.urgency);
  if (filters?.status) params.append('status', filters.status);
  if (filters?.locality) params.append('locality', filters.locality);
  if (filters?.language) params.append('language', filters.language);
  if (filters?.cluster_id !== undefined) params.append('cluster_id', String(filters.cluster_id));
  if (filters?.search) params.append('search', filters.search);
  if (filters?.skip !== undefined) params.append('skip', String(filters.skip));
  if (filters?.limit !== undefined) params.append('limit', String(filters.limit));

  const res = await fetch(`${BASE_URL}/api/complaints?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch complaints');
  return res.json();
}

export async function fetchComplaintById(id: string): Promise<Complaint> {
  const res = await fetch(`${BASE_URL}/api/complaints/${id}`);
  if (!res.ok) throw new Error('Complaint not found');
  return res.json();
}

export async function submitGrievance(data: {
  complaint_text: string;
  latitude: number;
  longitude: number;
  formatted_address?: string;
  place_id?: string;
  locality?: string;
  citizen_name?: string;
  citizen_phone?: string;
}): Promise<{
  message: string;
  complaint: Complaint;
  similar_complaints_count: number;
  cluster_title?: string;
}> {
  const res = await fetch(`${BASE_URL}/api/complaints`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to submit grievance');
  return res.json();
}

export async function updateComplaintStatus(id: string, status: string): Promise<any> {
  const res = await fetch(`${BASE_URL}/api/complaints/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('Failed to update status');
  return res.json();
}

export async function analyzeNLPText(text: string): Promise<NLPAnalysisResult> {
  const res = await fetch(`${BASE_URL}/api/nlp/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error('Failed to analyze NLP text');
  return res.json();
}

export async function testSimilarity(text: string, categoryFilter?: string): Promise<any> {
  const res = await fetch(`${BASE_URL}/api/nlp/similarity`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, category_filter: categoryFilter, top_k: 6 }),
  });
  if (!res.ok) throw new Error('Failed to calculate similarity');
  return res.json();
}

export async function fetchClusters(): Promise<Cluster[]> {
  const res = await fetch(`${BASE_URL}/api/clusters`);
  if (!res.ok) throw new Error('Failed to fetch clusters');
  return res.json();
}

export async function fetchClusterDetails(id: number): Promise<Cluster> {
  const res = await fetch(`${BASE_URL}/api/clusters/${id}`);
  if (!res.ok) throw new Error('Failed to fetch cluster details');
  return res.json();
}

export async function runClustering(minClusterSize = 3): Promise<any> {
  const res = await fetch(`${BASE_URL}/api/clusters/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ min_cluster_size: minClusterSize }),
  });
  if (!res.ok) throw new Error('Failed to trigger clustering');
  return res.json();
}

export async function fetchTopics(): Promise<any> {
  const res = await fetch(`${BASE_URL}/api/topics`);
  if (!res.ok) throw new Error('Failed to fetch topics');
  return res.json();
}

export async function fetchGeoComplaints(filters?: {
  category?: string;
  urgency?: string;
  status?: string;
}): Promise<{ total_markers: number; markers: any[] }> {
  const params = new URLSearchParams();
  if (filters?.category) params.append('category', filters.category);
  if (filters?.urgency) params.append('urgency', filters.urgency);
  if (filters?.status) params.append('status', filters.status);

  const res = await fetch(`${BASE_URL}/api/geo/complaints?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch geo complaints');
  return res.json();
}

export async function fetchGeoHotspots(): Promise<{ hotspots: any[] }> {
  const res = await fetch(`${BASE_URL}/api/geo/hotspots`);
  if (!res.ok) throw new Error('Failed to fetch hotspots');
  return res.json();
}

export async function fetchAreaDetail(areaName: string): Promise<any> {
  const res = await fetch(`${BASE_URL}/api/geo/areas/${encodeURIComponent(areaName)}`);
  if (!res.ok) throw new Error('Failed to fetch area detail');
  return res.json();
}

export async function fetchAlerts(): Promise<IssueAlert[]> {
  const res = await fetch(`${BASE_URL}/api/alerts`);
  if (!res.ok) throw new Error('Failed to fetch alerts');
  return res.json();
}

export async function runAlertAnalysis(): Promise<any> {
  const res = await fetch(`${BASE_URL}/api/alerts/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ threshold_std_dev: 1.8 }),
  });
  if (!res.ok) throw new Error('Failed to run alert analysis');
  return res.json();
}

export async function generateReport(params: {
  title?: string;
  category?: string;
  department?: string;
  locality?: string;
  urgency?: string;
  date_range?: string;
}): Promise<ReportItem> {
  const res = await fetch(`${BASE_URL}/api/reports/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error('Failed to generate report');
  return res.json();
}

export async function listReports(): Promise<ReportItem[]> {
  const res = await fetch(`${BASE_URL}/api/reports`);
  if (!res.ok) throw new Error('Failed to fetch reports');
  return res.json();
}

export async function seedDemoData(count = 1200): Promise<any> {
  const res = await fetch(`${BASE_URL}/api/demo/seed?count=${count}`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Failed to seed demo data');
  return res.json();
}
