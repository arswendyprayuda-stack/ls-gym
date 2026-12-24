/* LS GYM 2.0 — Sistem Membership & Check-in
 * Vanilla JS with localStorage persistence.
 */

const STORAGE_KEY = 'fitcore_gym_membership_v1';

const ICONS = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  checkin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  freeze: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07"/></svg>',
  receipt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8M16 12H8M13 16H8"/></svg>'
};

// ===== Date & Formatting Utilities =====
function toISODate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(isoDate, days) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toISODate(dt);
}

function diffDays(fromISO, toISO) {
  const [y1, m1, d1] = fromISO.split('-').map(Number);
  const [y2, m2, d2] = toISO.split('-').map(Number);
  const a = new Date(y1, m1 - 1, d1);
  const b = new Date(y2, m2 - 1, d2);
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

function todayISO() {
  return toISODate(new Date());
}

function formatDateID(isoDate) {
  if (!isoDate) return '-';
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function formatDateLongID(dateObj) {
  return dateObj.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function formatTime(isoDateTime) {
  if (!isoDateTime) return '-';
  return new Date(isoDateTime).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatRupiah(amount) {
  return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getInitials(name) {
  const parts = String(name || 'M').trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase();
}

function getAvatarTone(id) {
  let sum = 0;
  for (let i = 0; i < String(id).length; i++) sum += String(id).charCodeAt(i);
  return `tone-${(sum % 5) + 1}`;
}

function getMemberById(memberId) {
  return state.members.find((x) => x.id === memberId) || null;
}

function renderAvatar(memberOrId, nameFallback = '') {
  const member = typeof memberOrId === 'object' ? memberOrId : getMemberById(memberOrId);
  const id = typeof memberOrId === 'object' ? memberOrId?.id : memberOrId;
  const name = (member && member.name) || nameFallback || 'M';
  const photo = member && member.photo;
  if (photo) {
    return `<div class="avatar ${getAvatarTone(id)}"><img src="${photo}" alt="Foto ${escapeHTML(name)}" loading="lazy" /></div>`;
  }
  return `<div class="avatar ${getAvatarTone(id)}">${getInitials(name)}</div>`;
}

function compressImageToDataURL(file, size = 320, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function generateQRCodeSVG(text) {
  // Deterministic pseudo-QR matrix SVG (visual member badge)
  const size = 21;
  const cells = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (ox, oy) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const isBorder = y === 0 || y === 6 || x === 0 || x === 6;
        const isCore = y >= 2 && y <= 4 && x >= 2 && x <= 4;
        cells[oy + y][ox + x] = isBorder || isCore;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(size - 7, 0);
  drawFinder(0, size - 7);

  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inTopLeft = x < 8 && y < 8;
      const inTopRight = x >= size - 8 && y < 8;
      const inBottomLeft = x < 8 && y >= size - 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      hash = Math.imul(hash ^ (x * 31 + y * 17), 16777619);
      cells[y][x] = (Math.abs(hash) % 100) < 48;
    }
  }

  let rects = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (cells[y][x]) rects += `<rect x="${x}" y="${y}" width="1" height="1" />`;
    }
  }
  return `<svg viewBox="0 0 ${size} ${size}" fill="#13161a" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">${rects}</svg>`;
}

// ===== Default Seed Data =====
function buildSeedData() {
  const today = todayISO();
  const plans = [
    {
      id: 'plan-visit',
      name: 'Harian (Visit)',
      price: 50000,
      durationDays: 1,
      active: true,
      benefits: ['Akses semua alat gym 1 hari', 'Akses loker & shower', 'Air minum isi ulang']
    },
    {
      id: 'plan-basic',
      name: 'Bulanan Basic',
      price: 250000,
      durationDays: 30,
      active: true,
      benefits: ['Akses gym tak terbatas', 'Akses loker & ruang ganti', 'Konsultasi awal 1x']
    },
    {
      id: 'plan-pro',
      name: 'Bulanan Pro',
      price: 380000,
      durationDays: 30,
      active: true,
      benefits: ['Akses semua alat + kelas grup', 'Handuk latihan gratis', 'Pengukuran komposisi tubuh']
    },
    {
      id: 'plan-quarterly',
      name: 'Kuartalan (3 Bulan)',
      price: 950000,
      durationDays: 90,
      active: true,
      benefits: ['Hemat Rp 190.000 dibanding bulanan', 'Semua benefit paket Pro', 'Free 1x sesi Personal Trainer']
    },
    {
      id: 'plan-annual',
      name: 'Tahunan VIP',
      price: 3200000,
      durationDays: 365,
      active: true,
      benefits: ['Akses 24/7 semua cabang', 'Gratis 4x sesi Personal Trainer', 'Guest pass 2x per bulan', 'Loker pribadi & handuk']
    }
  ];

  const memberSeeds = [
    { name: 'Raka Pratama', phone: '0812-3456-7801', email: 'raka.pratama@gmail.com', gender: 'L', planId: 'plan-annual', startOffset: -120, status: 'normal', goal: 'Muscle Gain' },
    { name: 'Nadia Safitri', phone: '0813-9821-1142', email: 'nadia.safitri@gmail.com', gender: 'P', planId: 'plan-pro', startOffset: -26, status: 'normal', goal: 'Fat Loss & Kardio' },
    { name: 'Dimas Arya Nugroho', phone: '0857-2311-9043', email: 'dimas.arya@gmail.com', gender: 'L', planId: 'plan-quarterly', startOffset: -45, status: 'normal', goal: 'Strength Training' },
    { name: 'Sinta Wulandari', phone: '0811-6642-3310', email: 'sinta.w@gmail.com', gender: 'P', planId: 'plan-basic', startOffset: -28, status: 'normal', goal: 'Kebugaran Harian' },
    { name: 'Budi Santoso', phone: '0821-7789-4500', email: 'budi.santoso@yahoo.com', gender: 'L', planId: 'plan-pro', startOffset: -39, status: 'normal', goal: 'Weight Management' },
    { name: 'Citra Maharani', phone: '0812-8834-2190', email: 'citra.maharani@gmail.com', gender: 'P', planId: 'plan-quarterly', startOffset: -84, status: 'normal', goal: 'Yoga & Toning' },
    { name: 'Fajar Hidayat', phone: '0856-4410-8872', email: 'fajar.hidayat@gmail.com', gender: 'L', planId: 'plan-basic', startOffset: -18, status: 'frozen', goal: 'Recovery Cedera Ringan' },
    { name: 'Ayu Lestari', phone: '0813-5521-7764', email: 'ayu.lestari@gmail.com', gender: 'P', planId: 'plan-pro', startOffset: -10, status: 'normal', goal: 'Body Recomposition' },
    { name: 'Hendra Wijaya', phone: '0818-9902-3411', email: 'hendra.wijaya@gmail.com', gender: 'L', planId: 'plan-annual', startOffset: -210, status: 'normal', goal: 'Powerlifting' },
    { name: 'Putri Ramadhani', phone: '0822-3109-6542', email: 'putri.r@gmail.com', gender: 'P', planId: 'plan-basic', startOffset: -35, status: 'normal', goal: 'Kebugaran Umum' },
    { name: 'Bagus Saputra', phone: '0852-6743-1288', email: 'bagus.saputra@gmail.com', gender: 'L', planId: 'plan-pro', startOffset: -5, status: 'normal', goal: 'Athletic Conditioning' },
    { name: 'Dewi Anggraini', phone: '0812-4098-5517', email: 'dewi.anggraini@gmail.com', gender: 'P', planId: 'plan-quarterly', startOffset: -15, status: 'normal', goal: 'Pilates & Core' }
  ];

  const methods = ['QRIS', 'Transfer Bank', 'Kartu Debit/Kredit', 'Tunai'];
  const members = memberSeeds.map((m, idx) => {
    const plan = plans.find((p) => p.id === m.planId);
    const id = `FC-${String(idx + 1).padStart(4, '0')}`;
    const startDate = addDays(today, m.startOffset);
    const endDate = addDays(startDate, plan.durationDays);
    return {
      id,
      name: m.name,
      phone: m.phone,
      email: m.email,
      gender: m.gender,
      birthDate: `199${(idx % 9)}-${String((idx % 12) + 1).padStart(2, '0')}-${String((idx % 24) + 3).padStart(2, '0')}`,
      planId: plan.id,
      startDate,
      endDate,
      frozen: m.status === 'frozen',
      notes: m.goal,
      createdAt: startDate
    };
  });

  const payments = members.map((m, idx) => {
    const plan = plans.find((p) => p.id === m.planId);
    return {
      id: `INV-${String(1001 + idx)}`,
      memberId: m.id,
      memberName: m.name,
      planId: plan.id,
      planName: plan.name,
      amount: plan.price,
      method: methods[idx % methods.length],
      date: m.startDate,
      type: idx % 3 === 0 ? 'Perpanjangan' : 'Pendaftaran Baru'
    };
  });

  // Add historical revenue entries for richer 6-month trend chart
  const monthAgoOffsets = [150, 120, 90, 60, 32, 8, 2];
  monthAgoOffsets.forEach((daysAgo, i) => {
    const plan = plans[(i + 1) % plans.length];
    payments.push({
      id: `INV-H${201 + i}`,
      memberId: members[i % members.length].id,
      memberName: members[i % members.length].name,
      planId: plan.id,
      planName: plan.name,
      amount: plan.price,
      method: methods[(i + 1) % methods.length],
      date: addDays(today, -daysAgo),
      type: 'Perpanjangan'
    });
  });

  const now = new Date();
  const makeTodayTime = (hoursAgo, minsAgo) => {
    const d = new Date(now);
    d.setHours(Math.max(6, now.getHours() - hoursAgo), Math.max(0, (now.getMinutes() - minsAgo + 60) % 60), 0, 0);
    return d.toISOString();
  };

  const checkins = [
    { id: 'CI-1', memberId: members[0].id, memberName: members[0].name, planName: 'Tahunan VIP', date: today, timestamp: makeTodayTime(3, 12), status: 'Diizinkan' },
    { id: 'CI-2', memberId: members[2].id, memberName: members[2].name, planName: 'Kuartalan (3 Bulan)', date: today, timestamp: makeTodayTime(2, 5), status: 'Diizinkan' },
    { id: 'CI-3', memberId: members[7].id, memberName: members[7].name, planName: 'Bulanan Pro', date: today, timestamp: makeTodayTime(1, 20), status: 'Diizinkan' },
    { id: 'CI-4', memberId: members[1].id, memberName: members[1].name, planName: 'Bulanan Pro', date: today, timestamp: makeTodayTime(0, 35), status: 'Peringatan' }
  ];

  return {
    settings: {
      gymName: 'LS GYM 2.0',
      address: 'Jl. Sudirman No. 48, Jakarta Selatan',
      phone: '021-5550-8899',
      idPrefix: 'FC',
      expiringWarningDays: 7
    },
    plans,
    members,
    payments,
    checkins,
    nextMemberSeq: members.length + 1,
    nextInvoiceSeq: 1050
  };
}

// ===== State Management =====
let state = loadState();
let currentView = 'overview';
let memberFilters = { search: '', status: 'all', planId: 'all' };
let paymentFilters = { search: '', method: 'all' };
let checkinDateFilter = todayISO();
let lastCheckinResult = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.members && parsed.plans) return parsed;
    }
  } catch (e) {
    console.warn('Gagal memuat data tersimpan:', e);
  }
  const seed = buildSeedData();
  saveState(seed);
  return seed;
}

function saveState(next = state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  if (window.LSGymCloud && typeof window.LSGymCloud.schedulePush === 'function') {
    window.LSGymCloud.schedulePush(next);
  }
}

function getPlan(planId) {
  return state.plans.find((p) => p.id === planId) || { id: planId, name: 'Paket Tidak Diketahui', price: 0, durationDays: 30 };
}

function getMemberStatus(member) {
  if (member.frozen) return { key: 'frozen', label: 'Beku', badgeClass: 'badge-frozen', daysLeft: diffDays(todayISO(), member.endDate) };
  const daysLeft = diffDays(todayISO(), member.endDate);
  const warnDays = Number(state.settings.expiringWarningDays || 7);
  if (daysLeft < 0) return { key: 'expired', label: 'Kedaluwarsa', badgeClass: 'badge-expired', daysLeft };
  if (daysLeft <= warnDays) return { key: 'expiring', label: 'Segera Habis', badgeClass: 'badge-expiring', daysLeft };
  return { key: 'active', label: 'Aktif', badgeClass: 'badge-active', daysLeft };
}

// ===== Toast & Modal Helpers =====
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function openModal(title, bodyHTML, wide = false) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = bodyHTML;
  const dialog = document.getElementById('modalDialog');
  dialog.classList.toggle('wide', Boolean(wide));
  document.getElementById('modalBackdrop').hidden = false;
}

function closeModal() {
  document.getElementById('modalBackdrop').hidden = true;
}

// ===== Navigation & Shell Updates =====
const VIEW_META = {
  overview: { title: 'Ringkasan Operasional', subtitle: 'Pantau aktivitas member, check-in, dan pendapatan gym hari ini.' },
  members: { title: 'Data Member', subtitle: 'Kelola keanggotaan, kartu digital, perpanjangan, dan status member.' },
  checkin: { title: 'Check-in Harian', subtitle: 'Verifikasi masuk member secara cepat berdasarkan ID atau nama.' },
  plans: { title: 'Paket Membership', subtitle: 'Atur pilihan paket, durasi aktif, harga, dan fasilitas.' },
  payments: { title: 'Pembayaran & Invoice', subtitle: 'Catatan transaksi pendaftaran baru dan perpanjangan membership.' },
  settings: { title: 'Pengaturan Sistem', subtitle: 'Profil gym, aturan pengingat masa aktif, dan ekspor/backup data.' }
};

function navigate(view) {
  currentView = view;
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
  const meta = VIEW_META[view] || VIEW_META.overview;
  document.getElementById('pageTitle').textContent = meta.title;
  document.getElementById('pageSubtitle').textContent = meta.subtitle;
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('open');
  render();
}

function updateGlobalChrome() {
  document.getElementById('sidebarGymName').textContent = state.settings.gymName || 'LS GYM 2.0';
  document.getElementById('todayDisplay').textContent = formatDateLongID(new Date());

  const expiringCount = state.members.filter((m) => getMemberStatus(m).key === 'expiring').length;
  const badge = document.getElementById('badgeExpiring');
  badge.textContent = expiringCount;
  badge.hidden = expiringCount === 0;
}

// ===== Main Render Dispatcher =====
function render() {
  updateGlobalChrome();
  const root = document.getElementById('mainContent');
  switch (currentView) {
    case 'overview': renderOverview(root); break;
    case 'members': renderMembers(root); break;
    case 'checkin': renderCheckin(root); break;
    case 'plans': renderPlans(root); break;
    case 'payments': renderPayments(root); break;
    case 'settings': renderSettings(root); break;
    default: renderOverview(root);
  }
}

// ===== VIEW: Overview =====
function renderOverview(root) {
  const today = todayISO();
  const currentMonth = today.slice(0, 7);

  let activeCount = 0;
  let expiringCount = 0;
  let expiredCount = 0;
  let frozenCount = 0;

  state.members.forEach((m) => {
    const st = getMemberStatus(m).key;
    if (st === 'active') activeCount++;
    else if (st === 'expiring') { activeCount++; expiringCount++; }
    else if (st === 'expired') expiredCount++;
    else if (st === 'frozen') frozenCount++;
  });

  const monthRevenue = state.payments
    .filter((p) => (p.date || '').startsWith(currentMonth))
    .reduce((acc, p) => acc + Number(p.amount || 0), 0);

  const todayCheckins = state.checkins.filter((c) => c.date === today);

  // Build 6-month revenue chart
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('id-ID', { month: 'short' });
    const total = state.payments
      .filter((p) => (p.date || '').startsWith(key))
      .reduce((acc, p) => acc + Number(p.amount || 0), 0);
    months.push({ key, label, total, current: i === 0 });
  }
  const maxRev = Math.max(...months.map((m) => m.total), 100000);

  // Distribution by plan
  const planCounts = state.plans.map((p) => ({
    name: p.name,
    count: state.members.filter((m) => m.planId === p.id && !m.frozen).length
  })).sort((a, b) => b.count - a.count);
  const totalForDist = Math.max(state.members.length, 1);

  // Expiring & recently expired
  const needRenewal = state.members
    .map((m) => ({ member: m, status: getMemberStatus(m) }))
    .filter(({ status }) => status.key === 'expiring' || status.key === 'expired')
    .sort((a, b) => a.status.daysLeft - b.status.daysLeft)
    .slice(0, 5);

  root.innerHTML = `
    <section class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-head">
          <span class="kpi-label">Member Aktif</span>
          <span class="kpi-icon green">${ICONS.users}</span>
        </div>
        <div class="kpi-value mono">${activeCount}</div>
        <div class="kpi-foot">Dari total <strong>${state.members.length}</strong> member · ${frozenCount} beku</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-head">
          <span class="kpi-label">Pendapatan Bulan Ini</span>
          <span class="kpi-icon orange">${ICONS.wallet}</span>
        </div>
        <div class="kpi-value mono" style="font-size:22px;">${formatRupiah(monthRevenue)}</div>
        <div class="kpi-foot">Bulan <strong>${now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</strong></div>
      </div>

      <div class="kpi-card">
        <div class="kpi-head">
          <span class="kpi-label">Segera Berakhir</span>
          <span class="kpi-icon amber">${ICONS.clock}</span>
        </div>
        <div class="kpi-value mono">${expiringCount}</div>
        <div class="kpi-foot">Dalam ≤ ${state.settings.expiringWarningDays} hari · <strong>${expiredCount}</strong> kedaluwarsa</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-head">
          <span class="kpi-label">Check-in Hari Ini</span>
          <span class="kpi-icon blue">${ICONS.checkin}</span>
        </div>
        <div class="kpi-value mono">${todayCheckins.length}</div>
        <div class="kpi-foot">${todayCheckins.length ? `Terakhir pukul <strong>${formatTime(todayCheckins[todayCheckins.length - 1].timestamp)}</strong>` : 'Belum ada check-in hari ini'}</div>
      </div>
    </section>

    <section class="overview-grid">
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Tren Pendapatan 6 Bulan Terakhir</h2>
            <p class="panel-subtitle">Akumulasi pendaftaran baru & perpanjangan membership</p>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="navigate('payments')">Lihat Transaksi</button>
        </div>
        <div class="panel-body">
          <div class="bar-chart">
            ${months.map((m) => {
              const pct = Math.max(4, Math.round((m.total / maxRev) * 100));
              const shortVal = m.total >= 1000000 ? `${(m.total / 1000000).toFixed(1)}jt` : m.total > 0 ? `${Math.round(m.total / 1000)}rb` : '0';
              return `
                <div class="bar-col ${m.current ? 'current' : ''}">
                  <span class="bar-value mono">${shortVal}</span>
                  <div class="bar-track" title="${formatRupiah(m.total)}">
                    <div class="bar-fill" style="height:${pct}%"></div>
                  </div>
                  <span class="bar-label">${m.label}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Distribusi Paket</h2>
            <p class="panel-subtitle">Paket terpopuler di kalangan member aktif</p>
          </div>
        </div>
        <div class="panel-body">
          <div class="plan-dist-list">
            ${planCounts.map((p, i) => {
              const pct = Math.round((p.count / totalForDist) * 100);
              return `
                <div class="dist-item">
                  <div class="dist-row">
                    <strong>${escapeHTML(p.name)}</strong>
                    <span class="mono">${p.count} member (${pct}%)</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill ${i === 0 ? '' : 'dark'}" style="width:${pct}%"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    </section>

    <section class="overview-bottom">
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Perlu Tindak Lanjut Perpanjangan</h2>
            <p class="panel-subtitle">Member yang masa aktifnya segera habis atau sudah lewat</p>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="memberFilters.status='expiring'; navigate('members')">Semua</button>
        </div>
        <div class="compact-list">
          ${needRenewal.length ? needRenewal.map(({ member, status }) => `
            <div class="compact-item">
              <div class="member-cell">
                ${renderAvatar(member)}
                <div>
                  <span class="member-name">${escapeHTML(member.name)}</span>
                  <span class="member-sub mono">${escapeHTML(member.id)} · ${escapeHTML(getPlan(member.planId).name)}</span>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:10px;">
                <span class="badge ${status.badgeClass}">${status.daysLeft < 0 ? `Lewat ${Math.abs(status.daysLeft)} hr` : status.daysLeft === 0 ? 'Hari ini' : `${status.daysLeft} hr lagi`}</span>
                <button class="btn btn-primary btn-sm" onclick="openRenewModal('${member.id}')">Perpanjang</button>
              </div>
            </div>
          `).join('') : '<div class="empty-state"><strong>Semua member dalam kondisi aktif!</strong>Tidak ada membership yang perlu segera diperpanjang.</div>'}
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Check-in Terbaru Hari Ini</h2>
            <p class="panel-subtitle">${formatDateID(today)}</p>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="navigate('checkin')">Buka Check-in</button>
        </div>
        <div class="compact-list">
          ${todayCheckins.length ? [...todayCheckins].reverse().slice(0, 5).map((c) => `
            <div class="compact-item">
              <div class="member-cell">
                <div class="avatar ${getAvatarTone(c.memberId)}">${getInitials(c.memberName)}</div>
                <div>
                  <span class="member-name">${escapeHTML(c.memberName)}</span>
                  <span class="member-sub">${escapeHTML(c.planName)}</span>
                </div>
              </div>
              <div style="text-align:right;">
                <span class="mono" style="font-weight:700;font-size:12.5px;">${formatTime(c.timestamp)}</span>
                <div class="member-sub">${escapeHTML(c.status)}</div>
              </div>
            </div>
          `).join('') : '<div class="empty-state"><strong>Belum ada kunjungan</strong>Lakukan check-in pertama hari ini.</div>'}
        </div>
      </div>
    </section>
  `;
}

// ===== VIEW: Members =====
function renderMembers(root) {
  const q = memberFilters.search.trim().toLowerCase();
  const filtered = state.members.filter((m) => {
    const st = getMemberStatus(m).key;
    if (memberFilters.status !== 'all' && st !== memberFilters.status) return false;
    if (memberFilters.planId !== 'all' && m.planId !== memberFilters.planId) return false;
    if (q) {
      const hay = `${m.id} ${m.name} ${m.phone} ${m.email}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  root.innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <div class="toolbar" style="flex:1;">
          <div class="search-input-wrap">
            ${ICONS.search}
            <input type="text" class="input" id="memberSearchInput" placeholder="Cari nama, ID (FC-0001), atau no. HP..." value="${escapeHTML(memberFilters.search)}" />
          </div>
          <select class="select select-inline" id="memberPlanFilter">
            <option value="all">Semua Paket</option>
            ${state.plans.map((p) => `<option value="${p.id}" ${memberFilters.planId === p.id ? 'selected' : ''}>${escapeHTML(p.name)}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-secondary btn-sm" onclick="exportMembersCSV()">${ICONS.download}<span>Ekspor CSV</span></button>
          <button class="btn btn-primary btn-sm" onclick="openMemberModal()">${ICONS.plus}<span>Tambah Member</span></button>
        </div>
      </div>
      <div class="panel-header" style="padding-top:12px;padding-bottom:12px;background:var(--surface-muted);">
        <div class="chip-tabs">
          ${[
            ['all', `Semua (${state.members.length})`],
            ['active', 'Aktif'],
            ['expiring', 'Segera Habis'],
            ['expired', 'Kedaluwarsa'],
            ['frozen', 'Beku']
          ].map(([key, label]) => `
            <button class="chip-tab ${memberFilters.status === key ? 'active' : ''}" onclick="memberFilters.status='${key}'; render();">${label}</button>
          `).join('')}
        </div>
        <span class="member-sub">Menampilkan <strong>${filtered.length}</strong> member</span>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Member</th>
              <th>Paket</th>
              <th>Berakhir</th>
              <th>Sisa Hari</th>
              <th>Status</th>
              <th style="text-align:right;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length ? filtered.map((m) => {
              const plan = getPlan(m.planId);
              const st = getMemberStatus(m);
              const totalDur = Math.max(diffDays(m.startDate, m.endDate), 1);
              const pct = Math.max(0, Math.min(100, Math.round((st.daysLeft / totalDur) * 100)));
              const fillColor = st.key === 'expired' ? 'red' : st.key === 'expiring' ? 'amber' : 'green';
              return `
                <tr>
                  <td>
                    <div class="member-cell">
                      ${renderAvatar(m)}
                      <div>
                        <span class="member-name">${escapeHTML(m.name)}</span>
                        <span class="member-sub mono">${escapeHTML(m.id)} · ${escapeHTML(m.phone)}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <strong>${escapeHTML(plan.name)}</strong>
                    <div class="member-sub mono">${formatRupiah(plan.price)}</div>
                  </td>
                  <td class="mono">${formatDateID(m.endDate)}</td>
                  <td>
                    <div class="days-cell">
                      <span class="mono" style="font-size:12px;font-weight:700;">
                        ${st.key === 'frozen' ? 'Dibekukan' : st.daysLeft < 0 ? `Lewat ${Math.abs(st.daysLeft)} hr` : `${st.daysLeft} hari`}
                      </span>
                      <div class="progress-track"><div class="progress-fill ${fillColor}" style="width:${st.key === 'expired' ? 100 : pct}%"></div></div>
                    </div>
                  </td>
                  <td><span class="badge ${st.badgeClass}">${st.label}</span></td>
                  <td>
                    <div class="row-actions">
                      <button class="icon-btn" title="Detail & Kartu Member" onclick="openMemberDetail('${m.id}')">${ICONS.eye}</button>
                      <button class="icon-btn" title="Perpanjang Membership" onclick="openRenewModal('${m.id}')">${ICONS.refresh}</button>
                      <button class="icon-btn" title="${m.frozen ? 'Aktifkan Kembali' : 'Bekukan (Freeze)'}" onclick="toggleFreeze('${m.id}')">${ICONS.freeze}</button>
                      <button class="icon-btn" style="color:var(--danger)" title="Hapus Member" onclick="deleteMember('${m.id}')">${ICONS.trash}</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') : `
              <tr><td colspan="6"><div class="empty-state"><strong>Data member tidak ditemukan</strong>Coba ubah kata kunci pencarian atau filter status.</div></td></tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;

  const searchInput = document.getElementById('memberSearchInput');
  searchInput.addEventListener('input', (e) => {
    memberFilters.search = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const nextInput = document.getElementById('memberSearchInput');
    nextInput.focus();
    nextInput.setSelectionRange(pos, pos);
  });

  document.getElementById('memberPlanFilter').addEventListener('change', (e) => {
    memberFilters.planId = e.target.value;
    render();
  });
}

// ===== VIEW: Check-in =====
function renderCheckin(root) {
  const logs = state.checkins.filter((c) => c.date === checkinDateFilter).slice().reverse();
  const quickMembers = state.members.slice(0, 6);

  root.innerHTML = `
    <section class="checkin-grid">
      <div class="checkin-hero">
        <h2>Validasi Check-in Member</h2>
        <p>Masukkan ID Member (contoh: <span class="mono">FC-0001</span>) atau nama lengkap untuk verifikasi otomatis dan pencatatan absensi.</p>

        <form class="checkin-form" id="checkinForm">
          <input type="text" class="checkin-input" id="checkinInput" placeholder="Ketik ID Member atau Nama..." autocomplete="off" autofocus />
          <button type="submit" class="btn btn-primary" style="padding:12px 22px;font-size:14px;">Check-in</button>
        </form>

        ${lastCheckinResult ? `
          <div class="checkin-result ${lastCheckinResult.tone}">
            <div class="checkin-result-left">
              ${lastCheckinResult.memberId ? `
                <div class="checkin-photo">
                  ${lastCheckinResult.photo
                    ? `<img src="${lastCheckinResult.photo}" alt="Foto ${escapeHTML(lastCheckinResult.memberName || '')}" />`
                    : `${getInitials(lastCheckinResult.memberName || 'M')}`}
                </div>
              ` : ''}
              <div>
                <strong style="display:block;font-size:15px;">${escapeHTML(lastCheckinResult.title)}</strong>
                <span style="font-size:12.5px;opacity:0.9;">${escapeHTML(lastCheckinResult.detail)}</span>
              </div>
            </div>
            ${lastCheckinResult.renewMemberId ? `
              <button class="btn btn-primary btn-sm" onclick="openRenewModal('${lastCheckinResult.renewMemberId}')">Perpanjang Sekarang</button>
            ` : ''}
          </div>
        ` : ''}

        <div class="section-label" style="color:#8b96a3;margin-top:22px;">Pilih Cepat (Simulasi Scan)</div>
        <div class="quick-pick-list">
          ${quickMembers.map((m) => `
            <button type="button" class="quick-pick-chip" onclick="performCheckin('${m.id}')">${escapeHTML(m.id)} · ${escapeHTML(m.name.split(' ')[0])}</button>
          `).join('')}
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Log Absensi</h2>
            <p class="panel-subtitle">${logs.length} kunjungan tercatat</p>
          </div>
          <input type="date" class="input" id="checkinDateInput" value="${checkinDateFilter}" style="width:auto;" />
        </div>
        <div class="compact-list">
          ${logs.length ? logs.map((c) => `
            <div class="compact-item">
              <div class="member-cell">
                ${renderAvatar(c.memberId, c.memberName)}
                <div>
                  <span class="member-name">${escapeHTML(c.memberName)}</span>
                  <span class="member-sub mono">${escapeHTML(c.memberId)} · ${escapeHTML(c.planName)}</span>
                </div>
              </div>
              <div style="text-align:right;">
                <strong class="mono">${formatTime(c.timestamp)}</strong>
                <div>
                  <span class="badge ${c.status === 'Peringatan' ? 'badge-expiring' : 'badge-active'}">${escapeHTML(c.status)}</span>
                </div>
              </div>
            </div>
          `).join('') : '<div class="empty-state"><strong>Belum ada data check-in</strong>Tidak ada kunjungan pada tanggal yang dipilih.</div>'}
        </div>
      </div>
    </section>
  `;

  document.getElementById('checkinForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('checkinInput').value.trim();
    if (!val) return;
    performCheckin(val);
  });

  document.getElementById('checkinDateInput').addEventListener('change', (e) => {
    checkinDateFilter = e.target.value || todayISO();
    render();
  });
}

function performCheckin(query) {
  const q = String(query).trim().toLowerCase();
  const member = state.members.find(
    (m) => m.id.toLowerCase() === q || m.name.toLowerCase().includes(q)
  );

  if (!member) {
    lastCheckinResult = {
      tone: 'error',
      title: 'Member Tidak Ditemukan',
      detail: `Tidak ada member dengan ID atau nama "${query}".`
    };
    showToast('Member tidak ditemukan', 'error');
    render();
    return;
  }

  const st = getMemberStatus(member);
  const plan = getPlan(member.planId);

  if (st.key === 'frozen') {
    lastCheckinResult = {
      tone: 'error',
      memberId: member.id,
      memberName: member.name,
      photo: member.photo || '',
      title: `Akses Ditolak — ${member.name}`,
      detail: `Membership ${member.id} sedang dibekukan (Freeze). Aktifkan kembali di Data Member.`
    };
    showToast('Check-in ditolak: membership beku', 'error');
    render();
    return;
  }

  if (st.key === 'expired') {
    lastCheckinResult = {
      tone: 'error',
      memberId: member.id,
      memberName: member.name,
      photo: member.photo || '',
      title: `Akses Ditolak — ${member.name}`,
      detail: `Paket ${plan.name} telah kedaluwarsa ${Math.abs(st.daysLeft)} hari lalu (${formatDateID(member.endDate)}).`,
      renewMemberId: member.id
    };
    showToast('Check-in ditolak: membership kedaluwarsa', 'error');
    render();
    return;
  }

  const isWarn = st.key === 'expiring';
  state.checkins.push({
    id: `CI-${Date.now()}`,
    memberId: member.id,
    memberName: member.name,
    planName: plan.name,
    date: todayISO(),
    timestamp: new Date().toISOString(),
    status: isWarn ? 'Peringatan' : 'Diizinkan'
  });
  saveState();

  checkinDateFilter = todayISO();
  lastCheckinResult = {
    tone: isWarn ? 'warning' : 'success',
    memberId: member.id,
    memberName: member.name,
    photo: member.photo || '',
    title: isWarn ? `Diizinkan (Segera Habis) — ${member.name}` : `Selamat Datang, ${member.name}!`,
    detail: `Paket ${plan.name} · Sisa masa aktif ${st.daysLeft} hari (s/d ${formatDateID(member.endDate)}).`,
    renewMemberId: isWarn ? member.id : null
  };
  showToast(`Check-in berhasil: ${member.name}`, isWarn ? 'warning' : 'success');
  render();
}

// ===== VIEW: Plans =====
function renderPlans(root) {
  root.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:12px;">
      <p class="member-sub" style="font-size:13px;">Total <strong>${state.plans.length}</strong> paket terdaftar (${state.plans.filter((p) => p.active).length} aktif dijual).</p>
      <button class="btn btn-primary" onclick="openPlanModal()">${ICONS.plus}<span>Buat Paket Baru</span></button>
    </div>

    <section class="plans-grid">
      ${state.plans.map((p) => {
        const subscriberCount = state.members.filter((m) => m.planId === p.id).length;
        return `
          <div class="plan-card ${p.active ? '' : 'inactive'}">
            <div class="plan-card-top">
              <div>
                <h3 class="plan-name">${escapeHTML(p.name)}</h3>
                <span class="plan-duration">Durasi ${p.durationDays} hari</span>
              </div>
              <span class="badge ${p.active ? 'badge-active' : 'badge-neutral'}">${p.active ? 'Aktif' : 'Nonaktif'}</span>
            </div>

            <div class="plan-price mono">${formatRupiah(p.price)}</div>

            <ul class="plan-benefits">
              ${(p.benefits || []).map((b) => `<li>${ICONS.check}<span>${escapeHTML(b)}</span></li>`).join('')}
            </ul>

            <div class="plan-footer">
              <span class="member-sub"><strong>${subscriberCount}</strong> member</span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-secondary btn-sm" onclick="togglePlanActive('${p.id}')">${p.active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                <button class="btn btn-dark btn-sm" onclick="openPlanModal('${p.id}')">Edit</button>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </section>
  `;
}

// ===== VIEW: Payments =====
function renderPayments(root) {
  const today = todayISO();
  const currentMonth = today.slice(0, 7);

  const todayTotal = state.payments.filter((p) => p.date === today).reduce((a, b) => a + Number(b.amount || 0), 0);
  const monthTotal = state.payments.filter((p) => (p.date || '').startsWith(currentMonth)).reduce((a, b) => a + Number(b.amount || 0), 0);
  const allTotal = state.payments.reduce((a, b) => a + Number(b.amount || 0), 0);

  const q = paymentFilters.search.trim().toLowerCase();
  const filtered = [...state.payments]
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.id.localeCompare(a.id))
    .filter((p) => {
      if (paymentFilters.method !== 'all' && p.method !== paymentFilters.method) return false;
      if (q && !`${p.id} ${p.memberName} ${p.memberId} ${p.planName}`.toLowerCase().includes(q)) return false;
      return true;
    });

  root.innerHTML = `
    <section class="kpi-grid" style="grid-template-columns:repeat(3, minmax(0, 1fr));">
      <div class="kpi-card">
        <span class="kpi-label">Pemasukan Hari Ini</span>
        <div class="kpi-value mono" style="font-size:23px;">${formatRupiah(todayTotal)}</div>
        <div class="kpi-foot">${formatDateID(today)}</div>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Pemasukan Bulan Ini</span>
        <div class="kpi-value mono" style="font-size:23px;">${formatRupiah(monthTotal)}</div>
        <div class="kpi-foot">Akumulasi bulan berjalan</div>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Total Transaksi Tercatat</span>
        <div class="kpi-value mono" style="font-size:23px;">${formatRupiah(allTotal)}</div>
        <div class="kpi-foot">${state.payments.length} invoice tersimpan</div>
      </div>
    </section>

    <div class="panel">
      <div class="panel-header">
        <div class="toolbar" style="flex:1;">
          <div class="search-input-wrap">
            ${ICONS.search}
            <input type="text" class="input" id="paymentSearchInput" placeholder="Cari no. invoice, nama member, atau paket..." value="${escapeHTML(paymentFilters.search)}" />
          </div>
          <select class="select select-inline" id="paymentMethodFilter">
            <option value="all">Semua Metode</option>
            ${['QRIS', 'Transfer Bank', 'Kartu Debit/Kredit', 'Tunai'].map((m) => `<option value="${m}" ${paymentFilters.method === m ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
        </div>
        <button class="btn btn-secondary btn-sm" onclick="exportPaymentsCSV()">${ICONS.download}<span>Ekspor CSV</span></button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>No. Invoice</th>
              <th>Tanggal</th>
              <th>Member</th>
              <th>Paket / Jenis</th>
              <th>Metode</th>
              <th>Nominal</th>
              <th style="text-align:right;">Struk</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length ? filtered.map((p) => `
              <tr>
                <td class="mono" style="font-weight:700;">${escapeHTML(p.id)}</td>
                <td class="mono">${formatDateID(p.date)}</td>
                <td>
                  <strong>${escapeHTML(p.memberName)}</strong>
                  <div class="member-sub mono">${escapeHTML(p.memberId)}</div>
                </td>
                <td>
                  <span>${escapeHTML(p.planName)}</span>
                  <div class="member-sub">${escapeHTML(p.type)}</div>
                </td>
                <td><span class="badge badge-neutral">${escapeHTML(p.method)}</span></td>
                <td class="mono" style="font-weight:700;">${formatRupiah(p.amount)}</td>
                <td style="text-align:right;">
                  <button class="btn btn-secondary btn-sm" onclick="openInvoiceModal('${p.id}')">${ICONS.receipt}<span>Invoice</span></button>
                </td>
              </tr>
            `).join('') : '<tr><td colspan="7"><div class="empty-state"><strong>Belum ada transaksi</strong>Data pembayaran yang sesuai filter tidak ditemukan.</div></td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('paymentSearchInput').addEventListener('input', (e) => {
    paymentFilters.search = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const next = document.getElementById('paymentSearchInput');
    next.focus();
    next.setSelectionRange(pos, pos);
  });

  document.getElementById('paymentMethodFilter').addEventListener('change', (e) => {
    paymentFilters.method = e.target.value;
    render();
  });
}

// ===== VIEW: Settings =====
function renderSettings(root) {
  const s = state.settings;
  root.innerHTML = `
    <section class="settings-grid">
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Profil Gym & Preferensi</h2>
            <p class="panel-subtitle">Informasi ini muncul pada kartu member dan struk invoice.</p>
          </div>
        </div>
        <div class="panel-body">
          <form id="settingsForm" class="form-grid">
            <div class="form-group full">
              <label class="form-label" for="setGymName">Nama Gym</label>
              <input class="input" id="setGymName" value="${escapeHTML(s.gymName)}" required />
            </div>
            <div class="form-group full">
              <label class="form-label" for="setAddress">Alamat</label>
              <input class="input" id="setAddress" value="${escapeHTML(s.address)}" />
            </div>
            <div class="form-group">
              <label class="form-label" for="setPhone">No. Telepon</label>
              <input class="input" id="setPhone" value="${escapeHTML(s.phone)}" />
            </div>
            <div class="form-group">
              <label class="form-label" for="setPrefix">Prefix ID Member</label>
              <input class="input mono" id="setPrefix" value="${escapeHTML(s.idPrefix)}" maxlength="5" required />
            </div>
            <div class="form-group full">
              <label class="form-label" for="setWarnDays">Pengingat "Segera Habis" (hari sebelum berakhir)</label>
              <input class="input mono" type="number" min="1" max="30" id="setWarnDays" value="${s.expiringWarningDays}" required />
            </div>
            <div class="form-group full" style="margin-top:6px;">
              <button type="submit" class="btn btn-primary" style="align-self:flex-start;">Simpan Pengaturan</button>
            </div>
          </form>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Manajemen Data</h2>
            <p class="panel-subtitle">Ekspor laporan, cadangkan, atau reset data demo lokal.</p>
          </div>
        </div>
        <div class="panel-body">
          <div class="data-action-list">
            <div class="data-action-row">
              <div>
                <strong>Ekspor Data Member (CSV)</strong>
                <span>Cocok dibuka di Microsoft Excel atau Google Sheets.</span>
              </div>
              <button class="btn btn-secondary btn-sm" onclick="exportMembersCSV()">Ekspor</button>
            </div>
            <div class="data-action-row">
              <div>
                <strong>Cadangkan Semua Data (JSON)</strong>
                <span>Unduh backup lengkap member, paket, absensi & transaksi.</span>
              </div>
              <button class="btn btn-secondary btn-sm" onclick="exportBackupJSON()">Backup</button>
            </div>
            <div class="data-action-row">
              <div>
                <strong>Pulihkan Backup (JSON)</strong>
                <span>Impor file cadangan JSON yang pernah diunduh.</span>
              </div>
              <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
                Impor
                <input type="file" accept="application/json" id="importJsonInput" hidden />
              </label>
            </div>
            <div class="data-action-row">
              <div>
                <strong>Reset ke Data Demo</strong>
                <span>Hapus perubahan lokal dan kembalikan contoh awal.</span>
              </div>
              <button class="btn btn-danger-ghost btn-sm" onclick="resetDemoData()">Reset</button>
            </div>
          </div>
        </div>
      </div>
    </section>
    ${window.LSGymCloud ? window.LSGymCloud.renderCloudSettingsPanel() : ''}
  `;

  document.getElementById('settingsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.settings = {
      gymName: document.getElementById('setGymName').value.trim() || 'LS GYM 2.0',
      address: document.getElementById('setAddress').value.trim(),
      phone: document.getElementById('setPhone').value.trim(),
      idPrefix: (document.getElementById('setPrefix').value.trim() || 'FC').toUpperCase(),
      expiringWarningDays: Math.max(1, Number(document.getElementById('setWarnDays').value || 7))
    };
    saveState();
    showToast('Pengaturan berhasil disimpan');
    render();
  });

  document.getElementById('importJsonInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.members || !parsed.plans) throw new Error('Format tidak valid');
        state = parsed;
        saveState();
        showToast('Backup berhasil dipulihkan');
        render();
      } catch {
        showToast('File backup tidak valid', 'error');
      }
    };
    reader.readAsText(file);
  });

  if (window.LSGymCloud && typeof window.LSGymCloud.bindCloudSettingsEvents === 'function') {
    window.LSGymCloud.bindCloudSettingsEvents();
  }
}

// ===== Modals: Add/Edit Member =====
function openMemberModal(memberId = null) {
  const existing = memberId ? state.members.find((m) => m.id === memberId) : null;
  const activePlans = state.plans.filter((p) => p.active || (existing && p.id === existing.planId));
  const defaultPlan = existing ? getPlan(existing.planId) : activePlans[0] || state.plans[0];
  const defaultStart = existing ? existing.startDate : todayISO();

  let draftPhoto = existing?.photo || '';

  openModal(
    existing ? `Edit Member — ${existing.id}` : 'Daftar Member Baru',
    `
    <form id="memberForm">
      <div class="form-grid">
        <div class="form-group full">
          <span class="form-label">Foto Member (Opsional)</span>
          <div class="photo-upload-row">
            <div class="photo-preview" id="mfPhotoPreview">
              ${draftPhoto ? `<img src="${draftPhoto}" alt="Preview foto member" />` : getInitials(existing?.name || 'M')}
            </div>
            <div class="photo-upload-controls">
              <div class="photo-upload-btns">
                <label class="btn btn-dark btn-sm" style="cursor:pointer;">
                  Ambil Foto (Kamera)
                  <input type="file" accept="image/*" capture="environment" id="mfCameraInput" hidden />
                </label>
                <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
                  Galeri
                  <input type="file" accept="image/*" id="mfGalleryInput" hidden />
                </label>
                <button type="button" class="btn btn-danger-ghost btn-sm" id="mfRemovePhotoBtn" ${draftPhoto ? '' : 'hidden'}>Hapus</button>
              </div>
              <span class="photo-hint">Otomatis dikompres ringan agar cepat tampil saat check-in.</span>
            </div>
          </div>
        </div>
        <div class="form-group full">
          <label class="form-label" for="mfName">Nama Lengkap</label>
          <input class="input" id="mfName" required placeholder="Contoh: Andi Wijaya" value="${escapeHTML(existing?.name || '')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="mfPhone">No. WhatsApp / HP</label>
          <input class="input" id="mfPhone" required placeholder="0812-xxxx-xxxx" value="${escapeHTML(existing?.phone || '')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="mfEmail">Email</label>
          <input class="input" type="email" id="mfEmail" placeholder="nama@email.com" value="${escapeHTML(existing?.email || '')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="mfGender">Jenis Kelamin</label>
          <select class="select" id="mfGender">
            <option value="L" ${existing?.gender === 'L' ? 'selected' : ''}>Laki-laki</option>
            <option value="P" ${existing?.gender === 'P' ? 'selected' : ''}>Perempuan</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" for="mfBirth">Tanggal Lahir</label>
          <input class="input" type="date" id="mfBirth" value="${escapeHTML(existing?.birthDate || '1996-01-01')}" />
        </div>
        ${!existing ? `
        <div class="form-group">
          <label class="form-label" for="mfPlan">Pilih Paket Membership</label>
          <select class="select" id="mfPlan">
            ${activePlans.map((p) => `<option value="${p.id}" data-price="${p.price}" data-days="${p.durationDays}">${escapeHTML(p.name)} — ${formatRupiah(p.price)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" for="mfStart">Tanggal Mulai</label>
          <input class="input" type="date" id="mfStart" value="${defaultStart}" required />
        </div>
        <div class="form-group full">
          <label class="form-label" for="mfMethod">Metode Pembayaran</label>
          <select class="select" id="mfMethod">
            <option value="QRIS">QRIS</option>
            <option value="Transfer Bank">Transfer Bank</option>
            <option value="Kartu Debit/Kredit">Kartu Debit/Kredit</option>
            <option value="Tunai">Tunai</option>
          </select>
        </div>
        ` : ''}
        <div class="form-group full">
          <label class="form-label" for="mfNotes">Catatan / Tujuan Latihan</label>
          <input class="input" id="mfNotes" placeholder="Contoh: Fat loss, Muscle gain, dll." value="${escapeHTML(existing?.notes || '')}" />
        </div>
      </div>

      ${!existing ? `
      <div class="form-summary-box">
        <div>
          <div class="member-sub">Estimasi Berakhir</div>
          <strong class="mono" id="mfEndPreview">${formatDateID(addDays(defaultStart, defaultPlan.durationDays))}</strong>
        </div>
        <div style="text-align:right;">
          <div class="member-sub">Total Bayar</div>
          <strong class="mono" style="font-size:17px;color:var(--accent-ink);" id="mfPricePreview">${formatRupiah(defaultPlan.price)}</strong>
        </div>
      </div>
      ` : ''}

      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
        <button type="submit" class="btn btn-primary">${existing ? 'Simpan Perubahan' : 'Daftarkan & Catat Pembayaran'}</button>
      </div>
    </form>
    `
  );

  const updatePhotoPreview = () => {
    const preview = document.getElementById('mfPhotoPreview');
    const rmBtn = document.getElementById('mfRemovePhotoBtn');
    const nameNow = document.getElementById('mfName').value.trim() || existing?.name || 'M';
    if (preview) {
      preview.innerHTML = draftPhoto ? `<img src="${draftPhoto}" alt="Preview foto member" />` : getInitials(nameNow);
    }
    if (rmBtn) rmBtn.hidden = !draftPhoto;
  };

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      draftPhoto = await compressImageToDataURL(file, 320, 0.78);
      updatePhotoPreview();
      showToast('Foto berhasil dipilih & dikompres');
    } catch (err) {
      showToast(err.message || 'Gagal memproses foto', 'error');
    } finally {
      e.target.value = '';
    }
  };

  document.getElementById('mfCameraInput')?.addEventListener('change', handlePhotoSelect);
  document.getElementById('mfGalleryInput')?.addEventListener('change', handlePhotoSelect);
  document.getElementById('mfRemovePhotoBtn')?.addEventListener('click', () => {
    draftPhoto = '';
    updatePhotoPreview();
  });

  if (!existing) {
    const updatePreview = () => {
      const plan = getPlan(document.getElementById('mfPlan').value);
      const start = document.getElementById('mfStart').value || todayISO();
      document.getElementById('mfEndPreview').textContent = formatDateID(addDays(start, plan.durationDays));
      document.getElementById('mfPricePreview').textContent = formatRupiah(plan.price);
    };
    document.getElementById('mfPlan').addEventListener('change', updatePreview);
    document.getElementById('mfStart').addEventListener('change', updatePreview);
  }

  document.getElementById('memberForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (existing) {
      existing.name = document.getElementById('mfName').value.trim();
      existing.phone = document.getElementById('mfPhone').value.trim();
      existing.email = document.getElementById('mfEmail').value.trim();
      existing.gender = document.getElementById('mfGender').value;
      existing.birthDate = document.getElementById('mfBirth').value;
      existing.notes = document.getElementById('mfNotes').value.trim();
      existing.photo = draftPhoto;
      saveState();
      closeModal();
      showToast('Data member diperbarui');
      render();
      return;
    }

    const plan = getPlan(document.getElementById('mfPlan').value);
    const startDate = document.getElementById('mfStart').value || todayISO();
    const endDate = addDays(startDate, plan.durationDays);
    const prefix = state.settings.idPrefix || 'FC';
    const newId = `${prefix}-${String(state.nextMemberSeq++).padStart(4, '0')}`;
    const newMember = {
      id: newId,
      name: document.getElementById('mfName').value.trim(),
      phone: document.getElementById('mfPhone').value.trim(),
      email: document.getElementById('mfEmail').value.trim(),
      gender: document.getElementById('mfGender').value,
      birthDate: document.getElementById('mfBirth').value,
      planId: plan.id,
      startDate,
      endDate,
      frozen: false,
      notes: document.getElementById('mfNotes').value.trim(),
      photo: draftPhoto,
      createdAt: todayISO()
    };
    state.members.unshift(newMember);

    const invoiceId = `INV-${state.nextInvoiceSeq++}`;
    state.payments.unshift({
      id: invoiceId,
      memberId: newId,
      memberName: newMember.name,
      planId: plan.id,
      planName: plan.name,
      amount: plan.price,
      method: document.getElementById('mfMethod').value,
      date: todayISO(),
      type: 'Pendaftaran Baru'
    });

    saveState();
    closeModal();
    showToast(`Member ${newMember.name} (${newId}) berhasil terdaftar`);
    currentView = 'members';
    render();
    openMemberDetail(newId);
  });
}

// ===== Modal: Member Detail & Digital Card =====
function openMemberDetail(memberId) {
  const m = state.members.find((x) => x.id === memberId);
  if (!m) return;
  const plan = getPlan(m.planId);
  const st = getMemberStatus(m);
  const payHistory = state.payments.filter((p) => p.memberId === m.id).slice().reverse();
  const ciHistory = state.checkins.filter((c) => c.memberId === m.id).slice().reverse().slice(0, 6);

  openModal(
    `Kartu & Detail Member`,
    `
    <div class="member-card-preview">
      <div class="member-card-left">
        <div class="member-card-avatar">
          ${m.photo ? `<img src="${m.photo}" alt="Foto ${escapeHTML(m.name)}" />` : getInitials(m.name)}
        </div>
        <div class="member-card-info">
          <span class="member-card-brand">${escapeHTML(state.settings.gymName)} · MEMBER PASS</span>
          <div class="member-card-name">${escapeHTML(m.name)}</div>
          <div class="member-card-meta">
            <div>ID Member<strong class="mono">${escapeHTML(m.id)}</strong></div>
            <div>Paket<strong>${escapeHTML(plan.name)}</strong></div>
            <div>Berlaku s/d<strong class="mono">${formatDateID(m.endDate)}</strong></div>
          </div>
        </div>
      </div>
      <div class="qr-box" aria-label="QR Code Member">${generateQRCodeSVG(`${state.settings.gymName}|${m.id}|${m.endDate}`)}</div>
    </div>

    <div class="detail-grid">
      <div class="detail-kv"><span>Status Keanggotaan</span><strong><span class="badge ${st.badgeClass}">${st.label}</span></strong></div>
      <div class="detail-kv"><span>Sisa Masa Aktif</span><strong class="mono">${st.daysLeft < 0 ? `Lewat ${Math.abs(st.daysLeft)} hari` : `${st.daysLeft} hari`}</strong></div>
      <div class="detail-kv"><span>No. WhatsApp / HP</span><strong class="mono">${escapeHTML(m.phone)}</strong></div>
      <div class="detail-kv"><span>Email</span><strong>${escapeHTML(m.email || '-')}</strong></div>
      <div class="detail-kv"><span>Tanggal Lahir / Gender</span><strong>${formatDateID(m.birthDate)} (${m.gender === 'P' ? 'Perempuan' : 'Laki-laki'})</strong></div>
      <div class="detail-kv"><span>Catatan / Tujuan</span><strong>${escapeHTML(m.notes || '-')}</strong></div>
    </div>

    <div class="section-label">Riwayat Pembayaran (${payHistory.length})</div>
    ${payHistory.length ? `
      <table class="mini-table">
        <thead><tr><th>Invoice</th><th>Tanggal</th><th>Paket</th><th>Nominal</th></tr></thead>
        <tbody>
          ${payHistory.map((p) => `<tr><td class="mono">${escapeHTML(p.id)}</td><td class="mono">${formatDateID(p.date)}</td><td>${escapeHTML(p.planName)}</td><td class="mono"><strong>${formatRupiah(p.amount)}</strong></td></tr>`).join('')}
        </tbody>
      </table>
    ` : '<p class="member-sub">Belum ada riwayat transaksi.</p>'}

    <div class="section-label">Kunjungan Terakhir (${ciHistory.length})</div>
    ${ciHistory.length ? `
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        ${ciHistory.map((c) => `<span class="badge badge-neutral mono">${formatDateID(c.date)} · ${formatTime(c.timestamp)}</span>`).join('')}
      </div>
    ` : '<p class="member-sub">Belum ada catatan check-in.</p>'}

    <div class="form-actions no-print">
      <button type="button" class="btn btn-secondary btn-sm" onclick="window.print()">${ICONS.print}<span>Cetak Kartu</span></button>
      <button type="button" class="btn btn-secondary btn-sm" onclick="openMemberModal('${m.id}')">${ICONS.edit}<span>Edit</span></button>
      <button type="button" class="btn btn-success btn-sm" onclick="performCheckin('${m.id}'); closeModal();">${ICONS.checkin}<span>Check-in</span></button>
      <button type="button" class="btn btn-primary btn-sm" onclick="openRenewModal('${m.id}')">${ICONS.refresh}<span>Perpanjang</span></button>
    </div>
    `,
    true
  );
}

// ===== Modal: Renew Membership =====
function openRenewModal(memberId) {
  const m = state.members.find((x) => x.id === memberId);
  if (!m) return;
  const activePlans = state.plans.filter((p) => p.active || p.id === m.planId);
  const baseDate = diffDays(todayISO(), m.endDate) > 0 ? m.endDate : todayISO();
  const initialPlan = getPlan(m.planId);

  openModal(
    `Perpanjang Membership — ${m.name}`,
    `
    <form id="renewForm">
      <div class="member-sub" style="margin-bottom:14px;">
        Saat ini: <strong>${escapeHTML(initialPlan.name)}</strong> · Berakhir <strong class="mono">${formatDateID(m.endDate)}</strong>
      </div>
      <div class="form-grid">
        <div class="form-group full">
          <label class="form-label" for="rfPlan">Pilih Paket Perpanjangan</label>
          <select class="select" id="rfPlan">
            ${activePlans.map((p) => `<option value="${p.id}" ${p.id === m.planId ? 'selected' : ''}>${escapeHTML(p.name)} (${p.durationDays} hari) — ${formatRupiah(p.price)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group full">
          <label class="form-label" for="rfMethod">Metode Pembayaran</label>
          <select class="select" id="rfMethod">
            <option value="QRIS">QRIS</option>
            <option value="Transfer Bank">Transfer Bank</option>
            <option value="Kartu Debit/Kredit">Kartu Debit/Kredit</option>
            <option value="Tunai">Tunai</option>
          </select>
        </div>
      </div>

      <div class="form-summary-box" style="margin-top:14px;">
        <div>
          <div class="member-sub">Berlaku Baru s/d</div>
          <strong class="mono" id="rfNewEnd">${formatDateID(addDays(baseDate, initialPlan.durationDays))}</strong>
        </div>
        <div style="text-align:right;">
          <div class="member-sub">Total Tagihan</div>
          <strong class="mono" style="font-size:17px;color:var(--accent-ink);" id="rfPrice">${formatRupiah(initialPlan.price)}</strong>
        </div>
      </div>

      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
        <button type="submit" class="btn btn-primary">Konfirmasi Perpanjangan</button>
      </div>
    </form>
    `
  );

  document.getElementById('rfPlan').addEventListener('change', (e) => {
    const plan = getPlan(e.target.value);
    document.getElementById('rfNewEnd').textContent = formatDateID(addDays(baseDate, plan.durationDays));
    document.getElementById('rfPrice').textContent = formatRupiah(plan.price);
  });

  document.getElementById('renewForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const plan = getPlan(document.getElementById('rfPlan').value);
    const method = document.getElementById('rfMethod').value;

    m.planId = plan.id;
    m.endDate = addDays(baseDate, plan.durationDays);
    m.frozen = false;

    const invId = `INV-${state.nextInvoiceSeq++}`;
    state.payments.unshift({
      id: invId,
      memberId: m.id,
      memberName: m.name,
      planId: plan.id,
      planName: plan.name,
      amount: plan.price,
      method,
      date: todayISO(),
      type: 'Perpanjangan'
    });

    saveState();
    closeModal();
    showToast(`${m.name} berhasil diperpanjang s/d ${formatDateID(m.endDate)}`);
    render();
    openInvoiceModal(invId);
  });
}

// ===== Modal: Plan CRUD =====
function openPlanModal(planId = null) {
  const existing = planId ? state.plans.find((p) => p.id === planId) : null;
  openModal(
    existing ? `Edit Paket — ${existing.name}` : 'Buat Paket Membership Baru',
    `
    <form id="planForm">
      <div class="form-grid">
        <div class="form-group full">
          <label class="form-label" for="pfName">Nama Paket</label>
          <input class="input" id="pfName" required placeholder="Contoh: Paket Pelajar Bulanan" value="${escapeHTML(existing?.name || '')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="pfPrice">Harga (Rp)</label>
          <input class="input mono" type="number" min="0" step="1000" id="pfPrice" required value="${existing?.price ?? 250000}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="pfDays">Durasi Aktif (Hari)</label>
          <input class="input mono" type="number" min="1" id="pfDays" required value="${existing?.durationDays ?? 30}" />
        </div>
        <div class="form-group full">
          <label class="form-label" for="pfBenefits">Fasilitas / Benefit (satu per baris)</label>
          <textarea class="textarea" id="pfBenefits" rows="4" placeholder="Akses semua alat gym&#10;Akses loker & shower">${escapeHTML((existing?.benefits || []).join('\n'))}</textarea>
        </div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
        <button type="submit" class="btn btn-primary">${existing ? 'Simpan Perubahan' : 'Buat Paket'}</button>
      </div>
    </form>
    `
  );

  document.getElementById('planForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const benefits = document.getElementById('pfBenefits').value
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const data = {
      name: document.getElementById('pfName').value.trim(),
      price: Number(document.getElementById('pfPrice').value || 0),
      durationDays: Math.max(1, Number(document.getElementById('pfDays').value || 30)),
      benefits
    };

    if (existing) {
      Object.assign(existing, data);
      showToast(`Paket "${existing.name}" diperbarui`);
    } else {
      state.plans.push({
        id: `plan-${Date.now()}`,
        active: true,
        ...data
      });
      showToast(`Paket "${data.name}" ditambahkan`);
    }
    saveState();
    closeModal();
    render();
  });
}

// ===== Modal: Invoice Receipt =====
function openInvoiceModal(invoiceId) {
  const p = state.payments.find((x) => x.id === invoiceId);
  if (!p) return;
  openModal(
    `Struk Pembayaran — ${p.id}`,
    `
    <div class="invoice-box">
      <div class="invoice-top">
        <div>
          <strong style="font-size:17px;">${escapeHTML(state.settings.gymName)}</strong>
          <div class="member-sub">${escapeHTML(state.settings.address)}</div>
          <div class="member-sub">${escapeHTML(state.settings.phone)}</div>
        </div>
        <div style="text-align:right;">
          <div class="mono" style="font-weight:800;font-size:14px;">${escapeHTML(p.id)}</div>
          <div class="member-sub mono">${formatDateID(p.date)}</div>
          <span class="badge badge-active" style="margin-top:6px;">Lunas</span>
        </div>
      </div>

      <div class="detail-grid" style="margin-bottom:14px;">
        <div class="detail-kv"><span>Dibayar Oleh</span><strong>${escapeHTML(p.memberName)}</strong></div>
        <div class="detail-kv"><span>ID Member</span><strong class="mono">${escapeHTML(p.memberId)}</strong></div>
        <div class="detail-kv"><span>Jenis Transaksi</span><strong>${escapeHTML(p.type)}</strong></div>
        <div class="detail-kv"><span>Metode Pembayaran</span><strong>${escapeHTML(p.method)}</strong></div>
      </div>

      <table class="mini-table">
        <thead><tr><th>Item</th><th style="text-align:right;">Nominal</th></tr></thead>
        <tbody>
          <tr><td>Paket Membership: <strong>${escapeHTML(p.planName)}</strong></td><td class="mono" style="text-align:right;">${formatRupiah(p.amount)}</td></tr>
        </tbody>
      </table>

      <div class="invoice-total-row">
        <span>Total Dibayar</span>
        <span class="mono" style="color:var(--accent-ink);">${formatRupiah(p.amount)}</span>
      </div>
    </div>

    <div class="form-actions no-print">
      <button type="button" class="btn btn-secondary" onclick="closeModal()">Tutup</button>
      <button type="button" class="btn btn-primary" onclick="window.print()">${ICONS.print}<span>Cetak Invoice</span></button>
    </div>
    `
  );
}

// ===== Actions =====
function toggleFreeze(memberId) {
  const m = state.members.find((x) => x.id === memberId);
  if (!m) return;
  m.frozen = !m.frozen;
  saveState();
  showToast(m.frozen ? `${m.name} dibekukan sementara` : `${m.name} diaktifkan kembali`, m.frozen ? 'warning' : 'success');
  render();
}

function deleteMember(memberId) {
  const m = state.members.find((x) => x.id === memberId);
  if (!m) return;
  if (!confirm(`Hapus member "${m.name}" (${m.id}) dari daftar?`)) return;
  state.members = state.members.filter((x) => x.id !== memberId);
  if (window.LSGymCloud && typeof window.LSGymCloud.markMemberDeleted === 'function') {
    window.LSGymCloud.markMemberDeleted(memberId);
  }
  saveState();
  showToast(`Member ${m.name} dihapus`);
  render();
}

function togglePlanActive(planId) {
  const p = state.plans.find((x) => x.id === planId);
  if (!p) return;
  p.active = !p.active;
  saveState();
  showToast(`Paket "${p.name}" ${p.active ? 'diaktifkan' : 'dinonaktifkan'}`);
  render();
}

function resetDemoData() {
  if (!confirm('Reset semua data ke contoh awal? Perubahan lokal akan hilang.')) return;
  state = buildSeedData();
  saveState();
  lastCheckinResult = null;
  showToast('Data demo berhasil dipulihkan');
  render();
}

// ===== Export Utilities =====
function downloadFile(filename, content, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function csvCell(val) {
  return `"${String(val ?? '').replace(/"/g, '""')}"`;
}

function exportMembersCSV() {
  const headers = ['ID', 'Nama', 'HP', 'Email', 'Gender', 'Paket', 'Mulai', 'Berakhir', 'Status', 'Catatan'];
  const rows = state.members.map((m) => [
    m.id, m.name, m.phone, m.email, m.gender,
    getPlan(m.planId).name, m.startDate, m.endDate,
    getMemberStatus(m).label, m.notes
  ].map(csvCell).join(','));
  downloadFile(`ls-gym-members-${todayISO()}.csv`, [headers.join(','), ...rows].join('\n'), 'text/csv;charset=utf-8');
  showToast('CSV data member diunduh');
}

function exportPaymentsCSV() {
  const headers = ['Invoice', 'Tanggal', 'ID Member', 'Nama Member', 'Paket', 'Jenis', 'Metode', 'Nominal'];
  const rows = state.payments.map((p) => [
    p.id, p.date, p.memberId, p.memberName, p.planName, p.type, p.method, p.amount
  ].map(csvCell).join(','));
  downloadFile(`ls-gym-payments-${todayISO()}.csv`, [headers.join(','), ...rows].join('\n'), 'text/csv;charset=utf-8');
  showToast('CSV pembayaran diunduh');
}

function exportBackupJSON() {
  downloadFile(`ls-gym-backup-${todayISO()}.json`, JSON.stringify(state, null, 2), 'application/json');
  showToast('Backup JSON diunduh');
}

// ===== Bootstrap Events =====
document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => navigate(btn.dataset.view));
});

document.getElementById('addMemberTopBtn').addEventListener('click', () => openMemberModal());
document.getElementById('quickCheckinNavBtn').addEventListener('click', () => navigate('checkin'));
document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
document.getElementById('modalBackdrop').addEventListener('click', (e) => {
  if (e.target.id === 'modalBackdrop') closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('sidebarOverlay');
document.getElementById('mobileMenuBtn').addEventListener('click', () => {
  sidebar.classList.add('open');
  overlay.classList.add('open');
});
document.getElementById('sidebarCloseBtn').addEventListener('click', () => {
  sidebar.classList.remove('open');
  overlay.classList.remove('open');
});
overlay.addEventListener('click', () => {
  sidebar.classList.remove('open');
  overlay.classList.remove('open');
});

// Initial render
navigate('overview');
