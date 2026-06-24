import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { Lead, EventConfig } from "./src/types.js";

const app = express();
const PORT = 3000;

// Enable JSON body parsing
app.use(express.json());

// Enable CORS middleware for Elementor integration compatibility
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    res.sendStatus(200);
    return;
  }
  next();
});

// Path to JSON data files
const LEADS_FILE = path.join(process.cwd(), "leads.json");
const EVENTS_FILE = path.join(process.cwd(), "events.json");

// Helper to initialize files if they do not exist
function initDatabase() {
  if (!fs.existsSync(LEADS_FILE)) {
    fs.writeFileSync(LEADS_FILE, JSON.stringify([], null, 2), "utf8");
  }
  if (!fs.existsSync(EVENTS_FILE)) {
    const defaultEvents: EventConfig[] = [
      {
        id: "evt_1",
        slug: "general-event",
        name: "White Rabbit Wraps Live Event",
        location: "Placentia, CA",
        date: "June 2026",
        description: "Official White Rabbit Wraps Event Lead Form",
        isActive: true,
        themeColor: "#22c55e" // Lime/Green
      }
    ];
    fs.writeFileSync(EVENTS_FILE, JSON.stringify(defaultEvents, null, 2), "utf8");
  }
}

initDatabase();

// Database read helpers
function getLeads(): Lead[] {
  try {
    const data = fs.readFileSync(LEADS_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading leads file:", err);
    return [];
  }
}

function saveLeads(leads: Lead[]) {
  try {
    fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing leads file:", err);
  }
}

function getEvents(): EventConfig[] {
  try {
    const data = fs.readFileSync(EVENTS_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading events file:", err);
    return [];
  }
}

function saveEvents(events: EventConfig[]) {
  try {
    fs.writeFileSync(EVENTS_FILE, JSON.stringify(events, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing events file:", err);
  }
}

// API Routes
app.get("/api/leads", (req, res) => {
  res.json(getLeads());
});

app.post("/api/leads", (req, res) => {
  const { name, email, phone, vehicleYear, vehicleMake, vehicleModel, serviceType, additionalDetails, eventSlug, eventName, estimatedBudget } = req.body;
  
  if (!name || !email) {
    res.status(400).json({ error: "Name and email are required fields." });
    return;
  }

  const leads = getLeads();
  const newLead: Lead = {
    id: `lead_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name,
    email,
    phone: phone || "",
    vehicleYear: vehicleYear || "",
    vehicleMake: vehicleMake || "",
    vehicleModel: vehicleModel || "",
    serviceType: serviceType || "Other",
    additionalDetails: additionalDetails || "",
    eventSlug: eventSlug || "general-event",
    eventName: eventName || "White Rabbit Wraps Live Event",
    status: "new",
    createdAt: new Date().toISOString(),
    estimatedBudget: estimatedBudget || ""
  };

  leads.unshift(newLead); // Add to the beginning
  saveLeads(leads);

  res.status(201).json(newLead);
});

app.put("/api/leads/:id", (req, res) => {
  const { id } = req.params;
  const { status, name, email, phone, vehicleYear, vehicleMake, vehicleModel, serviceType, additionalDetails, estimatedBudget } = req.body;

  const leads = getLeads();
  const leadIndex = leads.findIndex(l => l.id === id);

  if (leadIndex === -1) {
    res.status(404).json({ error: "Lead not found." });
    return;
  }

  const updatedLead = {
    ...leads[leadIndex],
    ...(status && { status }),
    ...(name && { name }),
    ...(email && { email }),
    ...(phone !== undefined && { phone }),
    ...(vehicleYear !== undefined && { vehicleYear }),
    ...(vehicleMake !== undefined && { vehicleMake }),
    ...(vehicleModel !== undefined && { vehicleModel }),
    ...(serviceType !== undefined && { serviceType }),
    ...(additionalDetails !== undefined && { additionalDetails }),
    ...(estimatedBudget !== undefined && { estimatedBudget })
  };

  leads[leadIndex] = updatedLead;
  saveLeads(leads);

  res.json(updatedLead);
});

app.delete("/api/leads/:id", (req, res) => {
  const { id } = req.params;
  const leads = getLeads();
  const filtered = leads.filter(l => l.id !== id);

  if (leads.length === filtered.length) {
    res.status(404).json({ error: "Lead not found." });
    return;
  }

  saveLeads(filtered);
  res.json({ success: true, message: "Lead deleted successfully." });
});

app.get("/api/events", (req, res) => {
  res.json(getEvents());
});

app.post("/api/events", (req, res) => {
  const { name, slug, location, date, description, isActive, themeColor } = req.body;

  if (!name || !slug) {
    res.status(400).json({ error: "Event name and slug are required." });
    return;
  }

  const events = getEvents();
  
  // Disable other events if this is marked active (optional, let's keep list flexible)
  const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-_]/g, "-");

  const existingIndex = events.findIndex(e => e.slug === cleanSlug);
  
  const newEvent: EventConfig = {
    id: existingIndex !== -1 ? events[existingIndex].id : `evt_${Date.now()}`,
    slug: cleanSlug,
    name,
    location: location || "TBD",
    date: date || "TBD",
    description: description || "",
    isActive: isActive !== undefined ? isActive : true,
    themeColor: themeColor || "#22c55e"
  };

  if (existingIndex !== -1) {
    events[existingIndex] = newEvent;
  } else {
    events.push(newEvent);
  }

  saveEvents(events);
  res.status(201).json(newEvent);
});

app.get("/api/stats", (req, res) => {
  const leads = getLeads();
  const stats = {
    totalLeads: leads.length,
    newLeads: leads.filter(l => l.status === "new").length,
    contactedLeads: leads.filter(l => l.status === "contacted").length,
    quotedLeads: leads.filter(l => l.status === "quoted").length,
    wonLeads: leads.filter(l => l.status === "won").length,
    lostLeads: leads.filter(l => l.status === "lost").length,
    serviceDistribution: {} as Record<string, number>,
    leadsOverTime: [] as Array<{ date: string; count: number }>
  };

  // Service distribution
  leads.forEach(l => {
    const s = l.serviceType || "Other";
    stats.serviceDistribution[s] = (stats.serviceDistribution[s] || 0) + 1;
  });

  // Leads over time (last 14 days)
  const last14Days: Record<string, number> = {};
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    last14Days[dateStr] = 0;
  }

  leads.forEach(l => {
    if (l.createdAt) {
      const dateStr = l.createdAt.split("T")[0];
      if (dateStr in last14Days) {
        last14Days[dateStr]++;
      }
    }
  });

  stats.leadsOverTime = Object.entries(last14Days).map(([date, count]) => ({
    date,
    count
  }));

  res.json(stats);
});

// Configure Vite middleware in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`White Rabbit Server running on http://localhost:${PORT}`);
  });
}

startServer();
