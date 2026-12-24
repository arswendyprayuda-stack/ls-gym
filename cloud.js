/* LS GYM 2.0 — Supabase Cloud Sync & Admin Auth Module
 * Mendukung mode Hybrid:
 * - Jika Supabase belum dikonfigurasi -> Mode Lokal (localStorage).
 * - Jika Supabase URL & Anon Key diisi -> Mode Online (PostgreSQL + Auth + Realtime).
 */

(function () {
  const CLOUD_CFG_KEY = 'ls_gym_supabase_config';

  let client = null;
  let session = null;
  let forceLocalMode = false;
  let isSyncing = false;
  let syncTimer = null;
  let realtimeChannel = null;
  let lastSyncedAt = null;
  let pendingDeletes = { members: new Set(), plans: new Set() };

  function getSavedConfig() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(CLOUD_CFG_KEY) || '{}') || {};
    } catch {
      saved = {};
    }
    const fileCfg = window.LS_GYM_CONFIG || {};
    return {
      supabaseUrl: (saved.supabaseUrl || fileCfg.supabaseUrl || '').trim(),
      supabaseAnonKey: (saved.supabaseAnonKey || fileCfg.supabaseAnonKey || '').trim()
    };
  }

  function hasConfig() {
    const cfg = getSavedConfig();
    return Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase?.createClient);
  }

  function isOnlineActive() {
    return Boolean(client && session && !forceLocalMode);
  }

  function updateSidebarBadge(mode, note) {
    const dot = document.getElementById('storageStatusDot');
    const text = document.getElementById('storageStatusText');
    const sub = document.getElementById('storageStatusNote');
    const actions = document.getElementById('cloudFooterActions');
    if (!dot || !text || !sub) return;

    dot.classList.remove('online', 'syncing');
    if (mode === 'syncing') {
      dot.classList.add('syncing');
      text.textContent = 'Menyinkronkan...';
      sub.textContent = note || 'Menghubungkan ke database online.';
      if (actions) actions.hidden = false;
    } else if (mode === 'online') {
      dot.classList.add('online');
      text.textContent = 'Database Online Aktif';
      const timeLabel = lastSyncedAt
        ? `Tersinkron ${lastSyncedAt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`
        : 'Tersambung ke Supabase';
      sub.textContent = note || `${session?.user?.email || 'Admin'} · ${timeLabel}`;
      if (actions) actions.hidden = false;
    } else {
      text.textContent = 'Penyimpanan Lokal Aktif';
      sub.textContent = note || 'Data tersimpan otomatis di browser Anda.';
      if (actions) actions.hidden = true;
    }
  }

  function showAuthOverlay(show, errorMsg = '') {
    const overlay = document.getElementById('authOverlay');
    const errEl = document.getElementById('authErrorMsg');
    if (!overlay) return;
    overlay.hidden = !show;
    if (errEl) {
      errEl.textContent = errorMsg;
      errEl.hidden = !errorMsg;
    }
  }

  // ===== Mapping DB <-> App State =====
  function mapDbToState(settingsRow, plansRows, membersRows, paymentsRows, checkinsRows) {
    const fallback = typeof buildSeedData === 'function' ? buildSeedData() : { settings: {}, plans: [], members: [], payments: [], checkins: [] };
    const settings = settingsRow ? {
      gymName: settingsRow.gym_name || 'LS GYM 2.0',
      address: settingsRow.address || '',
      phone: settingsRow.phone || '',
      idPrefix: settingsRow.id_prefix || 'LS',
      expiringWarningDays: Number(settingsRow.expiring_warning_days || 7)
    } : fallback.settings;

    const plans = (plansRows || []).map((p) => ({
      id: p.id,
      name: p.name,
      price: Number(p.price || 0),
      durationDays: Number(p.duration_days || 30),
      active: Boolean(p.active),
      benefits: Array.isArray(p.benefits) ? p.benefits : []
    }));

    const members = (membersRows || []).map((m) => ({
      id: m.id,
      name: m.name,
      phone: m.phone,
      email: m.email || '',
      gender: m.gender || 'L',
      birthDate: m.birth_date || '',
      planId: m.plan_id,
      startDate: m.start_date,
      endDate: m.end_date,
      frozen: Boolean(m.frozen),
      notes: m.notes || '',
      photo: m.photo || '',
      createdAt: m.created_at || m.start_date
    }));

    const payments = (paymentsRows || []).map((p) => ({
      id: p.id,
      memberId: p.member_id,
      memberName: p.member_name,
      planId: p.plan_id,
      planName: p.plan_name,
      amount: Number(p.amount || 0),
      method: p.method,
      date: p.date,
      type: p.type
    }));

    const checkins = (checkinsRows || []).map((c) => ({
      id: c.id,
      memberId: c.member_id,
      memberName: c.member_name,
      planName: c.plan_name,
      date: c.date,
      timestamp: c.timestamp,
      status: c.status
    }));

    const maxMemberNum = members.reduce((mx, m) => {
      const n = parseInt(String(m.id).split('-').pop(), 10);
      return Number.isFinite(n) && n > mx ? n : mx;
    }, 0);
    const maxInvNum = payments.reduce((mx, p) => {
      const n = parseInt(String(p.id).replace(/\D+/g, ''), 10);
      return Number.isFinite(n) && n > mx ? n : mx;
    }, 1000);

    return {
      settings,
      plans: plans.length ? plans : fallback.plans,
      members,
      payments,
      checkins,
      nextMemberSeq: Math.max(Number(settingsRow?.next_member_seq || 1), maxMemberNum + 1),
      nextInvoiceSeq: Math.max(Number(settingsRow?.next_invoice_seq || 1001), maxInvNum + 1)
    };
  }

  // ===== Pull & Push =====
  async function pullFromCloud(silent = false) {
    if (!isOnlineActive()) return false;
    updateSidebarBadge('syncing');
    try {
      const [sRes, plRes, mRes, payRes, ciRes] = await Promise.all([
        client.from('gym_settings').select('*').eq('id', 1).maybeSingle(),
        client.from('plans').select('*').order('price', { ascending: true }),
        client.from('members').select('*').order('created_at', { ascending: false }),
        client.from('payments').select('*').order('date', { ascending: false }),
        client.from('checkins').select('*').order('timestamp', { ascending: true })
      ]);

      const err = sRes.error || plRes.error || mRes.error || payRes.error || ciRes.error;
      if (err) throw err;

      const remoteState = mapDbToState(sRes.data, plRes.data, mRes.data, payRes.data, ciRes.data);
      state = remoteState;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      lastSyncedAt = new Date();
      updateSidebarBadge('online');
      if (typeof render === 'function') render();
      if (!silent && typeof showToast === 'function') showToast('Data tersinkron dari database online');
      return true;
    } catch (e) {
      console.error('Pull Supabase gagal:', e);
      updateSidebarBadge('online', 'Gagal memuat data cloud');
      if (!silent && typeof showToast === 'function') showToast(`Gagal sinkronisasi: ${e.message}`, 'error');
      return false;
    }
  }

  async function pushStateNow(snapshot) {
    if (!isOnlineActive() || isSyncing) return;
    isSyncing = true;
    updateSidebarBadge('syncing', 'Menyimpan ke cloud...');
    try {
      // 1. Settings
      const sRow = {
        id: 1,
        gym_name: snapshot.settings.gymName,
        address: snapshot.settings.address || '',
        phone: snapshot.settings.phone || '',
        id_prefix: snapshot.settings.idPrefix || 'LS',
        expiring_warning_days: Number(snapshot.settings.expiringWarningDays || 7),
        next_member_seq: Number(snapshot.nextMemberSeq || 1),
        next_invoice_seq: Number(snapshot.nextInvoiceSeq || 1001),
        updated_at: new Date().toISOString()
      };
      const r1 = await client.from('gym_settings').upsert(sRow);
      if (r1.error) throw r1.error;

      // 2. Plans (must precede members due to FK)
      if (snapshot.plans.length) {
        const planRows = snapshot.plans.map((p) => ({
          id: p.id,
          name: p.name,
          price: Number(p.price || 0),
          duration_days: Number(p.durationDays || 30),
          active: Boolean(p.active),
          benefits: p.benefits || []
        }));
        const r2 = await client.from('plans').upsert(planRows);
        if (r2.error) throw r2.error;
      }

      // 3. Members
      if (snapshot.members.length) {
        const memberRows = snapshot.members.map((m) => ({
          id: m.id,
          name: m.name,
          phone: m.phone,
          email: m.email || '',
          gender: m.gender || 'L',
          birth_date: m.birthDate || '',
          plan_id: m.planId || null,
          start_date: m.startDate,
          end_date: m.endDate,
          frozen: Boolean(m.frozen),
          notes: m.notes || '',
          photo: m.photo || '',
          created_at: m.createdAt || m.startDate
        }));
        const r3 = await client.from('members').upsert(memberRows);
        if (r3.error) throw r3.error;
      }

      // 4. Pending deletes
      if (pendingDeletes.members.size) {
        const ids = Array.from(pendingDeletes.members);
        const del = await client.from('members').delete().in('id', ids);
        if (del.error) throw del.error;
        pendingDeletes.members.clear();
      }

      // 5. Payments
      if (snapshot.payments.length) {
        const payRows = snapshot.payments.map((p) => ({
          id: p.id,
          member_id: p.memberId,
          member_name: p.memberName,
          plan_id: p.planId || null,
          plan_name: p.planName,
          amount: Number(p.amount || 0),
          method: p.method,
          date: p.date,
          type: p.type
        }));
        const r4 = await client.from('payments').upsert(payRows);
        if (r4.error) throw r4.error;
      }

      // 6. Check-ins
      if (snapshot.checkins.length) {
        const ciRows = snapshot.checkins.map((c) => ({
          id: c.id,
          member_id: c.memberId,
          member_name: c.memberName,
          plan_name: c.planName,
          date: c.date,
          timestamp: c.timestamp,
          status: c.status
        }));
        const r5 = await client.from('checkins').upsert(ciRows);
        if (r5.error) throw r5.error;
      }

      lastSyncedAt = new Date();
      updateSidebarBadge('online');
    } catch (e) {
      console.error('Push Supabase gagal:', e);
      updateSidebarBadge('online', 'Sinkron tertunda (cek koneksi)');
      if (typeof showToast === 'function') showToast(`Gagal simpan ke cloud: ${e.message}`, 'error');
    } finally {
      isSyncing = false;
    }
  }

  function schedulePush(snapshot) {
    if (!isOnlineActive()) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      pushStateNow(JSON.parse(JSON.stringify(snapshot)));
    }, 250);
  }

  function markMemberDeleted(memberId) {
    if (!memberId) return;
    pendingDeletes.members.add(memberId);
  }

  function setupRealtime() {
    if (!isOnlineActive() || realtimeChannel) return;
    realtimeChannel = client
      .channel('ls-gym-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'members' }, () => pullFromCloud(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payments' }, () => pullFromCloud(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'checkins' }, () => pullFromCloud(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'plans' }, () => pullFromCloud(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gym_settings' }, () => pullFromCloud(true))
      .subscribe();
  }

  function teardownRealtime() {
    if (realtimeChannel && client) {
      client.removeChannel(realtimeChannel);
      realtimeChannel = null;
    }
  }

  // ===== Settings Panel UI =====
  function renderCloudSettingsPanel() {
    const cfg = getSavedConfig();
    const online = isOnlineActive();
    return `
      <div class="panel" style="margin-top:18px;">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Database Online (Supabase)</h2>
            <p class="panel-subtitle">Hubungkan ke PostgreSQL cloud agar data sinkron real-time di semua HP & laptop kasir.</p>
          </div>
          <span class="cloud-status-pill ${online ? 'on' : 'off'}">
            ${online ? 'Online · Terhubung' : hasConfig() ? 'Terkonfigurasi (Belum Login)' : 'Mode Lokal'}
          </span>
        </div>
        <div class="panel-body">
          <form id="cloudConfigForm" class="form-grid">
            <div class="form-group full">
              <label class="form-label" for="cfgSupaUrl">Supabase Project URL</label>
              <input class="input mono" id="cfgSupaUrl" placeholder="https://xxxxxxxxxxxx.supabase.co" value="${escapeHTML(cfg.supabaseUrl)}" />
            </div>
            <div class="form-group full">
              <label class="form-label" for="cfgSupaKey">Supabase Anon Public Key</label>
              <input class="input mono" id="cfgSupaKey" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..." value="${escapeHTML(cfg.supabaseAnonKey)}" />
            </div>
            <div class="form-group full" style="display:flex;flex-direction:row;flex-wrap:wrap;gap:8px;margin-top:4px;">
              <button type="submit" class="btn btn-primary btn-sm">Simpan & Hubungkan</button>
              ${online ? `
                <button type="button" class="btn btn-secondary btn-sm" id="btnMigrateLocal">Upload Data Saat Ini ke Cloud</button>
                <button type="button" class="btn btn-secondary btn-sm" id="btnPullCloud">Tarik Data Terbaru</button>
                <button type="button" class="btn btn-danger-ghost btn-sm" id="btnLogoutCloud">Logout Admin</button>
              ` : hasConfig() ? `
                <button type="button" class="btn btn-dark btn-sm" id="btnOpenLogin">Login Admin</button>
                <button type="button" class="btn btn-danger-ghost btn-sm" id="btnDisconnectCloud">Putuskan</button>
              ` : ''}
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function bindCloudSettingsEvents() {
    const form = document.getElementById('cloudConfigForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const supabaseUrl = document.getElementById('cfgSupaUrl').value.trim().replace(/\/+$/, '');
        const supabaseAnonKey = document.getElementById('cfgSupaKey').value.trim();
        localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify({ supabaseUrl, supabaseAnonKey }));
        forceLocalMode = false;
        if (!supabaseUrl || !supabaseAnonKey) {
          teardownRealtime();
          client = null;
          session = null;
          updateSidebarBadge('local');
          showToast('Beralih ke Mode Lokal (localStorage)');
          render();
          return;
        }
        showToast('Menghubungkan ke Supabase...');
        await init();
      });
    }

    document.getElementById('btnMigrateLocal')?.addEventListener('click', async () => {
      if (!confirm('Upload seluruh data yang sedang tampil ke database Supabase?')) return;
      await pushStateNow(JSON.parse(JSON.stringify(state)));
      showToast('Data berhasil di-upload ke Supabase!');
    });

    document.getElementById('btnPullCloud')?.addEventListener('click', () => pullFromCloud(false));

    document.getElementById('btnLogoutCloud')?.addEventListener('click', async () => {
      if (client) await client.auth.signOut();
      session = null;
      teardownRealtime();
      updateSidebarBadge('local', 'Sesi berakhir');
      showAuthOverlay(true);
    });

    document.getElementById('btnOpenLogin')?.addEventListener('click', () => {
      forceLocalMode = false;
      showAuthOverlay(true);
    });

    document.getElementById('btnDisconnectCloud')?.addEventListener('click', () => {
      if (!confirm('Hapus konfigurasi Supabase dari browser ini dan kembali ke Mode Lokal?')) return;
      localStorage.removeItem(CLOUD_CFG_KEY);
      teardownRealtime();
      client = null;
      session = null;
      forceLocalMode = false;
      updateSidebarBadge('local');
      render();
    });
  }

  // ===== Bootstrap Auth Listeners =====
  function bindGlobalAuthListeners() {
    document.getElementById('authLoginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!client) return;
      const email = document.getElementById('authEmail').value.trim();
      const password = document.getElementById('authPassword').value;
      const btn = e.target.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Memverifikasi...'; }

      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (btn) { btn.disabled = false; btn.textContent = 'Masuk ke Dashboard'; }

      if (error) {
        showAuthOverlay(true, 'Email atau password salah: ' + error.message);
        return;
      }

      session = data.session;
      forceLocalMode = false;
      showAuthOverlay(false);
      await pullFromCloud(false);
      setupRealtime();
    });

    document.getElementById('authUseLocalBtn')?.addEventListener('click', () => {
      forceLocalMode = true;
      showAuthOverlay(false);
      updateSidebarBadge('local', 'Mode lokal sementara');
      showToast('Menggunakan Mode Lokal sementara', 'warning');
    });

    document.getElementById('cloudSyncBtn')?.addEventListener('click', () => pullFromCloud(false));
    document.getElementById('cloudLogoutBtn')?.addEventListener('click', async () => {
      if (client) await client.auth.signOut();
      session = null;
      teardownRealtime();
      showAuthOverlay(true);
    });
  }

  async function init() {
    if (!hasConfig()) {
      updateSidebarBadge('local');
      return;
    }
    const cfg = getSavedConfig();
    try {
      client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
      const { data } = await client.auth.getSession();
      session = data?.session || null;

      if (session) {
        showAuthOverlay(false);
        await pullFromCloud(true);
        setupRealtime();
      } else if (!forceLocalMode) {
        updateSidebarBadge('local', 'Menunggu login admin');
        showAuthOverlay(true);
      }
    } catch (e) {
      console.error('Init Supabase gagal:', e);
      updateSidebarBadge('local', 'Gagal konek Supabase');
      if (typeof showToast === 'function') showToast('Konfigurasi Supabase gagal dimuat', 'error');
    }
  }

  bindGlobalAuthListeners();

  window.LSGymCloud = {
    init,
    isOnlineActive,
    hasConfig,
    schedulePush,
    pushStateNow,
    pullFromCloud,
    markMemberDeleted,
    renderCloudSettingsPanel,
    bindCloudSettingsEvents
  };

  init();
})();
