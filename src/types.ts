export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicleYear: string;
  vehicleMake: string;
  vehicleModel: string;
  serviceType: string; // Color Change, Fleet Wrap, Commercial, Paint Protection, Window Tint, Other
  additionalDetails: string;
  eventSlug: string; // e.g. 'sema-2026'
  eventName: string; // SEMA Show 2026
  status: 'new' | 'contacted' | 'quoted' | 'won' | 'lost';
  createdAt: string;
  estimatedBudget?: string;
}

export interface EventConfig {
  id: string;
  slug: string;
  name: string;
  location: string;
  date: string;
  description: string;
  isActive: boolean;
  themeColor: string; // e.g. lime, emerald, red, cyan, etc.
}

export interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  quotedLeads: number;
  wonLeads: number;
  lostLeads: number;
  serviceDistribution: Record<string, number>;
  leadsOverTime: Array<{ date: string; count: number }>;
}
