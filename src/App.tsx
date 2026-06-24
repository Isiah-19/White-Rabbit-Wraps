import React, { useState, useEffect } from "react";
import { 
  Lock, Unlock, Shield, Calendar, QrCode, FileSpreadsheet, Settings, 
  Sparkles, CheckCircle, RefreshCw, AlertTriangle, ChevronRight, X, LayoutDashboard, Database
} from "lucide-react";
import { Lead, EventConfig } from "./types";
import LeadForm from "./components/LeadForm";
import AdminDashboard from "./components/AdminDashboard";
import QRCodeHub from "./components/QRCodeHub";
import WhiteRabbitLogo from "./components/Logo";

const CORRECT_PIN = "whiterabbit"; // Security passcode for Isiah/Boss

export default function App() {
  // Application Data States
  const [leads, setLeads] = useState<Lead[]>([]);
  const [events, setEvents] = useState<EventConfig[]>([]);
  const [currentEvent, setCurrentEvent] = useState<EventConfig | null>(null);
  const [appUrl, setAppUrl] = useState<string>("");

  // UI Flow States
  const [currentView, setCurrentView] = useState<"lead-form" | "admin">("lead-form");
  const [adminUnlocked, setAdminUnlocked] = useState<boolean>(false);
  const [showPinGate, setShowPinGate] = useState<boolean>(false);
  const [enteredPin, setEnteredPin] = useState<string>("");
  const [pinError, setPinError] = useState<string>("");
  const [adminTab, setAdminTab] = useState<"dashboard" | "qr-sharing">("dashboard");

  // Loading / Error States
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  // Determine dynamic application URL and load initial records
  useEffect(() => {
    // Determine the base app URL
    const origin = window.location.origin;
    setAppUrl(origin);

    // Retrieve admin unlock status from session storage so it persists during the event shift
    const unlocked = sessionStorage.getItem("wr_admin_unlocked") === "true";
    if (unlocked) {
      setAdminUnlocked(true);
    }

    fetchInitialData();
  }, []);

  // Sync current event based on URL query parameter `?event=slug`
  useEffect(() => {
    if (events.length === 0) return;

    const params = new URLSearchParams(window.location.search);
    const eventParam = params.get("event");

    if (eventParam) {
      const found = events.find(e => e.slug === eventParam.toLowerCase());
      if (found) {
        setCurrentEvent(found);
      } else {
        // Fallback to active event or first event
        const active = events.find(e => e.isActive) || events[0];
        setCurrentEvent(active);
      }
    } else {
      // Default to active event
      const active = events.find(e => e.isActive) || events[0];
      setCurrentEvent(active);
    }
  }, [events]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      setError("");

      const [leadsRes, eventsRes] = await Promise.all([
        fetch("/api/leads"),
        fetch("/api/events")
      ]);

      if (!leadsRes.ok || !eventsRes.ok) {
        throw new Error("Failed to connect to the backend lead system.");
      }

      const leadsData: Lead[] = await leadsRes.json();
      const eventsData: EventConfig[] = await eventsRes.json();

      setLeads(leadsData);
      setEvents(eventsData);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while loading application database.");
    } finally {
      setLoading(false);
    }
  };

  // API handler wrappers
  const handleAddNewLeadLocal = (newLead: Lead) => {
    setLeads(prev => [newLead, ...prev]);
  };

  const handleDeleteLead = async (id: string) => {
    try {
      const response = await fetch(`/api/leads/${id}`, {
        method: "DELETE"
      });
      if (!response.ok) throw new Error("Could not delete lead from system.");
      setLeads(prev => prev.filter(l => l.id !== id));
    } catch (err: any) {
      alert(err.message || "Error deleting lead.");
    }
  };

  const handleUpdateLeadStatus = async (id: string, status: Lead["status"]) => {
    try {
      const response = await fetch(`/api/leads/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (!response.ok) throw new Error("Failed to update status.");
      
      const updated: Lead = await response.json();
      setLeads(prev => prev.map(l => l.id === id ? updated : l));
    } catch (err: any) {
      alert(err.message || "Error updating lead status.");
    }
  };

  const handleAddNewEvent = async (eventDetails: Omit<EventConfig, "id" | "isActive">) => {
    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(eventDetails)
      });
      if (!response.ok) throw new Error("Failed to configure new event.");
      
      const newEvent: EventConfig = await response.json();
      setEvents(prev => {
        const index = prev.findIndex(e => e.slug === newEvent.slug);
        if (index !== -1) {
          const updated = [...prev];
          updated[index] = newEvent;
          return updated;
        }
        return [...prev, newEvent];
      });
      
      // Auto-set the new event as current
      setCurrentEvent(newEvent);
    } catch (err: any) {
      alert(err.message || "Error adding event.");
    }
  };

  const handleSelectActiveEvent = (slug: string) => {
    const found = events.find(e => e.slug === slug);
    if (found) {
      setCurrentEvent(found);
    }
  };

  // Gate Unlock Verification
  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredPin.toLowerCase() === CORRECT_PIN) {
      setAdminUnlocked(true);
      setShowPinGate(false);
      setPinError("");
      sessionStorage.setItem("wr_admin_unlocked", "true");
      setCurrentView("admin");
    } else {
      setPinError("Invalid passcode. Please check and try again.");
    }
  };

  const handleLockAdmin = () => {
    setAdminUnlocked(false);
    setCurrentView("lead-form");
    sessionStorage.removeItem("wr_admin_unlocked");
  };

  const handleOpenOrganizerConsole = () => {
    if (adminUnlocked) {
      setCurrentView("admin");
    } else {
      setShowPinGate(true);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      currentView === "lead-form" 
        ? "bg-white text-neutral-900 selection:bg-[#29A195] selection:text-white" 
        : "bg-neutral-950 text-neutral-100 selection:bg-[#29A195] selection:text-neutral-950"
    }`}>
      
      {/* GLOBAL BANNER / HEADER NAVIGATION */}
      <header className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors duration-300 ${
        currentView === "lead-form"
          ? "bg-white/90 border-neutral-100 text-neutral-900"
          : "bg-neutral-900/60 border-neutral-800 text-neutral-100"
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo & Brand */}
          <div className="flex items-center cursor-pointer" onClick={() => setCurrentView("lead-form")}>
            <WhiteRabbitLogo 
              className="h-10 w-10" 
              theme={currentView === "lead-form" ? "light" : "dark"} 
            />
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4">
            {currentView === "admin" ? (
              <button
                onClick={() => setCurrentView("lead-form")}
                className="bg-[#29A195] hover:bg-[#29A195]/90 text-white font-extrabold text-xs md:text-sm px-4 py-2 rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
              >
                Go To Lead Form
              </button>
            ) : (
              <button
                onClick={handleOpenOrganizerConsole}
                className="bg-neutral-50 hover:bg-neutral-100 text-neutral-800 font-semibold text-xs md:text-sm px-4 py-2 rounded-lg border border-neutral-200 transition-colors flex items-center gap-2 cursor-pointer"
              >
                {adminUnlocked ? <LayoutDashboard className="h-4 w-4 text-[#29A195]" /> : <Lock className="h-4 w-4 text-neutral-400" />}
                Organizer Portal
              </button>
            )}

            {adminUnlocked && (
              <button
                onClick={handleLockAdmin}
                className="text-neutral-400 hover:text-red-400 p-2 rounded-lg transition-colors cursor-pointer"
                title="Lock Console"
              >
                <Unlock className={`h-4 w-4 ${currentView === "lead-form" ? "text-[#29A195]" : "text-[#29A195]"}`} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* CORE LAYOUT STAGE */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {loading ? (
          <div className="flex flex-col items-center justify-center h-96 gap-4">
            <RefreshCw className="h-8 w-8 text-[#29A195] animate-spin" />
            <p className="text-sm text-neutral-500">Initializing White Rabbit Lead System...</p>
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-6 rounded-2xl max-w-lg mx-auto text-center space-y-4">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
            <h3 className="text-lg font-bold">System Connection Failed</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">{error}</p>
            <button 
              onClick={fetchInitialData} 
              className="bg-red-500 hover:bg-red-400 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <RefreshCw className="h-3 w-3" /> Retry Connection
            </button>
          </div>
        ) : currentView === "lead-form" && currentEvent ? (
          
          /* VIEW 1: CUSTOMER LEAD CAPTURE FORM */
          <div className="space-y-6">
            <LeadForm 
              currentEvent={currentEvent} 
              onSubmitSuccess={handleAddNewLeadLocal} 
            />
            
            {/* Quick Helper Banner for testing / onboarding */}
            <div className="max-w-4xl mx-auto bg-neutral-50 border border-neutral-100 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#29A195]/10 text-[#29A195] rounded-lg shrink-0">
                  <Database className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider">Event Campaign Tracking</h4>
                  <p className="text-xs text-neutral-500 leading-relaxed">
                    This page automatically registers submissions under the active campaign <span className="text-[#29A195] font-mono font-bold">"{currentEvent.slug}"</span>.
                  </p>
                </div>
              </div>
              <button
                onClick={handleOpenOrganizerConsole}
                className="text-xs text-[#29A195] hover:text-[#29A195]/80 font-semibold flex items-center gap-1 cursor-pointer"
              >
                Generate Event QR Code
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : currentView === "admin" && currentEvent ? (
          
          /* VIEW 2: ORGANIZER CONSOLE */
          <div className="space-y-8 animate-fade-in">
            {/* Console Sub-Navigation */}
            <div className="bg-neutral-900 border border-neutral-800 p-1.5 rounded-2xl flex gap-1 max-w-md">
              <button
                onClick={() => setAdminTab("dashboard")}
                className={`flex-1 py-3 px-4 rounded-xl text-xs md:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  adminTab === "dashboard" 
                    ? "bg-[#29A195] text-white shadow-lg shadow-[#29A195]/10" 
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard & Records
              </button>
              <button
                onClick={() => setAdminTab("qr-sharing")}
                className={`flex-1 py-3 px-4 rounded-xl text-xs md:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  adminTab === "qr-sharing" 
                    ? "bg-[#29A195] text-white shadow-lg shadow-[#29A195]/10" 
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <QrCode className="h-4 w-4" />
                QR Code & URL
              </button>
            </div>

            {adminTab === "dashboard" ? (
              <AdminDashboard 
                leads={leads}
                events={events}
                currentEvent={currentEvent}
                onRefresh={fetchInitialData}
                onDeleteLead={handleDeleteLead}
                onUpdateLeadStatus={handleUpdateLeadStatus}
                onAddEvent={handleAddNewEvent}
                onSelectEvent={handleSelectActiveEvent}
              />
            ) : (
              <QRCodeHub 
                currentEvent={currentEvent} 
                appUrl={appUrl} 
              />
            )}
          </div>
        ) : null}
      </main>

      {/* FOOTER */}
      <footer className={`border-t py-6 mt-12 transition-colors duration-300 ${
        currentView === "lead-form"
          ? "border-neutral-100 bg-neutral-50 text-neutral-500"
          : "border-neutral-900 bg-neutral-950 text-neutral-500"
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <p>© 2026 White Rabbit Wraps Inc. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="https://whiterabbitwraps.com/" target="_blank" rel="noreferrer" className="hover:text-[#29A195] transition-colors">Official Website</a>
            <span className={currentView === "lead-form" ? "text-neutral-200" : "text-neutral-800"}>|</span>
            <button onClick={handleOpenOrganizerConsole} className="hover:text-[#29A195] transition-colors cursor-pointer">Organizer Access</button>
          </div>
        </div>
      </footer>

      {/* PIN ENTRY GATE MODAL */}
      {showPinGate && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-sm p-6 relative shadow-2xl">
            <button
              onClick={() => {
                setShowPinGate(false);
                setPinError("");
                setEnteredPin("");
              }}
              className="absolute top-4 right-4 p-2 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center mb-6">
              <div className="inline-flex p-3 bg-[#29A195]/10 text-[#29A195] rounded-2xl mb-3 border border-[#29A195]/20">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Organizer Verification</h3>
              <p className="text-xs text-neutral-400 mt-1">Please authenticate to access lead registers and download QR codes.</p>
            </div>

            <form onSubmit={handleVerifyPin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                  Enter Event Access PIN
                </label>
                <input
                  type="password"
                  required
                  autoFocus
                  value={enteredPin}
                  onChange={(e) => setEnteredPin(e.target.value)}
                  placeholder="e.g. whiterabbit"
                  className="w-full bg-black/60 border border-neutral-800 rounded-xl px-4 py-3 text-white text-center text-lg tracking-widest font-mono focus:outline-none focus:border-[#29A195]"
                />
                {pinError && (
                  <p className="text-xs text-red-400 mt-1.5 font-medium flex items-center gap-1">
                    <span className="w-1 h-1 bg-red-400 rounded-full"></span>
                    {pinError}
                  </p>
                )}
              </div>

              <div className="bg-neutral-900/60 border border-neutral-800/80 p-3 rounded-lg text-[11px] text-neutral-500 leading-normal">
                🔑 System Access: Admin passcode is <span className="text-[#29A195] font-mono font-bold">whiterabbit</span>.
              </div>

              <button
                type="submit"
                className="w-full bg-[#29A195] hover:bg-[#29A195]/90 text-white font-extrabold py-3 rounded-xl transition-all cursor-pointer shadow-lg shadow-[#29A195]/15 text-sm"
              >
                Authenticate Console
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
