// ============================================================
// EventArc Frontend Logic (public/app.js)
// ============================================================
// Implements:
//   - Module A: Event Catalog & Publication (Feed, search, filter, CR publication, editing, deletion)
//   - Module B: Student Identity & Role Security (11-digit Campus ID, @nub.ac.bd, role UI switching)
//   - Module C: Transactional RSVP & Live Organizer Roster Matrix (One-click RSVP, cancellation, printable roster)
// ============================================================

// ---- DOM Helpers --------------------------------------------
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ---- Feather-style Inline SVGs -------------------------------
const ICONS = {
  dashboard:
    '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
  events:
    '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  ticket:
    '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z"/><path d="M13 5v14"/><path d="M3 12h2"/><path d="M19 12h2"/></svg>',
  roster:
    '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M9 12h6"/><path d="M9 16h6"/></svg>',
  create:
    '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  menu: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  calendar:
    '<svg class="w-4 h-4 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  pin: '<svg class="w-4 h-4 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  users:
    '<svg class="w-4 h-4 text-purple-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  spark:
    '<svg class="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  layers:
    '<svg class="w-5 h-5 text-slate-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  check:
    '<svg class="w-5 h-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  lock: '<svg class="w-5 h-5 text-rose-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  logout:
    '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  download:
    '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  printer:
    '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
  trash:
    '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  edit: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  userCheck:
    '<svg class="w-4 h-4 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>',
};

// ---- Global State --------------------------------------------
let eventsCache = [];
let myRsvpsCache = [];
let myEventsCache = [];
let currentUser = null;
let activeRosterData = null;

const AUTH_STORAGE_KEY = "eventarc_token";
const AUTH_USER_KEY = "eventarc_user";

const PAGE_TITLES = {
  dashboard: { title: "Dashboard", subtitle: "Campus Events & Overview" },
  events: { title: "Browse Events", subtitle: "Filterable Campus Feed" },
  "my-rsvps": { title: "My RSVPs", subtitle: "Your Confirmed Event Seats" },
  "my-events": {
    title: "My Events & Rosters",
    subtitle: "Organizer Management & Attendees",
  },
  create: {
    title: "Publish Event",
    subtitle: "Create Institutional Event Listing",
  },
};

// Demo Account Presets
const DEMO_PRESETS = {
  cr1: {
    name: "Naimur Reza",
    campus_id: "42250303007",
    email: "naimur@nub.ac.bd",
    department: "CSE",
    role: "cr",
    password: "eventarc123",
  },
  student1: {
    name: "Tahsin Ahmed",
    campus_id: "42250303001",
    email: "tahsin@nub.ac.bd",
    department: "CSE",
    role: "student",
    password: "eventarc123",
  },
  student2: {
    name: "Nusrat Jahan",
    campus_id: "41123100234",
    email: "nusrat@nub.ac.bd",
    department: "BBA",
    role: "student",
    password: "eventarc123",
  },
};

// ---- Auth Storage & API Fetch Wrapper ------------------------
function getAuthToken() {
  return (
    localStorage.getItem(AUTH_STORAGE_KEY) ||
    sessionStorage.getItem(AUTH_STORAGE_KEY) ||
    ""
  );
}

function setAuthToken(token) {
  localStorage.setItem(AUTH_STORAGE_KEY, token);
  sessionStorage.setItem(AUTH_STORAGE_KEY, token);
}

function clearAuthSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
  sessionStorage.removeItem(AUTH_USER_KEY);
  currentUser = null;
}

async function apiFetch(url, options = {}) {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    clearAuthSession();
    updateAuthUi();
    showToast("Session expired. Please sign in again.", "error");
    throw new Error("Unauthorized");
  }

  return response;
}

// ---- Toast Notification System -------------------------------
function showToast(message, type = "info", duration = 3500) {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  const bg =
    type === "success"
      ? "bg-emerald-950/90 border-emerald-500/50 text-emerald-200"
      : type === "error"
        ? "bg-rose-950/90 border-rose-500/50 text-rose-200"
        : "bg-surface/95 border-accent/50 text-slate-100";

  toast.className = `flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl backdrop-blur-md text-sm pointer-events-auto transition-all duration-300 transform translate-y-2 opacity-0 ${bg}`;

  const icon =
    type === "success"
      ? ICONS.check
      : type === "error"
        ? '<span class="text-rose-400 font-bold">✕</span>'
        : ICONS.spark;

  toast.innerHTML = `
    <div class="shrink-0">${icon}</div>
    <div class="flex-1 font-medium leading-tight">${escapeHtml(message)}</div>
  `;

  container.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    toast.classList.remove("translate-y-2", "opacity-0");
  });

  setTimeout(() => {
    toast.classList.add("translate-y-2", "opacity-0");
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ---- Session Verification ------------------------------------
async function checkAuthSession() {
  const token = getAuthToken();
  if (!token) {
    updateAuthUi();
    return;
  }

  try {
    const res = await apiFetch("/api/auth/me");
    if (res.ok) {
      const data = await res.json();
      currentUser = data.user;
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
    } else {
      clearAuthSession();
    }
  } catch (err) {
    clearAuthSession();
  }

  updateAuthUi();
  if (currentUser) {
    loadAllAppData();
  }
}

function updateAuthUi() {
  const hasToken = Boolean(currentUser && getAuthToken());
  const authScreen = document.getElementById("auth-screen");
  const appShell = document.getElementById("app-shell");

  if (authScreen) authScreen.classList.toggle("hidden", hasToken);
  if (appShell) appShell.classList.toggle("hidden", !hasToken);

  if (!currentUser) return;

  // Header & sidebar user info
  const headerName = document.getElementById("header-user-name");
  const headerRole = document.getElementById("header-role-badge");
  const sidebarName = document.getElementById("sidebar-user-name");
  const sidebarDept = document.getElementById("sidebar-user-dept");
  const sidebarAvatar = document.getElementById("sidebar-user-avatar");
  const welcomeTitle = document.getElementById("welcome-title");

  if (headerName) headerName.textContent = currentUser.name;
  if (sidebarName) sidebarName.textContent = currentUser.name;
  if (sidebarDept)
    sidebarDept.textContent = `${currentUser.department} · ${currentUser.campus_id}`;
  if (welcomeTitle)
    welcomeTitle.textContent = `Welcome, ${currentUser.name.split(" ")[0]}!`;

  const isCr = currentUser.role === "cr";

  if (headerRole) {
    headerRole.textContent = isCr ? "CLASS REPRESENTATIVE" : "STUDENT";
    headerRole.className = isCr
      ? "badge bg-amber-500/20 text-amber-400 border border-amber-500/40"
      : "badge bg-accent/20 text-accent border border-accent/40";
  }

  if (sidebarAvatar) {
    const initials = currentUser.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("");
    sidebarAvatar.textContent = initials || "U";
    sidebarAvatar.className = isCr
      ? "w-9 h-9 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 font-bold text-xs flex items-center justify-center shrink-0"
      : "w-9 h-9 rounded-full bg-accent/20 border border-accent/40 text-accent font-bold text-xs flex items-center justify-center shrink-0";
  }

  // Role-Aware Navigation Elements
  const navMyRsvps = document.getElementById("nav-my-rsvps");
  const navMyEvents = document.getElementById("nav-my-events");
  const navCreate = document.getElementById("nav-create");

  if (navMyRsvps) navMyRsvps.classList.toggle("hidden", isCr);
  if (navMyEvents) navMyEvents.classList.toggle("hidden", !isCr);
  if (navCreate) navCreate.classList.toggle("hidden", !isCr);
}

// ---- Navigation Router ---------------------------------------
function goTo(page) {
  // Prevent students from visiting CR-only pages
  if (
    currentUser &&
    currentUser.role === "student" &&
    (page === "create" || page === "my-events")
  ) {
    showToast("Access restricted: Class Representative role required.", "error");
    page = "dashboard";
  }

  $$(".page").forEach((el) =>
    el.classList.toggle("hidden", el.id !== `page-${page}`),
  );

  $$(".nav-btn").forEach((btn) => {
    const active = btn.dataset.page === page;
    btn.classList.toggle("nav-btn-active", active);
    btn.classList.toggle("text-muted", !active);
  });

  const pageInfo = PAGE_TITLES[page] || {
    title: "EventArc",
    subtitle: "Campus Portal",
  };
  const titleEl = document.getElementById("page-title");
  const subEl = document.getElementById("page-subtitle");
  if (titleEl) titleEl.textContent = pageInfo.title;
  if (subEl) subEl.textContent = pageInfo.subtitle;

  closeSidebar();

  if (page === "events") loadFeed();
  if (page === "my-rsvps") loadMyRsvps();
  if (page === "my-events") loadMyEvents();
  if (page === "dashboard") loadDashboard();
}

function openSidebar() {
  $("#sidebar").classList.remove("-translate-x-full");
  $("#overlay").classList.remove("hidden");
}
function closeSidebar() {
  $("#sidebar").classList.add("-translate-x-full");
  $("#overlay").classList.add("hidden");
}

// ---- Data Loading --------------------------------------------
async function loadAllAppData() {
  await Promise.all([loadFeed(), loadMyRsvps(), loadDashboard()]);
}

async function loadDashboard() {
  try {
    const res = await apiFetch("/api/events");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to load events");

    eventsCache = data.events;
    renderStats();
    renderDashboardRecent();
    renderDashboardRoleActivity();
  } catch (err) {
    const listEl = $("#dashboard-recent-list");
    if (listEl)
      listEl.innerHTML = emptyState(
        "Could not load upcoming events. Please verify backend connection.",
      );
  }
}

async function loadFeed() {
  const statusBadge = $("#feed-status-badge");
  if (statusBadge) statusBadge.textContent = "Loading catalog...";

  const params = new URLSearchParams();
  const search = $("#filter-search")?.value?.trim();
  const dept = $("#filter-dept")?.value;
  const status = $("#filter-status")?.value;
  const from = $("#filter-from")?.value;
  const to = $("#filter-to")?.value;

  if (search) params.set("search", search);
  if (dept) params.set("department", dept);
  if (status) params.set("status", status);
  if (from) params.set("from", from);
  if (to) params.set("to", to);

  try {
    const res = await apiFetch(`/api/events?${params}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to load feed");

    eventsCache = data.events;
    if (statusBadge)
      statusBadge.textContent = `Showing ${data.count} campus event(s)`;

    const listEl = $("#event-list");
    if (listEl) {
      listEl.innerHTML = data.events.length
        ? data.events.map(eventCard).join("")
        : emptyState(
            "No events match your current filter criteria. Try resetting filters.",
          );
    }
  } catch (err) {
    if (statusBadge) statusBadge.textContent = "Error loading events";
    const listEl = $("#event-list");
    if (listEl) listEl.innerHTML = emptyState(`Failed to load: ${err.message}`);
  }
}

async function loadMyRsvps() {
  if (!currentUser || currentUser.role !== "student") return;

  try {
    const res = await apiFetch("/api/events/mine");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to load RSVPs");

    myRsvpsCache = data.events;

    const badge = $("#badge-my-rsvps");
    if (badge) {
      badge.textContent = data.count;
      badge.classList.toggle("hidden", data.count === 0);
    }

    const listEl = $("#my-rsvps-list");
    if (listEl) {
      listEl.innerHTML = data.events.length
        ? data.events.map(myRsvpCard).join("")
        : emptyState(
            "You haven't reserved any events yet. Explore the Browse Events catalog to secure your seat.",
          );
    }
  } catch (err) {
    const listEl = $("#my-rsvps-list");
    if (listEl) listEl.innerHTML = emptyState(`Error: ${err.message}`);
  }
}

async function loadMyEvents() {
  if (!currentUser || currentUser.role !== "cr") return;

  try {
    const res = await apiFetch("/api/events/mine");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to load organizer events");

    myEventsCache = data.events;
    const listEl = $("#my-events-list");
    if (listEl) {
      listEl.innerHTML = data.events.length
        ? data.events.map(myEventOrganizerCard).join("")
        : emptyState(
            "You haven't published any events yet. Click 'Publish Event' to create one.",
          );
    }
  } catch (err) {
    const listEl = $("#my-events-list");
    if (listEl) listEl.innerHTML = emptyState(`Error: ${err.message}`);
  }
}

// ---- Dashboard Renderers -------------------------------------
function renderStats() {
  const now = Date.now();
  const upcoming = eventsCache.filter((e) => new Date(e.event_date) > now);
  const capacity = eventsCache.reduce((sum, e) => sum + Number(e.max_seats), 0);
  const filled = eventsCache.reduce(
    (sum, e) => sum + Number(e.registered_count),
    0,
  );
  const full = eventsCache.filter((e) => e.is_full).length;

  const cards = [
    {
      label: "Upcoming Events",
      value: upcoming.length,
      icon: "spark",
      tint: "text-accent",
      ring: "ring-accent/30 bg-accent/10",
    },
    {
      label: "Total Capacity",
      value: capacity,
      icon: "layers",
      tint: "text-slate-100",
      ring: "ring-line bg-elevated/70",
    },
    {
      label: "Seats Filled",
      value: filled,
      icon: "check",
      tint: "text-emerald-400",
      ring: "ring-emerald-500/30 bg-emerald-500/10",
    },
    {
      label: "Fully Booked",
      value: full,
      icon: "lock",
      tint: "text-rose-400",
      ring: "ring-rose-500/30 bg-rose-500/10",
    },
  ];

  const statCardsEl = $("#stat-cards");
  if (statCardsEl) {
    statCardsEl.innerHTML = cards
      .map(
        (c) => `
      <div class="panel !p-5 flex items-start justify-between">
        <div>
          <p class="text-xs font-bold uppercase tracking-wider text-muted">${c.label}</p>
          <p class="text-3xl font-extrabold ${c.tint} mt-2 font-mono">${c.value}</p>
        </div>
        <div class="w-11 h-11 rounded-2xl ring-1 ${c.ring} grid place-items-center shrink-0 shadow-md">
          ${ICONS[c.icon]}
        </div>
      </div>
    `,
      )
      .join("");
  }
}

function renderDashboardRecent() {
  const now = Date.now();
  const upcoming = eventsCache
    .filter((e) => new Date(e.event_date) > now)
    .sort((a, b) => new Date(a.event_date) - new Date(b.event_date))
    .slice(0, 4);

  const container = $("#dashboard-recent-list");
  if (!container) return;

  container.innerHTML = upcoming.length
    ? upcoming
        .map(
          (e) => `
        <div class="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-elevated/60 border border-line/70 hover:border-accent/40 transition">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 mb-1">
              <span class="badge bg-slate-800 text-accent border border-accent/30 text-[10px]">${escapeHtml(e.department)}</span>
              <span class="text-xs font-semibold text-slate-200 truncate">${escapeHtml(e.title)}</span>
            </div>
            <p class="text-xs text-muted flex items-center gap-2">
              <span>📅 ${formatDateShort(e.event_date)}</span>
              <span>📍 ${escapeHtml(e.venue)}</span>
            </p>
          </div>
          <div class="shrink-0 text-right">
            <span class="text-xs font-mono font-bold ${e.is_full ? "text-rose-400" : "text-emerald-400"}">
              ${e.registered_count}/${e.max_seats} seats
            </span>
          </div>
        </div>
      `,
        )
        .join("")
    : emptyState("No upcoming events scheduled right now.");
}

function renderDashboardRoleActivity() {
  const titleEl = $("#dashboard-role-panel-title");
  const contentEl = $("#dashboard-role-panel-content");
  if (!contentEl) return;

  if (!currentUser) return;

  if (currentUser.role === "cr") {
    if (titleEl) titleEl.textContent = "Organizer Overview";
    const myEvents = eventsCache.filter(
      (e) => e.created_by === currentUser.user_id,
    );
    const totalAttendees = myEvents.reduce(
      (sum, e) => sum + Number(e.registered_count || 0),
      0,
    );

    contentEl.innerHTML = `
      <div class="p-4 rounded-xl bg-elevated/70 border border-amber-500/30 space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-muted">Events Published</span>
          <span class="text-xl font-bold font-mono text-amber-400">${myEvents.length}</span>
        </div>
        <div class="flex items-center justify-between border-t border-line/60 pt-2">
          <span class="text-xs font-bold text-muted">Total Registered Attendees</span>
          <span class="text-xl font-bold font-mono text-emerald-400">${totalAttendees}</span>
        </div>
      </div>
      <div class="space-y-2">
        <button class="btn-primary w-full text-xs !py-2.5" onclick="goTo('create')">
          + Publish New Event
        </button>
        <button class="btn-ghost w-full text-xs !py-2.5" onclick="goTo('my-events')">
          Manage Events &amp; Rosters →
        </button>
      </div>
    `;
  } else {
    if (titleEl) titleEl.textContent = "My Seat Reservations";
    const reservedCount = eventsCache.filter((e) => e.user_has_rsvped).length;

    contentEl.innerHTML = `
      <div class="p-4 rounded-xl bg-elevated/70 border border-accent/30 space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-muted">Active RSVPs</span>
          <span class="text-xl font-bold font-mono text-accent">${reservedCount}</span>
        </div>
        <p class="text-xs text-muted">
          Your seat reservations are guaranteed by institutional Campus ID mapping.
        </p>
      </div>
      <button class="btn-ghost w-full text-xs !py-2.5" onclick="goTo('my-rsvps')">
        View My Registered Passes →
      </button>
    `;
  }
}

// ---- Event Card Template (Catalog View) -----------------------
function eventCard(ev) {
  const full = Boolean(ev.is_full);
  const userRsvped = Boolean(ev.user_has_rsvped);
  const regCount = Number(ev.registered_count || 0);
  const maxSeats = Number(ev.max_seats || 1);
  const pct = Math.min(100, Math.round((regCount / maxSeats) * 100));

  const isCr = currentUser && currentUser.role === "cr";
  const isOwner = currentUser && ev.created_by === currentUser.user_id;

  let actionHtml = "";

  if (isCr) {
    // CR actions: View Roster, Edit, Delete
    actionHtml = `
      <div class="flex items-center gap-2 mt-4 pt-3 border-t border-line/60">
        <button class="btn-primary flex-1 !py-2 !text-xs" onclick="openRosterModal(${ev.event_id})">
          ${ICONS.roster} View Attendee Roster
        </button>
        <button class="btn-ghost !py-2 !px-2.5 text-slate-300 hover:text-white" title="Edit Event" onclick="openEditModal(${ev.event_id})">
          ${ICONS.edit}
        </button>
        <button class="btn-danger !py-2 !px-2.5" title="Delete Event" onclick="deleteEvent(${ev.event_id})">
          ${ICONS.trash}
        </button>
      </div>
    `;
  } else {
    // Student actions: One-Click RSVP / Cancel RSVP
    if (userRsvped) {
      actionHtml = `
        <div class="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-line/60">
          <span class="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 rounded-xl">
            ${ICONS.check} Seat Reserved
          </span>
          <button class="btn-danger !py-1.5 !px-3 text-xs" onclick="handleCancelRsvp(${ev.event_id})">
            Cancel RSVP
          </button>
        </div>
      `;
    } else if (full) {
      actionHtml = `
        <div class="mt-4 pt-3 border-t border-line/60">
          <button disabled class="w-full rounded-xl bg-elevated border border-line py-2 text-xs font-bold text-muted cursor-not-allowed flex items-center justify-center gap-1.5">
            ${ICONS.lock} Capacity Reached (Closed)
          </button>
        </div>
      `;
    } else {
      actionHtml = `
        <div class="mt-4 pt-3 border-t border-line/60">
          <button class="btn-primary w-full !py-2 text-xs" onclick="handleRsvp(${ev.event_id})">
            ${ICONS.ticket} RSVP Now (One-Click)
          </button>
        </div>
      `;
    }
  }

  // Color progress bar depending on percentage
  const barGradient =
    pct >= 100
      ? "from-rose-500 to-red-600"
      : pct > 80
        ? "from-amber-500 to-amber-600"
        : "from-accent to-emerald-400";

  return `
    <article class="panel relative flex flex-col justify-between overflow-hidden hover:border-accent/50 hover:shadow-2xl hover:shadow-accent/10 transition-all duration-200">
      <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${barGradient}"></div>

      <div>
        <div class="flex items-start justify-between gap-2 mb-2">
          <span class="badge bg-elevated border border-line text-accent text-[11px] font-mono">
            ${escapeHtml(ev.department)}
          </span>
          ${
            userRsvped
              ? '<span class="badge bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">✓ RESERVED</span>'
              : full
                ? '<span class="badge bg-rose-500/20 text-rose-300 border border-rose-500/40">FULL</span>'
                : '<span class="badge bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">OPEN</span>'
          }
        </div>

        <h3 class="font-bold text-base leading-snug text-slate-100 mb-2 line-clamp-2">
          ${escapeHtml(ev.title)}
        </h3>

        <p class="text-xs text-muted mb-4 line-clamp-2 leading-relaxed">
          ${escapeHtml(ev.description)}
        </p>

        <ul class="text-xs text-slate-300 space-y-2 mb-4">
          <li class="flex items-center gap-2">${ICONS.calendar} <span>${formatDate(ev.event_date)}</span></li>
          <li class="flex items-center gap-2">${ICONS.pin} <span>${escapeHtml(ev.venue)}</span></li>
          <li class="flex items-center gap-2">${ICONS.users} <span>Organized by ${escapeHtml(ev.creator_name)}</span></li>
        </ul>
      </div>

      <div>
        <div class="flex justify-between text-xs text-muted mb-1.5 font-mono">
          <span>Capacity: ${regCount}/${maxSeats}</span>
          <span class="font-bold text-slate-200">${pct}% Filled</span>
        </div>
        <div class="h-2 rounded-full bg-elevated overflow-hidden border border-line/40">
          <div class="h-full rounded-full bg-gradient-to-r ${barGradient} transition-all duration-300" style="width:${pct}%"></div>
        </div>

        ${actionHtml}
      </div>
    </article>
  `;
}

// ---- My RSVPs Card (Student View) ----------------------------
function myRsvpCard(ev) {
  return `
    <article class="panel border-emerald-500/40 bg-surface/90 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2 mb-2">
          <span class="badge bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
            ✓ Confirmed Reservation
          </span>
          <span class="text-xs font-mono text-muted">Pass #${ev.user_rsvp_id || ev.event_id}</span>
        </div>

        <h3 class="font-bold text-lg text-slate-100 mb-2">
          ${escapeHtml(ev.title)}
        </h3>

        <p class="text-xs text-muted mb-4 line-clamp-2">
          ${escapeHtml(ev.description)}
        </p>

        <div class="p-3 rounded-xl bg-elevated/70 border border-line space-y-2 text-xs text-slate-200 mb-4">
          <div class="flex items-center gap-2">${ICONS.calendar} <span>${formatDate(ev.event_date)}</span></div>
          <div class="flex items-center gap-2">${ICONS.pin} <span>Venue: <strong>${escapeHtml(ev.venue)}</strong></span></div>
          <div class="flex items-center gap-2">${ICONS.users} <span>Organizer: ${escapeHtml(ev.creator_name)} (${escapeHtml(ev.department)})</span></div>
        </div>
      </div>

      <div class="pt-3 border-t border-line/60 flex items-center justify-between gap-2">
        <span class="text-[11px] text-muted">Show this pass at venue</span>
        <button class="btn-danger !py-1.5 !px-3 text-xs" onclick="handleCancelRsvp(${ev.event_id})">
          Cancel Reservation
        </button>
      </div>
    </article>
  `;
}

// ---- My Events Card (CR View) --------------------------------
function myEventOrganizerCard(ev) {
  const regCount = Number(ev.registered_count || 0);
  const maxSeats = Number(ev.max_seats || 1);
  const pct = Math.min(100, Math.round((regCount / maxSeats) * 100));

  return `
    <article class="panel border-amber-500/30 bg-surface flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between mb-2">
          <span class="badge bg-amber-500/20 text-amber-300 border border-amber-500/40">My Published Event</span>
          <span class="text-xs font-mono text-emerald-400 font-bold">${regCount}/${maxSeats} RSVPs</span>
        </div>

        <h3 class="font-bold text-lg text-slate-100 mb-2">
          ${escapeHtml(ev.title)}
        </h3>

        <p class="text-xs text-muted mb-4 line-clamp-2">
          ${escapeHtml(ev.description)}
        </p>

        <div class="space-y-1.5 text-xs text-slate-300 mb-4">
          <div class="flex items-center gap-2">${ICONS.calendar} <span>${formatDate(ev.event_date)}</span></div>
          <div class="flex items-center gap-2">${ICONS.pin} <span>${escapeHtml(ev.venue)}</span></div>
        </div>
      </div>

      <div>
        <div class="flex justify-between text-xs text-muted mb-1 font-mono">
          <span>Capacity Filled</span>
          <span>${pct}%</span>
        </div>
        <div class="h-2 rounded-full bg-elevated overflow-hidden mb-4">
          <div class="h-full bg-accent" style="width:${pct}%"></div>
        </div>

        <div class="flex items-center gap-2 pt-3 border-t border-line/60">
          <button class="btn-primary flex-1 !py-2 text-xs" onclick="openRosterModal(${ev.event_id})">
            ${ICONS.roster} Live Attendee Roster
          </button>
          <button class="btn-ghost !py-2 !px-2.5 text-slate-300" onclick="openEditModal(${ev.event_id})">
            ${ICONS.edit}
          </button>
          <button class="btn-danger !py-2 !px-2.5" onclick="deleteEvent(${ev.event_id})">
            ${ICONS.trash}
          </button>
        </div>
      </div>
    </article>
  `;
}

// ---- Transactional RSVP Handlers (Module C) ------------------
async function handleRsvp(eventId) {
  if (!currentUser) {
    showToast("Please sign in to RSVP.", "error");
    return;
  }

  try {
    const res = await apiFetch(`/api/events/${eventId}/rsvp`, {
      method: "POST",
    });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "RSVP failed");
    }

    showToast("✓ RSVP Confirmed! Your seat has been reserved.", "success");
    await loadAllAppData();
  } catch (err) {
    showToast(err.message || "Failed to confirm RSVP.", "error");
  }
}

async function handleCancelRsvp(eventId) {
  if (!confirm("Are you sure you want to cancel your seat reservation?")) return;

  try {
    const res = await apiFetch(`/api/events/${eventId}/rsvp`, {
      method: "DELETE",
    });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Cancellation failed");
    }

    showToast("RSVP cancelled. Your seat was released.", "info");
    await loadAllAppData();
  } catch (err) {
    showToast(err.message || "Failed to cancel RSVP.", "error");
  }
}

// ---- Live Organizer Roster Modal (Module C) ------------------
async function openRosterModal(eventId) {
  const modal = document.getElementById("modal-roster");
  if (!modal) return;

  try {
    const res = await apiFetch(`/api/events/${eventId}/roster`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to load roster");

    activeRosterData = data;

    const event = data.event;
    const attendees = data.attendees || [];

    document.getElementById("roster-event-title").textContent = event.title;
    document.getElementById("roster-event-meta").textContent =
      `${event.venue} · ${formatDate(event.event_date)} · Created by ${event.creator_name}`;

    document.getElementById("roster-stat-capacity").textContent =
      event.max_seats;
    document.getElementById("roster-stat-count").textContent =
      event.attendee_count;
    document.getElementById("roster-stat-available").textContent =
      event.available_seats;

    const pct = Math.round((event.attendee_count / event.max_seats) * 100);
    document.getElementById("roster-stat-percent").textContent = `${pct}%`;

    renderRosterTable(attendees);

    const searchInput = document.getElementById("roster-search-input");
    if (searchInput) searchInput.value = "";

    modal.classList.remove("hidden");
  } catch (err) {
    showToast(err.message || "Failed to open roster.", "error");
  }
}

function renderRosterTable(attendees) {
  const tbody = document.getElementById("roster-table-body");
  if (!tbody) return;

  if (!attendees || attendees.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="p-8 text-center text-muted">
          No students have RSVP'd to this event yet.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = attendees
    .map(
      (a, idx) => `
      <tr class="hover:bg-elevated/50 transition">
        <td class="p-3 text-center font-mono text-muted">${idx + 1}</td>
        <td class="p-3 font-semibold text-slate-100">${escapeHtml(a.name)}</td>
        <td class="p-3 font-mono text-accent font-medium">${escapeHtml(a.campus_id)}</td>
        <td class="p-3"><span class="badge bg-elevated border border-line">${escapeHtml(a.department)}</span></td>
        <td class="p-3 font-mono text-slate-300">${escapeHtml(a.email)}</td>
        <td class="p-3 text-muted text-[11px]">${formatDate(a.rsvp_time)}</td>
      </tr>
    `,
    )
    .join("");
}

function filterRosterList() {
  if (!activeRosterData || !activeRosterData.attendees) return;
  const q =
    document.getElementById("roster-search-input")?.value?.toLowerCase() || "";

  const filtered = activeRosterData.attendees.filter((a) => {
    return (
      a.name.toLowerCase().includes(q) ||
      a.campus_id.toLowerCase().includes(q) ||
      a.department.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q)
    );
  });

  renderRosterTable(filtered);
}

function exportRosterCsv() {
  if (
    !activeRosterData ||
    !activeRosterData.attendees ||
    activeRosterData.attendees.length === 0
  ) {
    showToast("No attendees to export.", "info");
    return;
  }

  const ev = activeRosterData.event;
  const headers = [
    "Sl",
    "Student Name",
    "Campus ID",
    "Department",
    "University Email",
    "RSVP Date",
  ];
  const rows = activeRosterData.attendees.map((a, i) => [
    i + 1,
    `"${a.name.replace(/"/g, '""')}"`,
    `"${a.campus_id}"`,
    `"${a.department}"`,
    `"${a.email}"`,
    `"${new Date(a.rsvp_time).toLocaleString()}"`,
  ]);

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute(
    "download",
    `EventArc_Roster_${ev.title.replace(/[^a-z0-9]/gi, "_")}.csv`,
  );
  document.body.appendChild(link);
  link.click();
  link.remove();
  showToast("Attendee roster exported to CSV.", "success");
}

function printRoster() {
  window.print();
}

function closeRosterModal() {
  const modal = document.getElementById("modal-roster");
  if (modal) modal.classList.add("hidden");
  activeRosterData = null;
}

// ---- Event Creation & Modification (Module A) ----------------
async function createEvent(event) {
  event.preventDefault();
  const status = $("#create-status");
  const submitBtn = $("#btn-create-submit");

  if (status) status.textContent = "Publishing event...";
  if (submitBtn) submitBtn.disabled = true;

  const rawDate = $("#create-event_date").value;
  const formattedDate = rawDate.replace("T", " ");

  const payload = {
    title: $("#create-title").value.trim(),
    description: $("#create-description").value.trim(),
    event_date: formattedDate,
    venue: $("#create-venue").value.trim(),
    max_seats: parseInt($("#create-max_seats").value, 10),
  };

  try {
    const res = await apiFetch("/api/events", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Create failed");

    showToast("✓ Event published successfully!", "success");
    event.target.reset();
    await loadAllAppData();
    goTo("events");
  } catch (err) {
    if (status) status.textContent = "Error: " + err.message;
    showToast(err.message || "Failed to publish event", "error");
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

async function openEditModal(eventId) {
  try {
    const res = await apiFetch(`/api/events/${eventId}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Event not found");

    document.getElementById("edit-event-id").value = data.event_id;
    document.getElementById("edit-title").value = data.title;
    document.getElementById("edit-description").value = data.description;

    // Convert SQL datetime to input format (YYYY-MM-DDTHH:mm)
    const dateObj = new Date(data.event_date);
    const tzOffset = dateObj.getTimezoneOffset() * 60000;
    const localISOTime = new Date(dateObj.getTime() - tzOffset)
      .toISOString()
      .slice(0, 16);
    document.getElementById("edit-event_date").value = localISOTime;

    document.getElementById("edit-venue").value = data.venue;
    document.getElementById("edit-max_seats").value = data.max_seats;

    document.getElementById("modal-edit-event").classList.remove("hidden");
  } catch (err) {
    showToast(err.message || "Failed to load event details.", "error");
  }
}

async function saveEditEvent(event) {
  event.preventDefault();
  const eventId = document.getElementById("edit-event-id").value;
  const rawDate = document.getElementById("edit-event_date").value;

  const payload = {
    title: document.getElementById("edit-title").value.trim(),
    description: document.getElementById("edit-description").value.trim(),
    event_date: rawDate.replace("T", " "),
    venue: document.getElementById("edit-venue").value.trim(),
    max_seats: parseInt(document.getElementById("edit-max_seats").value, 10),
  };

  try {
    const res = await apiFetch(`/api/events/${eventId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Update failed");

    showToast("✓ Event details updated!", "success");
    closeEditModal();
    await loadAllAppData();
  } catch (err) {
    showToast(err.message || "Failed to update event", "error");
  }
}

function closeEditModal() {
  const modal = document.getElementById("modal-edit-event");
  if (modal) modal.classList.add("hidden");
}

async function deleteEvent(eventId) {
  if (
    !confirm(
      "Are you sure you want to delete this event? All student RSVPs for this event will also be removed.",
    )
  )
    return;

  try {
    const res = await apiFetch(`/api/events/${eventId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Delete failed");
    }

    showToast("Event deleted successfully.", "info");
    await loadAllAppData();
  } catch (err) {
    showToast(err.message || "Failed to delete event", "error");
  }
}

// ---- Auth Form Handlers (Module B) ---------------------------
async function submitAuth(formType, payload) {
  const statusEl = formType === "login" ? "#login-status" : "#signup-status";
  const status = $(statusEl);
  if (status) status.textContent = "Authenticating credentials...";

  try {
    const res = await fetch(`/api/auth/${formType}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `${formType} failed`);
    }

    if (data.token) setAuthToken(data.token);
    if (data.user) {
      currentUser = data.user;
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
    }

    showToast(
      formType === "login"
        ? `Signed in as ${currentUser.name}`
        : "Account created successfully!",
      "success",
    );

    updateAuthUi();
    goTo("dashboard");
    loadAllAppData();

    const form = formType === "login" ? "#login-form" : "#signup-form";
    if ($(form)) $(form).reset();
  } catch (err) {
    if (status) status.textContent = "Error: " + err.message;
    showToast(err.message || "Authentication error", "error");
  }
}

function bindAuthUI() {
  const loginForm = document.getElementById("login-form");
  const signupForm = document.getElementById("signup-form");

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const campusVal = document.getElementById("login-campus").value.trim();
      const isEmail = campusVal.includes("@");
      submitAuth("login", {
        campus_id: isEmail ? "" : campusVal,
        email: isEmail ? campusVal : "",
        password: document.getElementById("login-password").value,
      });
    });
  }

  if (signupForm) {
    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      submitAuth("signup", {
        name: document.getElementById("signup-name").value.trim(),
        campus_id: document.getElementById("signup-campus").value.trim(),
        department: document.getElementById("signup-department").value,
        email: document.getElementById("signup-email").value.trim(),
        role: document.getElementById("signup-role").value,
        password: document.getElementById("signup-password").value,
      });
    });
  }

  // Demo account quick switchers
  const demoCr1 = document.getElementById("demo-cr-1");
  const demoSt1 = document.getElementById("demo-student-1");
  const demoSt2 = document.getElementById("demo-student-2");

  function fillDemo(preset) {
    const campusInput = document.getElementById("login-campus");
    const passInput = document.getElementById("login-password");
    if (campusInput) campusInput.value = preset.campus_id;
    if (passInput) passInput.value = preset.password;
  }

  if (demoCr1)
    demoCr1.addEventListener("click", () => fillDemo(DEMO_PRESETS.cr1));
  if (demoSt1)
    demoSt1.addEventListener("click", () => fillDemo(DEMO_PRESETS.student1));
  if (demoSt2)
    demoSt2.addEventListener("click", () => fillDemo(DEMO_PRESETS.student2));

  // Tabs Switcher
  $$("[data-auth-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const mode = tab.dataset.authTab;
      const isLogin = mode === "login";

      if (loginForm) loginForm.classList.toggle("hidden", !isLogin);
      if (signupForm) signupForm.classList.toggle("hidden", isLogin);

      $$("[data-auth-tab]").forEach((btn) => {
        const active = btn.dataset.authTab === mode;
        btn.className = active
          ? "flex-1 rounded-lg py-2.5 text-sm font-bold bg-accent text-slate-950 transition cursor-pointer"
          : "flex-1 rounded-lg py-2.5 text-sm font-semibold text-muted hover:text-slate-200 transition cursor-pointer";
      });
    });
  });
}

// ---- Formatting Utilities ------------------------------------
function emptyState(message) {
  return `
    <div class="col-span-full p-8 rounded-2xl bg-surface border border-line/60 text-center">
      <p class="text-sm font-medium text-muted">${escapeHtml(message)}</p>
    </div>
  `;
}

function escapeHtml(text) {
  if (!text) return "";
  const div = document.createElement("div");
  div.textContent = String(text);
  return div.innerHTML;
}

function formatDate(value) {
  if (!value) return "--";
  return new Date(value).toLocaleString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateShort(value) {
  if (!value) return "--";
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ---- Initialization ------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  // Populate inline icons
  $$("[data-icon]").forEach((el) => {
    const iconName = el.dataset.icon;
    if (ICONS[iconName]) el.innerHTML = ICONS[iconName];
  });

  // Current Date display in banner
  const curDateEl = document.getElementById("current-date-display");
  if (curDateEl) {
    curDateEl.textContent = new Date().toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  }

  // Sidebar navigation buttons
  $$(".nav-btn").forEach((btn) => {
    const page = btn.dataset.page;
    if (page) {
      btn.addEventListener("click", () => goTo(page));
    }
  });

  // Action buttons
  document
    .getElementById("btn-toggle-sidebar")
    ?.addEventListener("click", openSidebar);
  document.getElementById("overlay")?.addEventListener("click", closeSidebar);
  document.getElementById("logout-btn")?.addEventListener("click", () => {
    clearAuthSession();
    updateAuthUi();
    showToast("Signed out successfully.", "info");
  });

  // Filter actions
  document
    .getElementById("btn-apply-filters")
    ?.addEventListener("click", loadFeed);
  document
    .getElementById("filter-search")
    ?.addEventListener("keyup", (e) => {
      if (e.key === "Enter") loadFeed();
    });
  document
    .getElementById("btn-reset-filters")
    ?.addEventListener("click", () => {
      if ($("#filter-search")) $("#filter-search").value = "";
      if ($("#filter-dept")) $("#filter-dept").value = "";
      if ($("#filter-status")) $("#filter-status").value = "";
      if ($("#filter-from")) $("#filter-from").value = "";
      if ($("#filter-to")) $("#filter-to").value = "";
      loadFeed();
    });

  // Create & Edit forms
  document
    .getElementById("create-form")
    ?.addEventListener("submit", createEvent);
  document
    .getElementById("edit-form")
    ?.addEventListener("submit", saveEditEvent);
  document
    .getElementById("btn-close-edit")
    ?.addEventListener("click", closeEditModal);

  // Roster Modal Actions
  document
    .getElementById("btn-close-roster")
    ?.addEventListener("click", closeRosterModal);
  document
    .getElementById("roster-search-input")
    ?.addEventListener("input", filterRosterList);
  document
    .getElementById("btn-export-csv")
    ?.addEventListener("click", exportRosterCsv);
  document
    .getElementById("btn-print-roster")
    ?.addEventListener("click", printRoster);

  // Quick navigation helpers (e.g. "Browse All Events" button)
  $$("[data-page]").forEach((el) => {
    if (!el.classList.contains("nav-btn")) {
      el.addEventListener("click", () => goTo(el.dataset.page));
    }
  });

  bindAuthUI();

  // Prefill default demo CR credentials on initial load
  fillDefaultLoginCredentials();

  // Verify auth session
  checkAuthSession();
});

function fillDefaultLoginCredentials() {
  const campusInput = document.getElementById("login-campus");
  const passInput = document.getElementById("login-password");
  if (campusInput && !campusInput.value)
    campusInput.value = DEMO_PRESETS.cr1.campus_id;
  if (passInput && !passInput.value)
    passInput.value = DEMO_PRESETS.cr1.password;
}
