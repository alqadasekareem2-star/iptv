const STORAGE_KEY = 'iptv_multipage_db_v4';
const THEME_KEY = 'iptv_portal_theme_v1';

const deviceAppsMap = {
  'Smart TV': 'IBO Player / IPTV Smarters TV',
  'Android': 'TiviMate / IPTV Smarters',
  'iPhone / iOS': 'Smarters Player Lite',
  'PC / رسيفر': 'VLC / STB Emulator'
};

const defaultState = {
  flowDevice: 'Smart TV',
  flowPackageId: 1,
  appliedCoupon: null,
  pendingCheckout: false,
  currentUser: null,

  users: [
    { id: 1, name: 'مدير النظام', email: 'admin@iptv-portal.net', password: 'Admin@12345', role: 'admin', status: 'active' },
    { id: 2, name: 'عميل تجريبي', email: 'client@test.com', password: '123456', role: 'customer', status: 'active' }
  ],

  packages: [
    {
      id: 1,
      section: 'movies',
      title: 'باقة الأفلام والمسلسلات (ترفيه)',
      usersCount: 1,
      speed: '15 Mbps',
      app: 'IPTV Smarters Pro',
      hugeLibrary: false,
      days: 30,
      price: 10
    },
    {
      id: 2,
      section: 'sports',
      title: 'باقة المباريات والبطولات',
      usersCount: 1,
      speed: '25 Mbps',
      app: 'TiviMate / IBO Player',
      hugeLibrary: false,
      days: 30,
      price: 15
    },
    {
      id: 3,
      section: 'vip',
      title: 'باقة VIP الشاملة',
      usersCount: 3,
      speed: '30 Mbps',
      app: 'IBO Player / Smarters Pro',
      hugeLibrary: true,
      days: 90,
      price: 45
    }
  ],

  coupons: [
    { code: 'WELCOME20', type: 'percentage', value: 20, durationDays: 30, active: true }
  ],

  subscriptions: [],
  accessLogs: [
    { user: 'مدير النظام (admin@iptv-portal.net)', event: 'LOGIN', ip: '192.168.1.10', time: '2026-12-07 22:00:00' }
  ]
};

function getTheme() {
  return localStorage.getItem(THEME_KEY) || 'dark';
}

function applyTheme(theme) {
  const mode = theme === 'light' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, mode);
  document.documentElement.classList.toggle('dark', mode === 'dark');
  document.documentElement.classList.toggle('light-theme', mode === 'light');
  document.body.classList.toggle('light-theme', mode === 'light');

  const btn = document.getElementById('theme-toggle-btn');
  if (btn) {
    if (mode === 'light') {
      btn.innerHTML = `<i class="fa-solid fa-moon text-indigo-600"></i><span class="hidden sm:inline">الليلي</span>`;
    } else {
      btn.innerHTML = `<i class="fa-solid fa-sun text-amber-400"></i><span class="hidden sm:inline">النهاري</span>`;
    }
  }
}

function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next);
}

function getDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : structuredClone(defaultState);
  } catch {
    return structuredClone(defaultState);
  }
}

function saveDB(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function addAccessLog(db, userLabel, eventName) {
  db.accessLogs.unshift({
    user: userLabel,
    event: eventName,
    ip: '192.168.1.' + Math.floor(20 + Math.random() * 200),
    time: new Date().toISOString().replace('T', ' ').substring(0, 19)
  });
}

function showToast(msg, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'fixed bottom-5 left-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none';
    document.body.appendChild(container);
  }
  const el = document.createElement('div');
  const cls = type === 'success'
    ? 'bg-slate-900 border-emerald-500/50 text-emerald-300'
    : 'bg-slate-900 border-cyan-500/50 text-cyan-300';
  el.className = `pointer-events-auto border ${cls} px-4 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2`;
  el.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-circle-check' : 'fa-circle-info'}"></i><span>${msg}</span>`;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function renderNavbar(activePage) {
  applyTheme(getTheme());
  const db = getDB();
  const header = document.getElementById('app-header');
  if (!header) return;

  const isAdmin = db.currentUser && db.currentUser.role === 'admin';
  const isCustomer = db.currentUser && db.currentUser.role === 'customer';

  const links = [];
  if (isAdmin) {
    links.push({ key: 'admin.html', label: 'لوحة المدير', extra: 'text-amber-300' });
    links.push({ key: 'index.html', label: 'معاينة المتجر' });
  } else if (isCustomer) {
    links.push({ key: 'index.html', label: 'الرئيسية' });
    links.push({ key: 'movies.html', label: 'أفلام ومسلسلات' });
    links.push({ key: 'sports.html', label: 'المباريات' });
    links.push({ key: 'vip.html', label: 'باقات VIP', extra: 'text-amber-300' });
    links.push({ key: 'order.html', label: 'طلب اشتراك' });
    links.push({ key: 'customer.html', label: 'اشتراكي' });
  } else {
    links.push({ key: 'index.html', label: 'الرئيسية' });
    links.push({ key: 'movies.html', label: 'أفلام ومسلسلات' });
    links.push({ key: 'sports.html', label: 'المباريات' });
    links.push({ key: 'vip.html', label: 'باقات VIP', extra: 'text-amber-300' });
    links.push({ key: 'order.html', label: 'طلب اشتراك' });
    links.push({ key: 'customer.html', label: 'اشتراكي' });
  }

  const themeBtnHTML = `
    <button type="button" id="theme-toggle-btn" onclick="toggleTheme()" title="تبديل الوضع الليلي والنهاري" class="nav-anim-item px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition flex items-center gap-1.5">
      ${getTheme() === 'light'
        ? '<i class="fa-solid fa-moon text-indigo-600"></i><span class="hidden sm:inline">الليلي</span>'
        : '<i class="fa-solid fa-sun text-amber-400"></i><span class="hidden sm:inline">النهاري</span>'}
    </button>
  `;

  const sessionHTML = !db.currentUser
    ? `<a href="auth.html" class="nav-anim-item px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white transition">دخول / حساب</a>`
    : `<span class="hidden sm:inline text-xs font-bold text-cyan-300">${db.currentUser.name}</span>
       <button onclick="logoutUser()" class="nav-anim-item px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-bold text-rose-300 transition">خروج</button>`;

  header.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-20 gap-3">
        <a href="${isAdmin ? 'admin.html' : 'index.html'}" class="nav-anim-item flex items-center gap-3 shrink-0">
          <div class="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/30 animate-float-subtle">
            <i class="fa-solid fa-tv text-white text-xl"></i>
          </div>
          <div>
            <span class="text-xl font-extrabold tracking-wide text-white">IPTV <span class="text-cyan-400">Portal</span></span>
            <p class="text-[11px] text-slate-400 leading-none mt-0.5">بث رقمي • تقسيط • إدارة ذكية</p>
          </div>
        </a>

        <nav class="hidden lg:flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800">
          ${links.map(l => {
            const active = activePage === l.key;
            return `<a href="${l.key}" class="nav-anim-item px-3.5 py-2 rounded-xl text-xs font-bold transition ${active ? 'bg-blue-600 text-white' : (l.extra || 'text-slate-300') + ' hover:text-white hover:bg-slate-800'}">${l.label}</a>`;
          }).join('')}
        </nav>

        <div class="flex items-center gap-2 shrink-0">${themeBtnHTML}${sessionHTML}</div>
      </div>

      <div class="flex lg:hidden items-center gap-1.5 pb-3 overflow-x-auto text-xs font-bold">
        ${links.map(l => {
          const active = activePage === l.key;
          return `<a href="${l.key}" class="nav-anim-item px-3 py-1.5 rounded-xl whitespace-nowrap ${active ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-300'}">${l.label}</a>`;
        }).join('')}
      </div>
    </div>
  `;
}

function logoutUser() {
  const db = getDB();
  if (db.currentUser) {
    addAccessLog(db, `${db.currentUser.name} (${db.currentUser.email})`, 'LOGOUT');
  }
  db.currentUser = null;
  saveDB(db);
  window.location.href = 'index.html';
}

function goToOrderWithPackage(pkgId) {
  const db = getDB();
  db.flowPackageId = pkgId;
  saveDB(db);
  window.location.href = 'order.html';
}

function renderPackagesGrid(containerId, sectionFilter = 'all', searchQuery = '') {
  const db = getDB();
  const grid = document.getElementById(containerId);
  if (!grid) return;

  const q = (searchQuery || '').trim().toLowerCase();

  let list = sectionFilter === 'all'
    ? db.packages
    : db.packages.filter(p => p.section === sectionFilter);

  if (q) {
    list = list.filter(p =>
      p.title.toLowerCase().includes(q) ||
      String(p.speed).toLowerCase().includes(q) ||
      String(p.app).toLowerCase().includes(q) ||
      String(p.section).toLowerCase().includes(q)
    );
  }

  if (!list.length) {
    grid.innerHTML = `<div class="col-span-full text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl text-xs text-slate-400">لا توجد باقات مطابقة لبحثك حالياً.</div>`;
    return;
  }

  const secLabels = { movies: 'أفلام ومسلسلات', sports: 'المباريات', vip: 'VIP' };

  grid.innerHTML = list.map(p => `
    <div onclick="goToOrderWithPackage(${p.id})" class="pkg-card cursor-pointer bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between transition-all duration-300">
      <div>
        <div class="flex items-center justify-between mb-3">
          <span class="text-[11px] font-bold px-3 py-1 rounded-full bg-blue-500/15 text-cyan-300">${secLabels[p.section] || p.section}</span>
          <span class="text-[11px] font-bold text-amber-300">${p.usersCount > 1 ? p.usersCount + ' مستخدمين' : 'مستخدم واحد'}</span>
        </div>
        <h3 class="text-lg font-extrabold text-white mb-1">${p.title}</h3>
        <div class="flex items-baseline gap-1.5 mb-2">
          <span class="text-3xl font-extrabold text-white">$${Number(p.price).toFixed(2)}</span>
          <span class="text-xs text-slate-400">/ ${p.days} يوم</span>
        </div>

        <div class="hover-details border-t border-slate-800/80 pt-3 text-xs space-y-1.5 text-slate-300">
          <p><strong class="text-cyan-400">سرعة النت المطلوبة:</strong> ${p.speed}</p>
          <p><strong class="text-cyan-400">التطبيق المشغّل:</strong> ${p.app}</p>
          <p><strong class="text-cyan-400">مدة الاشتراك:</strong> ${p.days} يوم</p>
          ${p.hugeLibrary ? `<p class="text-amber-300 font-bold"><i class="fa-solid fa-clapperboard ml-1"></i> مكتبات كبيرة من الأفلام والمسلسلات</p>` : ''}
        </div>
      </div>

      <div class="mt-5 pt-3 border-t border-slate-800/70 flex items-center justify-between text-xs font-bold text-cyan-400">
        <span>اختر الجهاز والباقة</span>
        <i class="fa-solid fa-arrow-left"></i>
      </div>
    </div>
  `).join('');
}
