import React, { useState, useEffect } from "react";
import { 
  Users, TrendingUp, DollarSign, Download, Search, Filter, 
  Trash2, Mail, Phone, Calendar, Info, RefreshCw, Layers, CheckCircle2, ChevronRight, X, PlusCircle
} from "lucide-react";
import { Lead, EventConfig, DashboardStats } from "../types";

interface AdminDashboardProps {
  leads: Lead[];
  events: EventConfig[];
  currentEvent: EventConfig;
  onRefresh: () => void;
  onDeleteLead: (id: string) => Promise<void>;
  onUpdateLeadStatus: (id: string, status: Lead["status"]) => Promise<void>;
  onAddEvent: (event: Omit<EventConfig, "id" | "isActive">) => Promise<void>;
  onSelectEvent: (slug: string) => void;
}

export default function AdminDashboard({
  leads,
  events,
  currentEvent,
  onRefresh,
  onDeleteLead,
  onUpdateLeadStatus,
  onAddEvent,
  onSelectEvent
}: AdminDashboardProps) {
  // Filters & State
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [eventFilter, setEventFilter] = useState<string>(currentEvent.slug);
  const [serviceFilter, setServiceFilter] = useState<string>("all");
  
  // Modal State
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // New Event Form State
  const [newEventName, setNewEventName] = useState("");
  const [newEventSlug, setNewEventSlug] = useState("");
  const [newEventLocation, setNewEventLocation] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [newEventDesc, setNewEventDesc] = useState("");
  const [newEventColor, setNewEventColor] = useState("#22c55e");

  // Keep eventFilter synced with active event initially
  useEffect(() => {
    setEventFilter(currentEvent.slug);
  }, [currentEvent]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefresh();
    setTimeout(() => setIsRefreshing(false), 800);
  };

  // Calculate stats based on leads
  const filteredLeadsForStats = leads; // Stats computed across ALL events or filtered? Let's show filtered stats vs global!
  
  const totalLeads = filteredLeadsForStats.length;
  const newLeadsCount = filteredLeadsForStats.filter(l => l.status === "new").length;
  const wonLeadsCount = filteredLeadsForStats.filter(l => l.status === "won").length;
  const contactedCount = filteredLeadsForStats.filter(l => l.status === "contacted").length;
  const quotedCount = filteredLeadsForStats.filter(l => l.status === "quoted").length;

  // Pipeline Estimator
  // Under $1500 -> $1,000, 1500-3000 -> $2,250, 3000-5000 -> $4,000, 5000+ -> $7,500
  const calculatePipeline = (leadList: Lead[]) => {
    return leadList.reduce((acc, lead) => {
      if (lead.status === "lost") return acc;
      let val = 2250; // default
      if (lead.estimatedBudget === "Under $1,500") val = 1000;
      else if (lead.estimatedBudget === "$1,500 - $3,000") val = 2250;
      else if (lead.estimatedBudget === "$3,000 - $5,000") val = 4000;
      else if (lead.estimatedBudget === "$5,000+") val = 7500;
      return acc + val;
    }, 0);
  };

  const estimatedPipeline = calculatePipeline(filteredLeadsForStats);
  const wonPipeline = calculatePipeline(filteredLeadsForStats.filter(l => l.status === "won"));

  // Apply filters to table display
  const displayedLeads = leads.filter(lead => {
    const matchesSearch = 
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone.includes(searchTerm) ||
      `${lead.vehicleYear} ${lead.vehicleMake} ${lead.vehicleModel}`.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || lead.status === statusFilter;
    const matchesEvent = eventFilter === "all" || lead.eventSlug === eventFilter;
    const matchesService = serviceFilter === "all" || lead.serviceType === serviceFilter;

    return matchesSearch && matchesStatus && matchesEvent && matchesService;
  });

  // Export to CSV
  const exportToCSV = () => {
    if (displayedLeads.length === 0) return;
    
    const headers = ["ID", "Name", "Email", "Phone", "Vehicle Year", "Vehicle Make", "Vehicle Model", "Service Type", "Estimated Budget", "Event Slug", "Event Name", "Status", "Created At", "Details"];
    const rows = displayedLeads.map(l => [
      l.id,
      `"${l.name.replace(/"/g, '""')}"`,
      l.email,
      `'${l.phone}`, // force string in excel
      l.vehicleYear,
      l.vehicleMake,
      l.vehicleModel,
      `"${l.serviceType}"`,
      `"${l.estimatedBudget || ''}"`,
      l.eventSlug,
      `"${l.eventName}"`,
      l.status,
      l.createdAt,
      `"${(l.additionalDetails || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `white_rabbit_leads_${eventFilter}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle adding new event
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventName || !newEventSlug) return;
    
    await onAddEvent({
      name: newEventName,
      slug: newEventSlug,
      location: newEventLocation,
      date: newEventDate,
      description: newEventDesc,
      themeColor: newEventColor
    });

    // Reset Form
    setNewEventName("");
    setNewEventSlug("");
    setNewEventLocation("");
    setNewEventDate("");
    setNewEventDesc("");
    setShowEventModal(false);
  };

  // Helper for status styling
  const getStatusBadge = (status: Lead["status"]) => {
    switch (status) {
      case "new":
        return <span className="bg-[#29A195]/10 text-[#29A195] border border-[#29A195]/30 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full">New</span>;
      case "contacted":
        return <span className="bg-blue-500/10 text-blue-400 border border-blue-500/30 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full">Contacted</span>;
      case "quoted":
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full">Quoted</span>;
      case "won":
        return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full font-sans flex items-center gap-1 w-fit"><CheckCircle2 className="h-3 w-3" /> Won</span>;
      case "lost":
        return <span className="bg-neutral-800 text-neutral-500 border border-neutral-700 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full">Lost</span>;
    }
  };

  // Custom visual distribution metric
  const serviceDistribution = leads.reduce((acc, l) => {
    acc[l.serviceType] = (acc[l.serviceType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const maxServiceCount = Math.max(...Object.values(serviceDistribution), 1);

  return (
    <div className="space-y-8" id="admin-dashboard">
      {/* SECTION 1: HEADER & SELECTOR */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-neutral-800 pb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
            Organizer Lead Console
            <button 
              onClick={handleRefresh} 
              className={`p-1.5 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors cursor-pointer ${isRefreshing ? "animate-spin" : ""}`}
              title="Refresh leads list"
            >
              <RefreshCw className="h-5 w-5" />
            </button>
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            Tracking live quotes and registrations from your active events
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Active Event Toggle */}
          <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 rounded-xl p-2">
            <span className="text-xs text-neutral-400 pl-2">Active Event:</span>
            <select
              value={currentEvent.slug}
              onChange={(e) => onSelectEvent(e.target.value)}
              className="bg-black/60 text-white font-semibold text-sm border border-neutral-800 px-3 py-1.5 rounded-lg focus:outline-none focus:border-[#29A195]"
            >
              {events.map(evt => (
                <option key={evt.id} value={evt.slug}>{evt.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setShowEventModal(true)}
            className="bg-neutral-800 hover:bg-neutral-700 text-white font-medium text-sm px-4 py-2.5 rounded-xl border border-neutral-700 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <PlusCircle className="h-4 w-4 text-[#29A195]" />
            New Event
          </button>
        </div>
      </div>

      {/* SECTION 2: STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Leads */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#29A195]"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-neutral-400">Total Leads</p>
              <p className="text-3xl font-black text-white mt-2">{totalLeads}</p>
            </div>
            <div className="p-3 bg-neutral-800 rounded-xl text-[#29A195] border border-neutral-700">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="text-xs text-neutral-400 mt-4 flex items-center gap-1.5">
            <span className="text-[#29A195] font-semibold">{newLeadsCount}</span> new inquiries awaiting review
          </div>
        </div>

        {/* Won Leads */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-neutral-400">Deals Won</p>
              <p className="text-3xl font-black text-white mt-2">{wonLeadsCount}</p>
            </div>
            <div className="p-3 bg-neutral-800 rounded-xl text-emerald-400 border border-neutral-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="text-xs text-neutral-400 mt-4">
            <span className="text-emerald-400 font-semibold">{contactedCount + quotedCount}</span> actively engaged in pipeline
          </div>
        </div>

        {/* Total Est Pipeline */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-neutral-400">Pipeline Value</p>
              <p className="text-3xl font-black text-white mt-2">
                ${estimatedPipeline.toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-neutral-800 rounded-xl text-amber-400 border border-neutral-700">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="text-xs text-neutral-400 mt-4">
            Based on attendee requested budgets
          </div>
        </div>

        {/* Won Revenue Pipeline */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-neutral-400">Revenue Won</p>
              <p className="text-3xl font-black text-white mt-2">
                ${wonPipeline.toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-neutral-800 rounded-xl text-blue-400 border border-neutral-700">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="text-xs text-neutral-400 mt-4">
            Conversion Rate: <span className="text-white font-semibold">{totalLeads > 0 ? Math.round((wonLeadsCount / totalLeads) * 100) : 0}%</span>
          </div>
        </div>
      </div>

      {/* SECTION 3: VISUAL METRICS / SPLIT CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Service Interest Distribution chart */}
        <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl shadow-lg lg:col-span-1">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#29A195]" />
            Service Interest
          </h3>
          <div className="space-y-4">
            {Object.keys(serviceDistribution).length === 0 ? (
              <p className="text-sm text-neutral-500 py-8 text-center">No service data collected yet.</p>
            ) : (
              Object.entries(serviceDistribution)
                .sort((a, b) => b[1] - a[1])
                .map(([service, count]) => {
                  const percent = Math.round((count / totalLeads) * 100);
                  const barWidth = `${Math.max((count / maxServiceCount) * 100, 5)}%`;
                  return (
                    <div key={service} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-neutral-300 truncate max-w-[200px]">{service}</span>
                        <span className="text-neutral-400">{count} ({percent}%)</span>
                      </div>
                      <div className="w-full bg-black/60 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-[#29A195] h-full rounded-full" 
                          style={{ width: barWidth }}
                        ></div>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>

        {/* Lead Budget pipeline value visualization */}
        <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl shadow-lg lg:col-span-2">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-[#29A195]" />
            Lead Budget Tier Distribution
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 h-full max-h-[160px] items-end pt-4">
            {["Under $1,500", "$1,500 - $3,000", "$3,000 - $5,000", "$5,000+"].map(tier => {
              const count = leads.filter(l => l.estimatedBudget === tier).length;
              const percent = totalLeads > 0 ? (count / totalLeads) * 100 : 0;
              const barHeight = totalLeads > 0 ? `${Math.max(percent, 8)}%` : "5%";
              
              return (
                <div key={tier} className="flex flex-col items-center h-full justify-end group">
                  <span className="text-xs font-bold text-white mb-1 group-hover:text-[#29A195] transition-colors">
                    {count}
                  </span>
                  <div className="w-12 bg-black/40 rounded-t-lg relative overflow-hidden flex items-end justify-center min-h-[50px] max-h-[120px]" style={{ height: "100px" }}>
                    <div 
                      className="bg-gradient-to-t from-[#6F109E] to-[#29A195] w-full rounded-t-lg transition-all duration-500 hover:brightness-110" 
                      style={{ height: barHeight }}
                    ></div>
                  </div>
                  <span className="text-[10px] text-neutral-400 mt-2 text-center truncate w-full" title={tier}>
                    {tier}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION 4: TABLE FILTERS */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="p-5 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-4">
          <h3 className="font-bold text-white text-lg">Lead Records</h3>
          
          <button
            onClick={exportToCSV}
            disabled={displayedLeads.length === 0}
            className="bg-neutral-800 hover:bg-neutral-700 text-white font-medium text-xs px-4 py-2.5 rounded-xl border border-neutral-700 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="h-4 w-4 text-[#29A195]" />
            Export Filtered CSV
          </button>
        </div>

        <div className="p-5 bg-black/20 border-b border-neutral-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search bar */}
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, vehicle or email..."
              className="w-full bg-black/60 text-sm text-white placeholder-neutral-500 border border-neutral-800 rounded-xl pl-9 pr-4 py-2.5 focus:outline-none focus:border-[#29A195]"
            />
            <Search className="absolute left-3 top-3 h-4 w-4 text-neutral-500" />
          </div>

          {/* Event Filter */}
          <div className="relative">
            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="w-full bg-black/60 text-sm text-white border border-neutral-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#29A195] appearance-none"
            >
              <option value="all">All Events</option>
              {events.map(e => (
                <option key={e.id} value={e.slug}>{e.name}</option>
              ))}
            </select>
            <div className="absolute right-3 top-3.5 pointer-events-none text-neutral-500">
              <Filter className="h-3.5 w-3.5" />
            </div>
          </div>

          {/* Service Filter */}
          <div className="relative">
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="w-full bg-black/60 text-sm text-white border border-neutral-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#29A195] appearance-none"
            >
              <option value="all">All Services</option>
              <option value="Color Change Wrap">Color Change Wrap</option>
              <option value="Commercial Fleet Wrap">Commercial / Fleet Graphics</option>
              <option value="Paint Protection Film">Paint Protection Film (PPF)</option>
              <option value="Window Tinting">Window Tinting</option>
              <option value="Architectural Wrap">Wall / Interior Wrap</option>
              <option value="Other Custom Work">Other Custom Work</option>
            </select>
            <div className="absolute right-3 top-3.5 pointer-events-none text-neutral-500">
              <Filter className="h-3.5 w-3.5" />
            </div>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-black/60 text-sm text-white border border-neutral-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#29A195] appearance-none"
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="quoted">Quoted</option>
              <option value="won">Won</option>
              <option value="lost">Lost</option>
            </select>
            <div className="absolute right-3 top-3.5 pointer-events-none text-neutral-500">
              <Filter className="h-3.5 w-3.5" />
            </div>
          </div>
        </div>

        {/* SECTION 5: DATA TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-800 bg-black/40 text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                <th className="px-6 py-4">Lead Info</th>
                <th className="px-6 py-4">Vehicle Info</th>
                <th className="px-6 py-4">Service Needed</th>
                <th className="px-6 py-4">Budget</th>
                <th className="px-6 py-4">Source Event</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {displayedLeads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-sm text-neutral-500">
                    No matching leads found. Get out there and scan that QR code!
                  </td>
                </tr>
              ) : (
                displayedLeads.map((lead) => (
                  <tr 
                    key={lead.id} 
                    className="hover:bg-neutral-800/20 transition-colors group text-sm cursor-pointer"
                    onClick={() => setSelectedLead(lead)}
                  >
                    <td className="px-6 py-4">
                      <div className="font-bold text-white group-hover:text-[#29A195] transition-colors">{lead.name}</div>
                      <div className="text-xs text-neutral-400 mt-0.5">{lead.email}</div>
                      {lead.phone && <div className="text-[11px] text-neutral-500 font-mono">{lead.phone}</div>}
                    </td>
                    <td className="px-6 py-4 text-neutral-300 font-medium">
                      {lead.vehicleYear || lead.vehicleMake || lead.vehicleModel ? (
                        <>
                          <div>{lead.vehicleYear} {lead.vehicleMake}</div>
                          <div className="text-xs text-neutral-400 font-normal">{lead.vehicleModel}</div>
                        </>
                      ) : (
                        <span className="text-neutral-500 italic">Not provided</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-white font-medium">{lead.serviceType}</span>
                    </td>
                    <td className="px-6 py-4 text-neutral-300 font-semibold font-mono">
                      {lead.estimatedBudget || <span className="text-neutral-500 italic font-normal">TBD</span>}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-neutral-400 bg-neutral-800 border border-neutral-700 px-2 py-1 rounded-md max-w-[150px] truncate block" title={lead.eventName}>
                        {lead.eventSlug}
                      </span>
                    </td>
                    <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={lead.status}
                        onChange={(e) => onUpdateLeadStatus(lead.id, e.target.value as Lead["status"])}
                        className="bg-black text-xs font-semibold text-white border border-neutral-800 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#29A195]"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="quoted">Quoted</option>
                        <option value="won">Won</option>
                        <option value="lost">Lost</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelectedLead(lead)}
                          className="p-2 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors"
                          title="View Details"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete lead: ${lead.name}?`)) {
                              onDeleteLead(lead.id);
                            }
                          }}
                          className="p-2 hover:bg-red-500/10 rounded-lg text-neutral-500 hover:text-red-400 transition-colors"
                          title="Delete Lead"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 6: MODALS */}
      
      {/* Lead Detail Modal */}
      {selectedLead && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto shadow-2xl">
            <button
              onClick={() => setSelectedLead(null)}
              className="absolute top-4 right-4 p-2 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                {getStatusBadge(selectedLead.status)}
                <span className="text-[10px] text-neutral-500 font-mono">{selectedLead.id}</span>
              </div>
              <h2 className="text-xl font-black text-white">{selectedLead.name}</h2>
              <p className="text-xs text-neutral-400 mt-1">Submitted: {new Date(selectedLead.createdAt).toLocaleString()}</p>
            </div>

            <div className="space-y-5 border-t border-b border-neutral-800 py-5 my-5">
              <div className="grid grid-cols-3 gap-2 text-sm">
                <span className="text-neutral-400 font-medium">Email:</span>
                <a href={`mailto:${selectedLead.email}`} className="col-span-2 text-[#29A195] hover:underline font-semibold flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" />
                  {selectedLead.email}
                </a>

                <span className="text-neutral-400 font-medium">Phone:</span>
                <span className="col-span-2 text-white">
                  {selectedLead.phone ? (
                    <a href={`tel:${selectedLead.phone}`} className="hover:underline font-semibold flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" />
                      {selectedLead.phone}
                    </a>
                  ) : (
                    <span className="text-neutral-500 italic">Not provided</span>
                  )}
                </span>

                <span className="text-neutral-400 font-medium">Vehicle:</span>
                <span className="col-span-2 text-white font-semibold">
                  {selectedLead.vehicleYear || selectedLead.vehicleMake || selectedLead.vehicleModel ? (
                    `${selectedLead.vehicleYear} ${selectedLead.vehicleMake} ${selectedLead.vehicleModel}`
                  ) : (
                    <span className="text-neutral-500 italic">Not provided</span>
                  )}
                </span>

                <span className="text-neutral-400 font-medium">Service Needed:</span>
                <span className="col-span-2 text-white font-semibold">{selectedLead.serviceType}</span>

                <span className="text-neutral-400 font-medium">Project Budget:</span>
                <span className="col-span-2 text-[#29A195] font-black font-mono">{selectedLead.estimatedBudget || "TBD"}</span>

                <span className="text-neutral-400 font-medium">Event Source:</span>
                <span className="col-span-2 text-neutral-400">
                  {selectedLead.eventName} ({selectedLead.eventSlug})
                </span>
              </div>

              {selectedLead.additionalDetails && (
                <div className="bg-black/40 border border-neutral-800 rounded-xl p-4">
                  <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2">Design Notes & Requests</h4>
                  <p className="text-sm text-neutral-300 leading-relaxed font-sans select-text whitespace-pre-wrap">
                    {selectedLead.additionalDetails}
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-3 justify-between items-center flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-400">Quick status:</span>
                <select
                  value={selectedLead.status}
                  onChange={(e) => {
                    onUpdateLeadStatus(selectedLead.id, e.target.value as Lead["status"]);
                    setSelectedLead(prev => prev ? { ...prev, status: e.target.value as Lead["status"] } : null);
                  }}
                  className="bg-black text-xs font-semibold text-white border border-neutral-800 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#29A195]"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="quoted">Quoted</option>
                  <option value="won">Won</option>
                  <option value="lost">Lost</option>
                </select>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    if (window.confirm("Are you sure you want to delete this lead record?")) {
                      await onDeleteLead(selectedLead.id);
                      setSelectedLead(null);
                    }
                  }}
                  className="bg-red-500/10 hover:bg-red-500 text-neutral-400 hover:text-white font-semibold text-xs px-3 py-2 rounded-lg border border-red-500/30 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
                <button
                  onClick={() => setSelectedLead(null)}
                  className="bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs px-4 py-2 rounded-lg border border-neutral-700 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Event Creation Modal */}
      {showEventModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
            <button
              onClick={() => setShowEventModal(false)}
              className="absolute top-4 right-4 p-2 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[#29A195]" />
              Configure New Event
            </h2>
            <p className="text-xs text-neutral-400 mb-6">Create distinct tracking campaigns and unique QR codes for each trade show or car meetup.</p>

            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                  Event Name
                </label>
                <input
                  type="text"
                  required
                  value={newEventName}
                  onChange={(e) => {
                    setNewEventName(e.target.value);
                    setNewEventSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").substring(0, 30));
                  }}
                  placeholder="e.g. SEMA Show 2026"
                  className="w-full bg-black/40 border border-neutral-800 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#29A195]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                  URL Campaign Slug
                </label>
                <input
                  type="text"
                  required
                  value={newEventSlug}
                  onChange={(e) => setNewEventSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, "-"))}
                  placeholder="e.g. sema-2026"
                  className="w-full bg-black/40 border border-neutral-800 rounded-lg px-3 py-2 text-white text-sm font-mono focus:outline-none focus:border-[#29A195]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                    Location
                  </label>
                  <input
                    type="text"
                    value={newEventLocation}
                    onChange={(e) => setNewEventLocation(e.target.value)}
                    placeholder="e.g. Las Vegas, NV"
                    className="w-full bg-black/40 border border-neutral-800 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#29A195]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                    Date
                  </label>
                  <input
                    type="text"
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    placeholder="e.g. Nov 3-6, 2026"
                    className="w-full bg-black/40 border border-neutral-800 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#29A195]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                  placeholder="e.g. Lead page for SEMA booth attendees"
                  className="w-full bg-black/40 border border-neutral-800 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#29A195]"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs px-4 py-2 rounded-lg border border-neutral-700 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#29A195] hover:bg-[#29A195]/90 text-white font-extrabold text-xs px-5 py-2 rounded-lg transition-colors cursor-pointer shadow-lg shadow-[#29A195]/10"
                >
                  Create Event Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
