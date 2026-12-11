(() => {
  if (document.getElementById('cbd-fab')) return;
  const fab = document.createElement('button');
  fab.id = 'cbd-fab';
  fab.textContent = '🗑 Xóa nhiều chat';
  fab.onclick = openPanel;
  document.body.appendChild(fab);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const host = location.hostname;
  const waitFor = async (fn, ms = 4000) => {
    for (let t = 0; t < ms; t += 100) { const v = fn(); if (v) return v; await sleep(100); }
    return null;
  };

  // ---------- Adapter ChatGPT ----------
  const chatgpt = {
    prefix: '/c/',
    token: null,
    async api(path, opts = {}) {
      if (!this.token) {
        const j = await (await fetch('/api/auth/session', { credentials: 'include' })).json();
        if (!j.accessToken) throw new Error('Chưa đăng nhập ChatGPT');
        this.token = j.accessToken;
      }
      const r = await fetch('/backend-api' + path, {
        credentials: 'include', ...opts,
        headers: { Authorization: 'Bearer ' + this.token, 'Content-Type': 'application/json' },
      });
      if (!r.ok) throw new Error(r.status + ' ' + r.statusText);
      return r.json();
    },
    async list(setStatus) {
      const items = [];
      for (let o = 0; ; o += 100) {
        const j = await this.api(`/conversations?offset=${o}&limit=100&order=updated`);
        items.push(...j.items.map((c) => ({ id: c.id, title: c.title, time: c.update_time })));
        setStatus(`Đang tải danh sách… ${items.length}`);
        if (!j.items.length || items.length >= j.total) break;
        await sleep(300);
      }
      return items;
    },
    del(c) { return this.api('/conversation/' + c.id, { method: 'PATCH', body: JSON.stringify({ is_visible: false }) }); },
  };

  // ---------- Adapter Claude ----------
  const claude = {
    prefix: '/chat/',
    async list(setStatus) {
      const orgs = await (await fetch('/api/organizations', { credentials: 'include' })).json();
      const items = [], seen = new Set();
      for (const org of orgs) {
        if (org.capabilities && !org.capabilities.includes('chat')) continue;
        for (let o = 0; ; o += 200) {
          const r = await fetch(`/api/organizations/${org.uuid}/chat_conversations?limit=200&offset=${o}`, { credentials: 'include' });
          if (!r.ok) break;
          const page = await r.json();
          const fresh = page.filter((c) => !seen.has(c.uuid));
          fresh.forEach((c) => seen.add(c.uuid));
          items.push(...fresh.map((c) => ({ id: c.uuid, org: org.uuid, title: c.name, time: c.updated_at })));
          setStatus(`Đang tải danh sách… ${items.length}`);
          if (page.length < 200 || !fresh.length) break;
          await sleep(300);
        }
      }
      return items;
    },
    async del(c) {
      const r = await fetch(`/api/organizations/${c.org}/chat_conversations/${c.id}`, { method: 'DELETE', credentials: 'include' });
      if (!r.ok) throw new Error(r.status + ' ' + r.statusText);
    },
  };

  // ---------- Adapter Gemini (điều khiển giao diện) ----------
  const gemini = {
    prefix: '/app/',
    links: () => [...document.querySelectorAll('a[href*="/app/"]')].filter((a) => /\/app\/[0-9a-f]{8,}/.test(a.getAttribute('href'))),
    async list(setStatus) {
      // cuộn sidebar để tải thêm các chat
      let last = -1;
      for (let i = 0; i < 40; i++) {
        const ls = this.links();
        setStatus(`Đang tải danh sách… ${ls.length}`);
        if (ls.length === last) break;
        last = ls.length;
        ls[ls.length - 1]?.scrollIntoView({ block: 'end' });
        await sleep(700);
      }
      const seen = new Set();
      return this.links().map((a) => {
        const id = a.getAttribute('href').split('/app/')[1].split(/[?#]/)[0];
        return { id, title: (a.innerText || '').trim() };
      }).filter((c) => !seen.has(c.id) && seen.add(c.id));
    },
    async del(c) {
      const a = this.links().find((x) => x.getAttribute('href').includes('/app/' + c.id));
      if (!a) throw new Error('Không thấy chat trong sidebar');
      const row = a.closest('gem-nav-list-item') || a.parentElement;
      a.scrollIntoView({ block: 'center' });
      const more = row.querySelector('button[aria-label*="ore options"], button');
      if (!more) throw new Error('Không thấy nút menu');
      more.click();
      const del = await waitFor(() => document.querySelector('.cdk-overlay-container [data-test-id="delete-button"]'));
      if (!del) throw new Error('Không thấy mục Delete');
      del.click();
      const ok = await waitFor(() => document.querySelector('[data-test-id="confirm-button"]') ||
        [...document.querySelectorAll('mat-dialog-container button')].filter((b) => /delete|xóa/i.test(b.innerText)).pop());
      if (!ok) throw new Error('Không thấy nút xác nhận');
      ok.click();
      await waitFor(() => !this.links().some((x) => x.getAttribute('href').includes('/app/' + c.id)), 5000);
    },
  };

  const site = host.includes('claude.ai') ? claude : host.includes('gemini.google') ? gemini : chatgpt;
  const siteName = site === claude ? 'Claude' : site === gemini ? 'Gemini' : 'ChatGPT';

  // Ẩn (không xóa node, để React không lỗi) hàng chat trong sidebar
  function hideInSidebar(id) {
    if (site === gemini) return; // Gemini tự cập nhật sidebar
    const a = document.querySelector(`a[href="${site.prefix}${id}"]`);
    if (!a) return;
    let el = a;
    while (el.parentElement && el.parentElement.querySelectorAll(`a[href^="${site.prefix}"]`).length === 1 &&
           !el.parentElement.matches('nav,aside,body')) el = el.parentElement;
    el.style.display = 'none';
  }

  function openPanel() {
    const ov = document.createElement('div');
    ov.id = 'cbd-overlay';
    const h = (tag, props = {}, ...kids) => {
      const e = Object.assign(document.createElement(tag), props);
      kids.forEach((k) => e.append(k));
      return e;
    };
    ov.append(h('div', { id: 'cbd-box' },
      h('header', {}, h('h3', { textContent: `Xóa nhiều chat – ${siteName}` }),
        h('input', { type: 'search', placeholder: 'Lọc theo tiêu đề…' }),
        h('button', { id: 'cbd-close', textContent: 'Đóng' })),
      h('div', { id: 'cbd-bar' },
        h('label', {}, h('input', { type: 'checkbox', id: 'cbd-all' }), ' Chọn tất cả'),
        h('span', { id: 'cbd-count', style: 'flex:1;text-align:right' }),
        h('button', { id: 'cbd-del', className: 'danger', disabled: true, textContent: 'Xóa đã chọn' })),
      h('div', { id: 'cbd-list' }), h('div', { id: 'cbd-status' })));
    document.body.appendChild(ov);
    const $ = (s) => ov.querySelector(s);
    const setStatus = (t) => ($('#cbd-status').textContent = t);
    let items = [], selected = new Set(), busy = false;

    const visible = () => {
      const q = $('input[type=search]').value.toLowerCase();
      return items.filter((c) => (c.title || '').toLowerCase().includes(q));
    };
    const rowEls = new Map();
    function render() {
      rowEls.clear();
      const list = $('#cbd-list');
      list.textContent = '';
      for (const c of visible()) {
        const row = document.createElement('label');
        row.className = 'cbd-row';
        const cb = document.createElement('input');
        cb.type = 'checkbox'; cb.checked = selected.has(c.id);
        cb.onchange = () => { cb.checked ? selected.add(c.id) : selected.delete(c.id); update(); };
        const t = document.createElement('span'); t.textContent = c.title || '(Không tiêu đề)';
        const d = document.createElement('small'); d.textContent = (c.time || '').slice(0, 10);
        row.append(cb, t, d);
        rowEls.set(c.id, row);
        list.appendChild(row);
      }
      update();
    }
    function update() {
      $('#cbd-count').textContent = `Đã chọn ${selected.size} / ${items.length}`;
      $('#cbd-del').disabled = busy || !selected.size;
      const v = visible();
      $('#cbd-all').checked = v.length > 0 && v.every((c) => selected.has(c.id));
    }
    $('#cbd-close').onclick = () => !busy && ov.remove();
    $('input[type=search]').oninput = render;
    $('#cbd-all').onchange = (e) => {
      for (const c of visible()) e.target.checked ? selected.add(c.id) : selected.delete(c.id);
      render();
    };
    $('#cbd-del').onclick = async () => {
      const ids = [...selected];
      const byId = new Map(items.map((c) => [c.id, c]));
      if (!confirm(`Xóa ${ids.length} cuộc trò chuyện trên ${siteName}? Không thể hoàn tác.`)) return;
      busy = true; update();
      let ok = 0, fail = 0, goHome = false;
      for (const id of ids) {
        try {
          await site.del(byId.get(id));
          ok++; selected.delete(id); items = items.filter((c) => c.id !== id);
          hideInSidebar(id);
          rowEls.get(id)?.remove(); rowEls.delete(id); update();
          if (location.pathname.endsWith(id)) goHome = true;
        } catch (e) { fail++; if (/429/.test(e.message)) await sleep(5000); }
        setStatus(`Đang xóa… ${ok + fail}/${ids.length} (lỗi: ${fail})`);
        await sleep(site === gemini ? 800 : 400);
      }
      busy = false; render();
      setStatus(`Xong: đã xóa ${ok}, lỗi ${fail}.`);
      if (goHome) location.href = site === claude ? '/new' : site === gemini ? '/app' : '/';
    };
    site.list(setStatus).then((r) => { items = r; setStatus(`Đã tải ${r.length} cuộc trò chuyện.`); render(); })
      .catch((e) => setStatus('Lỗi: ' + e.message));
  }
})();
