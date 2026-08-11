// ============================================================
// EventArc frontend logic (public/app.js) — MODULE 1
// ============================================================
// Vanilla ES6 + Fetch API. Three "pages" are toggled inside one
// HTML file by the sidebar (no router library needed).
//
//   Dashboard      → stat cards + upcoming events
//   Browse Events  → filterable event feed
//   Create Event   → publication form
// ============================================================

// ---- DOM helpers --------------------------------------------
const $  = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ---- Inline SVG icons (feather-style) ------------------------
const ICONS = {
  dashboard: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
  events:    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  create:    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  menu:      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  calendar:  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  pin:       '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  users:     '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  spark:     '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>',
  layers:    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  check:     '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  lock:      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>'
};

// ---- Global state --------------------------------------------
let eventsCache = [];       // all events, used by the dashboard
const TITLES = { dashboard: 'Dashboard', events: 'Browse Events', create: 'Create Event' };

// ------------------------------------------------------------
// Navigation (sidebar ↔ pages)
// ------------------------------------------------------------
function goTo(page) {
  $$('.page').forEach((el) => el.classList.toggle('hidden', el.id !== `page-${page}`));
  $$('.nav-btn').forEach((btn) => {
    const active = btn.dataset.page === page;
    btn.classList.toggle('nav-btn-active', active);
    btn.classList.toggle('text-muted', !active);
    btn.classList.toggle('text-accent', active);
  });
  $('#page-title').textContent = TITLES[page];
  closeSidebar(); // safe no-op on desktop (already visible)
}

function openSidebar()  { $('#sidebar').classList.remove('-translate-x-full'); $('#overlay').classList.remove('hidden'); }
function closeSidebar() { $('#sidebar').classList.add('-translate-x-full');    $('#overlay').classList.add('hidden'); }

// ------------------------------------------------------------
// Data loading
// ------------------------------------------------------------
async function loadEvents() {
  try {
    const res = await fetch('/api/events');
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to load events');

    eventsCache = data.events;
    renderStats();
    renderRecent();
  } catch (err) {
    $('#recent-list').innerHTML = emptyState('Could not reach the server. Is MySQL running?');
  }
}

async function loadFeed() {
  const status = $('#feed-status');
  status.textContent = 'Loading...';

  const params = new URLSearchParams();
  if ($('#filter-dept').value) params.set('department', $('#filter-dept').value);
  if ($('#filter-from').value) params.set('from', $('#filter-from').value);
  if ($('#filter-to').value)   params.set('to', $('#filter-to').value);

  try {
    const res = await fetch(`/api/events?${params}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to load events');

    status.textContent = `${data.count} event(s)`;
    $('#event-list').innerHTML = data.events.length
      ? data.events.map(eventCard).join('')
      : emptyState('No events match these filters.');
  } catch (err) {
    status.textContent = 'Error: ' + err.message;
    $('#event-list').innerHTML = '';
  }
}

// ------------------------------------------------------------
// Dashboard rendering
// ------------------------------------------------------------
function renderStats() {
  const now = Date.now();
  const upcoming = eventsCache.filter((e) => new Date(e.event_date) > now);
  const capacity = eventsCache.reduce((sum, e) => sum + Number(e.max_seats), 0);
  const filled   = eventsCache.reduce((sum, e) => sum + Number(e.registered_count), 0);
  const full     = eventsCache.filter((e) => e.is_full).length;

  const cards = [
    { label: 'Upcoming Events', value: upcoming.length, icon: 'spark', tint: 'text-accent', ring: 'ring-accent/30 bg-accent/10' },
    { label: 'Total Capacity',  value: capacity,       icon: 'layers', tint: 'text-[#e6edf3]', ring: 'ring-line bg-elevated/60' },
    { label: 'Seats Filled',    value: filled,         icon: 'check', tint: 'text-[#3fb950]', ring: 'ring-[#3fb950]/30 bg-[#3fb950]/10' },
    { label: 'Fully Booked',    value: full,           icon: 'lock', tint: 'text-[#f85149]', ring: 'ring-[#f85149]/30 bg-[#f85149]/10' }
  ];

  $('#stat-cards').innerHTML = cards.map((c) => `
    <div class="panel !p-5 flex items-start justify-between">
      <div>
        <p class="text-sm font-medium text-muted">${c.label}</p>
        <p class="text-3xl font-bold ${c.tint} mt-2">${c.value}</p>
      </div>
      <div class="w-10 h-10 rounded-xl ring-1 ${c.ring} grid place-items-center shrink-0">
        ${ICONS[c.icon]}
      </div>
    </div>
  `).join('');
}

function renderRecent() {
  const now = Date.now();
  const upcoming = eventsCache
    .filter((e) => new Date(e.event_date) > now)
    .sort((a, b) => new Date(a.event_date) - new Date(b.event_date))
    .slice(0, 3);

  $('#recent-list').innerHTML = upcoming.length
    ? upcoming.map((e) => `
        <div class="flex items-center justify-between gap-3 rounded-xl bg-elevated/60 border border-line px-4 py-3">
          <div class="min-w-0">
            <p class="font-medium truncate">${escapeHtml(e.title)}</p>
            <p class="text-xs text-muted mt-0.5">${formatDate(e.event_date)} · ${escapeHtml(e.venue)}</p>
          </div>
          <span class="shrink-0 text-sm font-semibold ${e.is_full ? 'text-[#f85149]' : 'text-[#3fb950]'}">
            ${e.registered_count}/${e.max_seats}
          </span>
        </div>
      `).join('')
    : emptyState('No upcoming events yet.');
}

// ------------------------------------------------------------
// Event card template (Browse page)
// ------------------------------------------------------------
function eventCard(ev) {
  const full = !!ev.is_full;
  const pct  = Math.min(100, Math.round((Number(ev.registered_count) / Number(ev.max_seats)) * 100));

  return `
    <article class="panel relative overflow-hidden hover:border-accent/50 hover:-translate-y-1 hover:shadow-accent/10 transition-all">
      <div class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent"></div>
      <div class="flex items-start justify-between gap-3 mb-3">
        <h3 class="font-semibold leading-snug text-[15px]">${escapeHtml(ev.title)}</h3>
        ${full
          ? '<span class="shrink-0 bg-[#f85149]/15 text-[#f85149] ring-1 ring-inset ring-[#f85149]/40 px-2 py-0.5 rounded-full text-xs font-bold">FULL</span>'
          : '<span class="shrink-0 bg-[#3fb950]/15 text-[#3fb950] ring-1 ring-inset ring-[#3fb950]/40 px-2 py-0.5 rounded-full text-xs font-bold">Open</span>'}
      </div>
      <p class="text-sm text-muted mb-4 line-clamp-2">${escapeHtml(ev.description)}</p>

      <ul class="text-sm text-[#c9d1d9] space-y-2.5 mb-5">
        <li class="flex items-center gap-2.5">${ICONS.calendar} ${formatDate(ev.event_date)}</li>
        <li class="flex items-center gap-2.5">${ICONS.pin} ${escapeHtml(ev.venue)}</li>
        <li class="flex items-center gap-2.5">${ICONS.users} ${escapeHtml(ev.department)} · by ${escapeHtml(ev.creator_name)}</li>
      </ul>

      <div class="flex justify-between text-xs text-muted mb-1.5">
        <span>Seats filled</span><span class="font-medium text-[#c9d1d9]">${ev.registered_count} / ${ev.max_seats} (${pct}%)</span>
      </div>
      <div class="h-1.5 rounded-full bg-elevated/80 overflow-hidden">
        <div class="h-full rounded-full bg-gradient-to-r from-accent to-[#7ee787] transition-all"
             style="width:${pct}%"></div>
      </div>
    </article>
  `;
}

// ------------------------------------------------------------
// Create event
// ------------------------------------------------------------
async function createEvent(event) {
  event.preventDefault();
  const status = $('#form-status');
  status.textContent = 'Creating...';

  // datetime-local gives "YYYY-MM-DDTHH:mm"; MySQL wants a space.
  const payload = {
    title:       $('#title').value,
    description: $('#description').value,
    event_date:  $('#event_date').value.replace('T', ' '),
    venue:       $('#venue').value,
    max_seats:   parseInt($('#max_seats').value, 10),
    created_by:  parseInt($('#created_by').value, 10)
  };

  try {
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Create failed');

    status.textContent = `Created! Event id ${data.eventId}`;
    event.target.reset();
    loadEvents(); // refresh the dashboard numbers
    goTo('events');
    loadFeed();   // show the fresh feed
  } catch (err) {
    status.textContent = 'Error: ' + err.message;
  }
}

// ------------------------------------------------------------
// Small utilities
// ------------------------------------------------------------
function emptyState(message) {
  return `<p class="text-sm text-muted">${message}</p>`;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(value) {
  return new Date(value).toLocaleString(undefined, {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

// ------------------------------------------------------------
// Wire everything up
// ------------------------------------------------------------
// Inject icons once.
$$('[data-icon]').forEach((el) => { el.innerHTML = ICONS[el.dataset.icon]; });

// Sidebar nav + "View all" button.
$$('.nav-btn').forEach((btn) => btn.addEventListener('click', () => goTo(btn.dataset.page)));
$('#btn-toggle-sidebar').addEventListener('click', openSidebar);
$('#overlay').addEventListener('click', closeSidebar);

// Page actions.
$('#create-form').addEventListener('submit', createEvent);
$('#btn-apply').addEventListener('click', loadFeed);

// Initial load: show the dashboard.
goTo('dashboard');
loadEvents();
loadFeed();