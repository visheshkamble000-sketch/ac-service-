import React, { useState, useMemo, useCallback } from "react";
import {
  Wind, Snowflake, Wrench, Droplets, Cpu, Fan, Gauge, Volume2, Zap,
  Sparkles, PlusCircle, MinusCircle, MapPin, Calendar, Clock, CheckCircle2,
  User, Phone, LogOut, ArrowLeft, AlertCircle, Navigation, ClipboardList,
  ChevronRight, Lock, ShieldCheck, Loader2, X, ListChecks
} from "lucide-react";

/* ---------------------------------- data ---------------------------------- */

const SERVICES = [
  { id: "gas-refill", title: "AC Gas Refill", problem: "Low cooling due to refrigerant leak", desc: "Full gas top-up with leak check and pressure test.", est: "45–60 min", price: 1499, icon: Droplets },
  { id: "not-cooling", title: "AC Not Cooling", problem: "Warm air despite unit running", desc: "Diagnosis of compressor, gas level and airflow issues.", est: "30–45 min", price: 499, icon: Snowflake },
  { id: "water-leak", title: "Water Leakage", problem: "Water dripping from indoor unit", desc: "Drain line cleaning and condensate tray inspection.", est: "40 min", price: 699, icon: Droplets },
  { id: "installation", title: "AC Installation", problem: "New unit needs setup", desc: "Complete installation with copper piping and testing.", est: "2–3 hrs", price: 2499, icon: Wrench },
  { id: "uninstallation", title: "AC Uninstallation", problem: "Unit removal for shifting or disposal", desc: "Safe gas recovery and careful unit removal.", est: "1 hr", price: 999, icon: MinusCircle },
  { id: "pcb-repair", title: "PCB Repair", problem: "Unit not powering on or erratic behaviour", desc: "Circuit board diagnosis and component-level repair.", est: "1–2 hrs", price: 1899, icon: Cpu },
  { id: "fan-motor", title: "Fan Motor Repair", problem: "Weak airflow or motor noise", desc: "Motor inspection, bearing check and replacement.", est: "45 min", price: 1299, icon: Fan },
  { id: "compressor", title: "Compressor Repair", problem: "Unit runs but doesn't cool at all", desc: "Compressor diagnostics and repair or replacement quote.", est: "2+ hrs", price: 2999, icon: Gauge },
  { id: "general-service", title: "AC General Service", problem: "Routine upkeep for performance", desc: "Filter cleaning, coil check and full inspection.", est: "40 min", price: 599, icon: Sparkles },
  { id: "deep-cleaning", title: "Deep Cleaning", problem: "Dust, allergens or musty smell", desc: "Jet-wash of coils, blower and filters, indoor + outdoor.", est: "60–75 min", price: 899, icon: PlusCircle },
  { id: "noise-issue", title: "Noise Issue", problem: "Rattling, buzzing or grinding sounds", desc: "Source diagnosis across fan, mounts and compressor.", est: "30 min", price: 499, icon: Volume2 },
  { id: "power-issue", title: "Power Issue", problem: "Unit trips the breaker or won't start", desc: "Electrical line, capacitor and wiring diagnosis.", est: "45 min", price: 799, icon: Zap },
];

const TIME_SLOTS = [
  "08:00 AM – 10:00 AM",
  "10:00 AM – 12:00 PM",
  "12:00 PM – 02:00 PM",
  "02:00 PM – 04:00 PM",
  "04:00 PM – 06:00 PM",
  "06:00 PM – 08:00 PM",
];

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const formatDateLabel = (iso) => {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
};

let idCounter = 100;
const nextId = () => `TCK-${String(idCounter++).padStart(4, "0")}`;

const seedAppointments = () => {
  const t = todayStr();
  return [
    {
      id: nextId(), customerName: "Rohan Deshpande", mobile: "9822011234",
      serviceId: "not-cooling", date: t, slot: TIME_SLOTS[1], notes: "Second floor flat, please call before arriving.",
      lat: 18.5204, lng: 73.8567, status: "booked", createdAt: Date.now() - 500000,
    },
    {
      id: nextId(), customerName: "Anita Kulkarni", mobile: "9876543210",
      serviceId: "gas-refill", date: t, slot: TIME_SLOTS[3], notes: "",
      lat: 18.5679, lng: 73.9143, status: "booked", createdAt: Date.now() - 200000,
    },
  ];
};

/* ------------------------------- styling ------------------------------- */

const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');

    .acapp {
      --bg: #F5FAFB;
      --surface: #FFFFFF;
      --ink: #0B2436;
      --ink-soft: #4C6473;
      --primary: #0E7AA6;
      --primary-dark: #0A5A7D;
      --primary-tint: #E4F3F8;
      --accent: #FF6A3D;
      --accent-dark: #E14F22;
      --success: #16875A;
      --success-tint: #E4F7EE;
      --line: #DCE6EA;
      font-family: 'Inter', sans-serif;
      color: var(--ink);
      background: var(--bg);
      min-height: 100vh;
      height: auto;
      overflow-x: hidden;
      -webkit-tap-highlight-color: transparent;
    }
    .acapp button, .acapp a, .acapp .slot-btn, .acapp .ticket-card {
      touch-action: manipulation;
      cursor: pointer;
      -webkit-user-select: none;
      user-select: none;
    }
    .acapp input, .acapp textarea, .acapp select {
      font-size: 16px; /* prevents iOS auto-zoom on focus */
      touch-action: manipulation;
    }
    .acapp .font-display { font-family: 'Space Grotesk', sans-serif; letter-spacing: -0.01em; }
    .acapp .font-mono { font-family: 'IBM Plex Mono', monospace; }

    .acapp .surface { background: var(--surface); }
    .acapp .ring-line { border: 1px solid var(--line); }
    .acapp .text-primary { color: var(--primary); }
    .acapp .text-soft { color: var(--ink-soft); }
    .acapp .text-accent { color: var(--accent); }
    .acapp .text-success { color: var(--success); }
    .acapp .bg-primary { background: var(--primary); }
    .acapp .bg-primary-dark { background: var(--primary-dark); }
    .acapp .bg-primary-tint { background: var(--primary-tint); }
    .acapp .bg-accent { background: var(--accent); }
    .acapp .bg-success-tint { background: var(--success-tint); }

    .acapp .btn-primary {
      background: var(--primary); color: #fff; transition: background .15s ease, transform .1s ease;
    }
    .acapp .btn-primary:hover { background: var(--primary-dark); }
    .acapp .btn-primary:active { transform: scale(0.98); }

    .acapp .btn-accent {
      background: var(--accent); color: #fff; transition: background .15s ease, transform .1s ease;
    }
    .acapp .btn-accent:hover { background: var(--accent-dark); }
    .acapp .btn-accent:active { transform: scale(0.98); }

    .acapp .ticket-card {
      position: relative;
      background: var(--surface);
      border: 1px solid var(--line);
      transition: box-shadow .18s ease, transform .18s ease, border-color .18s ease;
    }
    .acapp .ticket-card:hover {
      box-shadow: 0 12px 28px -12px rgba(11,36,54,0.18);
      transform: translateY(-2px);
      border-color: var(--primary);
    }
    .acapp .ticket-notch {
      position: absolute; top: 50%; transform: translateY(-50%);
      width: 16px; height: 16px; background: var(--bg); border-radius: 999px;
    }
    .acapp .ticket-notch.left { left: -9px; border-right: 1px solid var(--line); }
    .acapp .ticket-notch.right { right: -9px; border-left: 1px solid var(--line); }
    .acapp .ticket-perf {
      border-left: 2px dashed var(--line);
    }

    .acapp .slot-btn {
      transition: all .15s ease;
    }
    .acapp .slot-btn[data-state="available"] { border-color: var(--line); background: var(--surface); color: var(--ink); }
    .acapp .slot-btn[data-state="available"]:hover { border-color: var(--primary); background: var(--primary-tint); }
    .acapp .slot-btn[data-state="selected"] { border-color: var(--primary); background: var(--primary); color: #fff; }
    .acapp .slot-btn[data-state="taken"] { border-color: var(--line); background: #F0F3F4; color: #A9B7BE; cursor: not-allowed; }

    .acapp .fade-in { animation: acFadeIn .25s ease both; }
    @keyframes acFadeIn { from { opacity: 0; transform: translateY(6px);} to { opacity: 1; transform: translateY(0);} }

    .acapp input, .acapp select, .acapp textarea {
      font-family: 'Inter', sans-serif;
    }
    .acapp input:focus, .acapp select:focus, .acapp textarea:focus, .acapp button:focus-visible {
      outline: 2px solid var(--primary); outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .acapp * { animation: none !important; transition: none !important; }
    }
  `}</style>
);

/* ------------------------------ small pieces ------------------------------ */

const StatusPill = ({ status }) => {
  const map = {
    booked: { label: "Booked", cls: "bg-primary-tint text-primary" },
    completed: { label: "Completed", cls: "bg-success-tint text-success" },
  };
  const s = map[status] || map.booked;
  return (
    <span className={`font-mono text-[11px] font-semibold px-2 py-1 rounded-full ${s.cls}`}>
      {s.label.toUpperCase()}
    </span>
  );
};

const Field = ({ label, icon: Icon, children }) => (
  <label className="block">
    <span className="flex items-center gap-1.5 text-xs font-semibold text-soft uppercase tracking-wide mb-1.5">
      {Icon && <Icon size={13} />} {label}
    </span>
    {children}
  </label>
);

/* --------------------------------- Login --------------------------------- */

function Login({ onLogin }) {
  const [role, setRole] = useState("customer");
  const [name, setName] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = () => {
    if (!name.trim() || !idNumber.trim() || !password.trim()) {
      setError("Please fill in every field to continue.");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    setError("");
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLogin({ role, name: name.trim(), idNumber: idNumber.trim() });
    }, 500);
  };

  return (
    <div className="min-h-screen w-full flex items-start sm:items-center justify-center p-4 py-10 overflow-y-auto">
      <div className="w-full max-w-md fade-in">
        <div className="flex items-center gap-2 justify-center mb-6">
          <div className="bg-primary text-white rounded-xl p-2">
            <Wind size={22} />
          </div>
          <span className="font-display text-xl font-700 tracking-tight">CoolCrew Service</span>
        </div>

        <div className="surface ring-line rounded-2xl shadow-lg p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-1 bg-primary-tint rounded-xl p-1 mb-6">
            <button
              type="button"
              onClick={() => setRole("customer")}
              className={`py-2 rounded-lg text-sm font-semibold transition ${role === "customer" ? "bg-primary text-white" : "text-primary"}`}
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => setRole("technician")}
              className={`py-2 rounded-lg text-sm font-semibold transition ${role === "technician" ? "bg-primary text-white" : "text-primary"}`}
            >
              Technician
            </button>
          </div>

          <h1 className="font-display text-2xl font-700 mb-1">
            {role === "customer" ? "Book a service" : "Technician sign in"}
          </h1>
          <p className="text-sm text-soft mb-6">
            {role === "customer"
              ? "Sign in to browse services and schedule a visit."
              : "Sign in to view today's dispatch queue."}
          </p>

          <div className="space-y-4">
            <Field label="Full name" icon={User}>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="Your name"
                className="w-full rounded-lg ring-line border px-3 py-2.5 text-sm"
              />
            </Field>
            <Field label={role === "customer" ? "Mobile number" : "Employee ID"} icon={role === "customer" ? Phone : ShieldCheck}>
              <input
                value={idNumber}
                inputMode={role === "customer" ? "numeric" : "text"}
                onChange={(e) => setIdNumber(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder={role === "customer" ? "10-digit mobile number" : "e.g. TECH-104"}
                className="w-full rounded-lg ring-line border px-3 py-2.5 text-sm"
              />
            </Field>
            <Field label="Password" icon={Lock}>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="••••••••"
                className="w-full rounded-lg ring-line border px-3 py-2.5 text-sm"
              />
            </Field>

            {error && (
              <div className="flex items-start gap-2 text-sm text-accent bg-orange-50 rounded-lg px-3 py-2">
                <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
              </div>
            )}

            <button
              type="button"
              onClick={submit}
              disabled={loading}
              className="btn-primary w-full rounded-lg py-3 text-sm font-semibold flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <ChevronRight size={16} />}
              {loading ? "Signing in…" : `Continue as ${role === "customer" ? "customer" : "technician"}`}
            </button>
          </div>
        </div>
        <p className="text-center text-xs text-soft mt-4">
          Role-based access · Session data stays local to this demo
        </p>
      </div>
    </div>
  );
}

/* ------------------------------- Top bar ------------------------------- */

function TopBar({ profile, onLogout, right }) {
  return (
    <div className="surface ring-line border-b sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-primary text-white rounded-lg p-1.5">
            <Wind size={18} />
          </div>
          <span className="font-display font-700 text-base">CoolCrew Service</span>
        </div>
        <div className="flex items-center gap-3">
          {right}
          <div className="hidden sm:flex items-center gap-2 text-sm text-soft border-l ring-line pl-3">
            <User size={14} /> {profile.name}
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 text-sm font-medium text-soft hover:text-accent transition"
          >
            <LogOut size={15} /> <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------- Service card ---------------------------- */

function ServiceCard({ service, onBook }) {
  const Icon = service.icon;
  return (
    <div className="ticket-card rounded-2xl overflow-hidden flex">
      <div className="flex-1 p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="bg-primary-tint text-primary rounded-xl p-2.5">
            <Icon size={20} />
          </div>
        </div>
        <h3 className="font-display font-700 text-lg leading-snug">{service.title}</h3>
        <p className="text-sm text-soft mt-1">{service.problem}</p>
        <p className="text-[13px] text-soft mt-2 leading-relaxed">{service.desc}</p>
        <div className="flex items-center gap-1.5 text-xs text-soft mt-3 font-mono">
          <Clock size={13} /> Est. {service.est}
        </div>
      </div>
      <div className="ticket-perf w-[136px] shrink-0 flex flex-col items-center justify-between p-4">
        <span className="text-[10px] font-semibold text-soft uppercase tracking-wide">Charge</span>
        <span className="font-display font-700 text-2xl text-primary text-center leading-none">
          ₹{service.price.toLocaleString("en-IN")}
        </span>
        <button
          onClick={() => onBook(service)}
          className="btn-accent text-xs font-semibold rounded-full px-4 py-2 w-full"
        >
          Book
        </button>
      </div>
    </div>
  );
}

/* ------------------------------ Location box ------------------------------ */

function LocationCapture({ location, onCapture }) {
  const [status, setStatus] = useState("idle"); // idle | loading | error
  const [errMsg, setErrMsg] = useState("");

  const capture = () => {
    if (!navigator.geolocation) {
      setStatus("error");
      setErrMsg("Geolocation isn't supported in this browser.");
      return;
    }
    setStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onCapture({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setStatus("idle");
      },
      (err) => {
        setStatus("error");
        setErrMsg(err.message || "Location permission was denied.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="ring-line border rounded-xl p-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-soft uppercase tracking-wide">
          <MapPin size={13} /> Live location
        </span>
        <button
          type="button"
          onClick={capture}
          className="btn-primary text-xs font-semibold rounded-full px-3.5 py-2 flex items-center gap-1.5"
        >
          {status === "loading" ? <Loader2 size={13} className="animate-spin" /> : <Navigation size={13} />}
          {location ? "Update location" : "Share live location"}
        </button>
      </div>

      {status === "error" && (
        <p className="text-xs text-accent mt-2 flex items-center gap-1"><AlertCircle size={12} /> {errMsg}</p>
      )}

      {location && (
        <div className="mt-3 rounded-lg overflow-hidden ring-line border">
          <iframe
            title="location-preview"
            width="100%"
            height="160"
            style={{ border: 0, display: "block" }}
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${location.lng - 0.01}%2C${location.lat - 0.01}%2C${location.lng + 0.01}%2C${location.lat + 0.01}&layer=mapnik&marker=${location.lat}%2C${location.lng}`}
          />
          <div className="px-3 py-2 bg-primary-tint font-mono text-[11px] text-primary flex justify-between">
            <span>{location.lat.toFixed(5)}, {location.lng.toFixed(5)}</span>
            <span className="flex items-center gap-1"><CheckCircle2 size={12} /> Captured</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------ Booking form ------------------------------ */

function BookingForm({ profile, presetService, appointments, onSubmit, onCancel }) {
  const [serviceId, setServiceId] = useState(presetService?.id || SERVICES[0].id);
  const [customerName, setCustomerName] = useState(profile.name || "");
  const [mobile, setMobile] = useState(profile.role === "customer" ? profile.idNumber : "");
  const [date, setDate] = useState(todayStr());
  const [slot, setSlot] = useState(null);
  const [notes, setNotes] = useState("");
  const [location, setLocation] = useState(null);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const takenSlots = useMemo(
    () => new Set(appointments.filter((a) => a.date === date && a.status === "booked").map((a) => a.slot)),
    [appointments, date]
  );

  const selectedService = SERVICES.find((s) => s.id === serviceId);

  const submit = () => {
    if (!customerName.trim() || !mobile.trim()) {
      setError("Name and mobile number are required.");
      return;
    }
    if (!/^\d{10}$/.test(mobile.trim())) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    if (!slot) {
      setError("Choose an available time slot to continue.");
      return;
    }
    // final re-check against latest appointments (prevents double-booking)
    const stillTaken = appointments.some((a) => a.date === date && a.slot === slot && a.status === "booked");
    if (stillTaken) {
      setError("This time slot is already booked. Please select another available slot.");
      setSlot(null);
      return;
    }
    setError("");
    onSubmit({
      customerName: customerName.trim(),
      mobile: mobile.trim(),
      serviceId,
      date,
      slot,
      notes: notes.trim(),
      lat: location?.lat ?? null,
      lng: location?.lng ?? null,
    });
    setConfirmed(true);
  };

  if (confirmed) {
    return (
      <div className="max-w-lg mx-auto text-center py-16 px-4 fade-in">
        <div className="bg-success-tint text-success rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 size={32} />
        </div>
        <h2 className="font-display text-2xl font-700">Appointment confirmed</h2>
        <p className="text-soft mt-2 text-sm">
          {selectedService.title} · {formatDateLabel(date)} · {slot}
        </p>
        <button onClick={onCancel} className="btn-primary rounded-full px-6 py-2.5 text-sm font-semibold mt-6">
          Back to dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 fade-in">
      <button onClick={onCancel} className="flex items-center gap-1.5 text-sm text-soft hover:text-primary mb-4">
        <ArrowLeft size={15} /> Back to services
      </button>

      <h1 className="font-display text-2xl font-700 mb-1">Book appointment</h1>
      <p className="text-sm text-soft mb-6">Fill in the details below — a technician will be dispatched to your slot.</p>

      <div className="surface ring-line border rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Customer name" icon={User}>
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)}
              className="w-full rounded-lg ring-line border px-3 py-2.5 text-sm" />
          </Field>
          <Field label="Mobile number" icon={Phone}>
            <input value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="10-digit number"
              className="w-full rounded-lg ring-line border px-3 py-2.5 text-sm" />
          </Field>
        </div>

        <Field label="Service" icon={Wrench}>
          <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}
            className="w-full rounded-lg ring-line border px-3 py-2.5 text-sm bg-white">
            {SERVICES.map((s) => (
              <option key={s.id} value={s.id}>{s.title} — ₹{s.price.toLocaleString("en-IN")}</option>
            ))}
          </select>
        </Field>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Appointment date" icon={Calendar}>
            <input
              type="date"
              min={todayStr()}
              value={date}
              onChange={(e) => { setDate(e.target.value); setSlot(null); }}
              className="w-full rounded-lg ring-line border px-3 py-2.5 text-sm"
            />
          </Field>
          <div>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-soft uppercase tracking-wide mb-1.5">
              <Clock size={13} /> Charge for this service
            </span>
            <div className="w-full rounded-lg bg-primary-tint px-3 py-2.5 text-sm font-mono font-semibold text-primary">
              ₹{selectedService.price.toLocaleString("en-IN")}
            </div>
          </div>
        </div>

        <div>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-soft uppercase tracking-wide mb-2">
            <Clock size={13} /> Time slot for {formatDateLabel(date)}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {TIME_SLOTS.map((s) => {
              const taken = takenSlots.has(s);
              const state = taken ? "taken" : slot === s ? "selected" : "available";
              return (
                <button
                  type="button"
                  key={s}
                  disabled={taken}
                  data-state={state}
                  onClick={() => setSlot(s)}
                  className="slot-btn border rounded-lg px-2 py-2.5 text-xs font-semibold font-mono"
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        <Field label="Notes (optional)" icon={ClipboardList}>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
            placeholder="Gate code, floor, parking instructions…"
            className="w-full rounded-lg ring-line border px-3 py-2.5 text-sm resize-none" />
        </Field>

        <LocationCapture location={location} onCapture={setLocation} />

        {error && (
          <div className="flex items-start gap-2 text-sm text-accent bg-orange-50 rounded-lg px-3 py-2.5">
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
          </div>
        )}

        <button type="button" onClick={submit} className="btn-accent w-full rounded-lg py-3 text-sm font-semibold">
          Confirm appointment
        </button>
      </div>
    </div>
  );
}

/* --------------------------- Customer dashboard --------------------------- */

function CustomerDashboard({ profile, appointments, onStartBooking }) {
  const myAppointments = appointments
    .filter((a) => a.mobile === profile.idNumber)
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
      <div className="bg-primary-dark rounded-2xl p-6 sm:p-8 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 fade-in" style={{ background: "linear-gradient(120deg, var(--primary-dark), var(--primary))" }}>
        <div>
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wide mb-1">Welcome back, {profile.name.split(" ")[0]}</p>
          <h1 className="font-display text-white text-2xl sm:text-3xl font-700 leading-tight">Need your AC looked at?</h1>
          <p className="text-white/80 text-sm mt-1">Pick a service or jump straight to booking a slot.</p>
        </div>
        <button
          onClick={() => onStartBooking(null)}
          className="btn-accent rounded-full px-6 py-3 text-sm font-semibold flex items-center gap-2 shrink-0"
        >
          <Calendar size={16} /> Book appointment
        </button>
      </div>

      <h2 className="font-display text-lg font-700 mb-4">Choose a service</h2>
      <div className="grid sm:grid-cols-2 gap-4 mb-10">
        {SERVICES.map((s) => (
          <ServiceCard key={s.id} service={s} onBook={onStartBooking} />
        ))}
      </div>

      <h2 className="font-display text-lg font-700 mb-4">My appointments</h2>
      {myAppointments.length === 0 ? (
        <div className="ring-line border rounded-2xl p-8 text-center text-sm text-soft">
          No appointments yet — book a service above to get started.
        </div>
      ) : (
        <div className="space-y-3">
          {myAppointments.map((a) => {
            const svc = SERVICES.find((s) => s.id === a.serviceId);
            return (
              <div key={a.id} className="surface ring-line border rounded-xl p-4 flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <p className="font-semibold text-sm">{svc?.title}</p>
                  <p className="text-xs text-soft font-mono mt-0.5">{formatDateLabel(a.date)} · {a.slot}</p>
                </div>
                <StatusPill status={a.status} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* --------------------------- Technician pieces --------------------------- */

function AppointmentCard({ appointment, onOpen }) {
  const svc = SERVICES.find((s) => s.id === appointment.serviceId);
  return (
    <button
      onClick={() => onOpen(appointment.id)}
      className="ticket-card rounded-2xl p-4 w-full text-left flex items-center gap-4"
    >
      <div className="bg-primary-tint text-primary rounded-xl p-2.5 shrink-0">
        {svc?.icon ? <svc.icon size={20} /> : <Wrench size={20} />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm truncate">{appointment.customerName}</p>
        <p className="text-xs text-soft truncate">{svc?.title}</p>
      </div>
      <div className="text-right shrink-0">
        <p className="font-mono text-xs font-semibold text-primary">{appointment.slot}</p>
        <div className="mt-1"><StatusPill status={appointment.status} /></div>
      </div>
      <ChevronRight size={16} className="text-soft shrink-0" />
    </button>
  );
}

function AppointmentDetail({ appointment, onComplete, onBack }) {
  const svc = SERVICES.find((s) => s.id === appointment.serviceId);
  const hasLocation = appointment.lat != null && appointment.lng != null;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 fade-in">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-soft hover:text-primary mb-4">
        <ArrowLeft size={15} /> Back to today's appointments
      </button>

      <div className="flex items-center justify-between mb-4">
        <h1 className="font-display text-2xl font-700">{svc?.title}</h1>
        <StatusPill status={appointment.status} />
      </div>

      <div className="surface ring-line border rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold text-soft uppercase tracking-wide mb-1 flex items-center gap-1.5"><User size={13}/>Customer</p>
            <p className="text-sm font-medium">{appointment.customerName}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-soft uppercase tracking-wide mb-1 flex items-center gap-1.5"><Phone size={13}/>Mobile</p>
            <a href={`tel:${appointment.mobile}`} className="text-sm font-medium text-primary font-mono">{appointment.mobile}</a>
          </div>
          <div>
            <p className="text-xs font-semibold text-soft uppercase tracking-wide mb-1 flex items-center gap-1.5"><Calendar size={13}/>Date</p>
            <p className="text-sm font-medium">{formatDateLabel(appointment.date)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-soft uppercase tracking-wide mb-1 flex items-center gap-1.5"><Clock size={13}/>Time slot</p>
            <p className="text-sm font-medium font-mono">{appointment.slot}</p>
          </div>
        </div>

        {appointment.notes && (
          <div>
            <p className="text-xs font-semibold text-soft uppercase tracking-wide mb-1 flex items-center gap-1.5"><ClipboardList size={13}/>Customer notes</p>
            <p className="text-sm bg-primary-tint rounded-lg px-3 py-2.5">{appointment.notes}</p>
          </div>
        )}

        <div>
          <p className="text-xs font-semibold text-soft uppercase tracking-wide mb-2 flex items-center gap-1.5"><MapPin size={13}/>Live location</p>
          {hasLocation ? (
            <div className="rounded-lg overflow-hidden ring-line border">
              <iframe
                title="tech-location"
                width="100%"
                height="200"
                style={{ border: 0, display: "block" }}
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${appointment.lng - 0.01}%2C${appointment.lat - 0.01}%2C${appointment.lng + 0.01}%2C${appointment.lat + 0.01}&layer=mapnik&marker=${appointment.lat}%2C${appointment.lng}`}
              />
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${appointment.lat},${appointment.lng}`}
                target="_blank" rel="noreferrer"
                className="btn-primary flex items-center justify-center gap-2 text-sm font-semibold py-2.5"
              >
                <Navigation size={15} /> Open in Google Maps
              </a>
            </div>
          ) : (
            <p className="text-sm text-soft bg-orange-50 text-accent rounded-lg px-3 py-2.5 flex items-center gap-2">
              <AlertCircle size={14} /> Customer hasn't shared a live location for this booking.
            </p>
          )}
        </div>

        {appointment.status === "booked" ? (
          <button
            onClick={() => onComplete(appointment.id)}
            className="w-full rounded-xl py-4 text-base font-semibold flex items-center justify-center gap-2"
            style={{ background: "var(--success)", color: "#fff" }}
          >
            <CheckCircle2 size={20} /> Work completed
          </button>
        ) : (
          <div className="w-full rounded-xl py-4 text-sm font-semibold flex items-center justify-center gap-2 bg-success-tint text-success">
            <CheckCircle2 size={18} /> Job marked complete
          </div>
        )}
      </div>
    </div>
  );
}

function TechnicianDashboard({ profile, appointments, onOpen, selectedId, onComplete, onBack }) {
  const t = todayStr();
  const todays = appointments
    .filter((a) => a.date === t)
    .sort((a, b) => TIME_SLOTS.indexOf(a.slot) - TIME_SLOTS.indexOf(b.slot));

  const pending = todays.filter((a) => a.status === "booked");
  const completed = todays.filter((a) => a.status === "completed");

  const selected = selectedId ? appointments.find((a) => a.id === selectedId) : null;
  if (selected) {
    return <AppointmentDetail appointment={selected} onComplete={onComplete} onBack={onBack} />;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <p className="text-xs font-semibold text-soft uppercase tracking-wide mb-1">{formatDateLabel(t)}</p>
          <h1 className="font-display text-2xl font-700">Today's appointments</h1>
        </div>
        <div className="flex gap-3">
          <div className="surface ring-line border rounded-xl px-4 py-2 text-center">
            <p className="font-display text-xl font-700 text-primary">{pending.length}</p>
            <p className="text-[10px] font-semibold text-soft uppercase">Pending</p>
          </div>
          <div className="surface ring-line border rounded-xl px-4 py-2 text-center">
            <p className="font-display text-xl font-700 text-success">{completed.length}</p>
            <p className="text-[10px] font-semibold text-soft uppercase">Done</p>
          </div>
        </div>
      </div>

      {pending.length === 0 && completed.length === 0 && (
        <div className="ring-line border rounded-2xl p-10 text-center text-sm text-soft flex flex-col items-center gap-2">
          <ListChecks size={22} className="text-soft" />
          No more appointments scheduled for today.
        </div>
      )}

      {pending.length > 0 && (
        <div className="space-y-3 mb-8">
          {pending.map((a) => <AppointmentCard key={a.id} appointment={a} onOpen={onOpen} />)}
        </div>
      )}

      {pending.length === 0 && completed.length > 0 && (
        <div className="ring-line border rounded-2xl p-8 text-center text-sm text-success bg-success-tint mb-8 flex flex-col items-center gap-2">
          <CheckCircle2 size={22} />
          No more appointments scheduled for today.
        </div>
      )}

      {completed.length > 0 && (
        <>
          <h2 className="font-display text-sm font-700 text-soft uppercase tracking-wide mb-3">Completed today</h2>
          <div className="space-y-3 opacity-80">
            {completed.map((a) => <AppointmentCard key={a.id} appointment={a} onOpen={onOpen} />)}
          </div>
        </>
      )}
    </div>
  );
}

/* ----------------------------------- App ----------------------------------- */

export default function App() {
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState(seedAppointments);
  const [view, setView] = useState("dashboard"); // dashboard | booking
  const [bookingPreset, setBookingPreset] = useState(null);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);

  const handleLogin = (p) => { setProfile(p); setView("dashboard"); };
  const handleLogout = () => { setProfile(null); setView("dashboard"); setSelectedAppointmentId(null); };

  const startBooking = (service) => { setBookingPreset(service); setView("booking"); };

  const submitBooking = useCallback((data) => {
    setAppointments((prev) => [
      ...prev,
      { id: nextId(), status: "booked", createdAt: Date.now(), ...data },
    ]);
  }, []);

  const completeAppointment = useCallback((id) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status: "completed" } : a)));
    setSelectedAppointmentId(null);
  }, []);

  if (!profile) {
    return (
      <div className="acapp">
        <GlobalStyle />
        <Login onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className="acapp">
      <GlobalStyle />
      <TopBar
        profile={profile}
        onLogout={handleLogout}
        right={
          <span className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary-tint rounded-full px-3 py-1.5">
            <ShieldCheck size={13} /> {profile.role === "customer" ? "Customer" : "Technician"}
          </span>
        }
      />

      {profile.role === "customer" ? (
        view === "booking" ? (
          <BookingForm
            profile={profile}
            presetService={bookingPreset}
            appointments={appointments}
            onSubmit={submitBooking}
            onCancel={() => setView("dashboard")}
          />
        ) : (
          <CustomerDashboard profile={profile} appointments={appointments} onStartBooking={startBooking} />
        )
      ) : (
        <TechnicianDashboard
          profile={profile}
          appointments={appointments}
          onOpen={setSelectedAppointmentId}
          selectedId={selectedAppointmentId}
          onComplete={completeAppointment}
          onBack={() => setSelectedAppointmentId(null)}
        />
      )}
    </div>
  );
}
