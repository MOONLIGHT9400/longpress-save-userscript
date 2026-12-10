// ==UserScript==
// @name         Long-Press Save & Copy · กดค้างเพื่อบันทึกรูป/คัดลอก
// @name:th      กดค้างเพื่อบันทึกรูป / คัดลอกข้อความ
// @namespace    longpress-save-copy
// @version      1.4.4
// @description  Press and hold on an image, canvas, CSS background or text to save or copy it. Works on pages that block right-click, selection and copying.
// @description:th กดค้างที่รูปหรือข้อความเพื่อบันทึกรูป คัดลอกรูป คัดลอกลิงก์ หรือคัดลอกข้อความ ใช้ได้แม้เว็บปิดคลิกขวา ปิดการเลือกข้อความ หรือบล็อกการคัดลอก + เพิ่มแผงดาวน์โหลดวิดีโอ Douyin ทีละหลายคลิป (ทำงานเฉพาะบน douyin.com / iesdouyin.com)
// @homepageURL  https://github.com/MOONLIGHT9400/longpress-save-userscript
// @supportURL   https://github.com/MOONLIGHT9400/longpress-save-userscript/issues
// @updateURL    https://raw.githubusercontent.com/MOONLIGHT9400/longpress-save-userscript/main/longpress-save.user.js
// @downloadURL  https://raw.githubusercontent.com/MOONLIGHT9400/longpress-save-userscript/main/longpress-save.user.js
// @match        *://*/*
// @match        file:///*
// @run-at       document-start
// @grant        GM_xmlhttpRequest
// @grant        GM_setClipboard
// @grant        GM_openInTab
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        unsafeWindow
// @connect      *
// ==/UserScript==

/*
 * วิธีใช้
 *  - มือถือ: แตะค้างที่รูป / พื้นหลังรูป / แคนวาส / ข้อความ แล้วเลือกคำสั่งจากแผงที่เด้งขึ้นมา
 *  - คอมพิวเตอร์: กดเมาส์ซ้ายค้างโดยไม่ขยับเมาส์ (ปิดได้ในเมนู Violentmonkey)
 *  - เมนูตั้งค่า: คลิกไอคอน Violentmonkey แล้วเลือกรายการของสคริปต์นี้
 *  - ดูรูปเต็มจอ: ในแผงที่เด้งขึ้นมา กด "ดูเต็มจอ" เพื่อดูรูปและขนาดไฟล์ก่อนบันทึก
 *    ซูม: ถ่างสองนิ้ว / ล้อเมาส์ / ดับเบิลแตะ / ปุ่ม − + / คีย์ + − 0   เลื่อน: ลากรูป
 *    ปิด: แตะพื้นที่ว่าง / ปุ่มปิด / Esc
 *  - ปุ่ม "ตั้งค่าเวลากดค้าง" อยู่ท้ายแผงที่เด้งหลังกดค้างด้วย ไม่ต้องกลับไปเมนู Violentmonkey
 *  - ปรับเวลากดค้าง: เมนู Violentmonkey > "เวลากดค้าง" จะเปิดแผงที่มีแถบเลื่อน (50 มิลลิวินาทีต่อขั้น)
 *    และพื้นที่ทดสอบให้ลองกดค้างดูได้เลย
 *
 * ฟังก์ชันที่ 2 (v1.3.0): ดาวน์โหลดวิดีโอ Douyin ทีละหลายคลิป
 *  - ทำงานเฉพาะบน douyin.com / iesdouyin.com (เว็บอื่นไม่โหลดส่วนนี้เลย)
 *  - เปิดหน้าคอลเลกชัน (合集) แล้วแตะปุ่ม ⬇ มุมขวาล่าง หรือเมนู Violentmonkey > "แผงดาวน์โหลด Douyin"
 *  - กด "ดึงรายการทั้งหมด" ติ๊กเลือกตอน แล้วกด "ดาวน์โหลดที่เลือก"
 *  - ดึงรายการครบอัตโนมัติ (v1.4.3): ถ้าเปิดแผงแล้วพบคลิปน้อยกว่าจำนวนตอนที่หน้าเว็บบอก (เช่น 10 / 18)
 *    สคริปต์จะดึงรายการที่เหลือให้เองหนึ่งครั้งต่อคอลเลกชัน ถ้ายังไม่ครบกด "ดึงรายการทั้งหมด" ซ้ำได้
 *  - ล้างรายการเมื่อสลับคอลเลกชัน (v1.4.4): ถ้าเปลี่ยนไปเปิดคอลเลกชันอื่นโดยไม่รีเฟรชหน้า
 *    รายการของคอลเลกชันเก่าจะถูกล้างให้เอง (ไม่ล้างระหว่างกำลังดาวน์โหลด)
 *  - ตั้งรูปแบบชื่อไฟล์เอง (v1.4.0): กดปุ่ม "ตั้งชื่อไฟล์" ในแผง เลือกแบบสำเร็จรูปหรือพิมพ์เอง
 *    ตัวแปร: {mix} ชื่อคอลเลกชัน, {ep} {ep2} {ep3} เลขตอน, {title} ชื่อตอน, {name} ชื่อตอนไม่รวม 第X集, {desc} คำบรรยายเต็ม (ตัดแฮชแท็กออก), {id} รหัสคลิป, {n} ลำดับในรายการ
 *  - ถ้ามีปัญหา กด "คัดลอก log" ในแผง แล้วส่งให้ผู้พัฒนา
 *  - ใช้เพื่อเก็บไว้ดูส่วนตัวเท่านั้น โปรดเคารพลิขสิทธิ์ของผู้สร้างผลงาน
 *
 * หลักการ: ไม่พึ่ง contextmenu / user-select / copy ของหน้าเว็บเลย
 * สคริปต์จับการกดค้างเอง ค้นหารูปใต้นิ้วด้วยพิกัด (ทะลุ overlay โปร่งใส และ pointer-events:none)
 * ดึงไฟล์จริงผ่าน GM_xmlhttpRequest (ข้าม CORS / hotlink) แล้วบันทึกหรือคัดลอกเอง
 *
 * การอัปเดตอัตโนมัติ (v1.3.1): ชี้ @updateURL / @downloadURL ไปที่ GitHub
 *  - ทุกครั้งที่แก้ไฟล์บน GitHub ต้องเพิ่มเลข @version ด้านบนด้วย Violentmonkey จึงจะอัปเดตให้
 */

(function () {
  'use strict';

  const LOAD_FLAG = '__lpsLoaded_v1';
  try {
    if (window[LOAD_FLAG]) return;
    window[LOAD_FLAG] = true;
  } catch (_) { /* ignore */ }

  const DEBUG = false;
  const log = (...a) => { if (DEBUG) console.log('[LPS]', ...a); };

  /* ====================================================================
   * 1. ค่าคงที่ + การตั้งค่า
   * ==================================================================== */
  const HOST = location.hostname;
  const IS_TOP = (() => { try { return window.top === window; } catch (_) { return false; } })();

  const HOLD_MIN = 200;
  const HOLD_MAX = 3000;
  const HOLD_STEP = 50;
  const HOLD_DEFAULT = 500;
  const MAX_CARDS = 4;

  const FORMAT_ORDER = ['original', 'png', 'jpg'];
  const FORMAT_LABEL = { original: 'ไฟล์ต้นฉบับ', png: 'PNG', jpg: 'JPG' };
  const TEXT_MODE_ORDER = ['blocked', 'always', 'off'];
  const TEXT_MODE_LABEL = { blocked: 'เฉพาะหน้าที่ปิดกั้น', always: 'ทุกหน้า', off: 'ปิด' };

  const KIND_LABEL = {
    img: 'รูปภาพ',
    bg: 'รูปพื้นหลัง',
    canvas: 'แคนวาส',
    svg: 'ภาพ SVG',
    frame: 'เฟรมจากวิดีโอ',
    poster: 'โปสเตอร์วิดีโอ'
  };

  const store = {
    get(key, fallback) {
      try {
        if (typeof GM_getValue === 'function') {
          const v = GM_getValue(key);
          return v === undefined ? fallback : v;
        }
      } catch (_) { /* fall through */ }
      try {
        const raw = localStorage.getItem('lps:' + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (_) { return fallback; }
    },
    set(key, value) {
      try {
        if (typeof GM_setValue === 'function') { GM_setValue(key, value); return; }
      } catch (_) { /* fall through */ }
      try { localStorage.setItem('lps:' + key, JSON.stringify(value)); } catch (_) { /* ignore */ }
    }
  };

  const settings = {
    holdMs: 500,
    mouse: true,
    format: 'original',
    textMode: 'blocked',
    siteOff: [],
    unlockHosts: []
  };

  function loadSettings() {
    const hold = Number(store.get('holdMs', 500));
    settings.holdMs = Number.isFinite(hold)
      ? Math.min(HOLD_MAX, Math.max(HOLD_MIN, Math.round(hold / HOLD_STEP) * HOLD_STEP))
      : HOLD_DEFAULT;
    settings.mouse = store.get('mouse', true) !== false;
    const fmt = store.get('format', 'original');
    settings.format = FORMAT_LABEL[fmt] ? fmt : 'original';
    const tm = store.get('textMode', 'blocked');
    settings.textMode = TEXT_MODE_LABEL[tm] ? tm : 'blocked';
    const off = store.get('siteOff', []);
    settings.siteOff = Array.isArray(off) ? off : [];
    const unlock = store.get('unlockHosts', []);
    settings.unlockHosts = Array.isArray(unlock) ? unlock : [];
  }

  const siteDisabled = () => settings.siteOff.indexOf(HOST) !== -1;
  const unlockOn = () => settings.unlockHosts.indexOf(HOST) !== -1;

  /* ====================================================================
   * 2. สถานะกลาง + ตัวช่วยเล็ก ๆ
   * ==================================================================== */
  const state = {
    press: null,
    lastFireAt: 0,
    suppressClickUntil: 0,
    probing: false,
    uiDownNode: null,
    host: null,
    layer: null,
    current: null,
    preview: null,
    gesture: null,
    zone: null,
    toastEl: null,
    toastTimer: 0
  };

  const ACTIONS = new WeakMap();
  const HOLDZONES = new WeakMap();
  const IDS = new WeakMap();
  let idCounter = 0;
  const idOf = (node) => {
    let id = IDS.get(node);
    if (!id) { id = ++idCounter; IDS.set(node, id); }
    return id;
  };

  function mk(tag, props, ...kids) {
    const n = document.createElement(tag);
    if (props) {
      for (const k of Object.keys(props)) {
        const v = props[k];
        if (v === undefined || v === null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k === 'act') ACTIONS.set(n, v);
        else n.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (const kid of kids.flat()) {
      if (kid === undefined || kid === null || kid === false) continue;
      n.append(kid);
    }
    return n;
  }

  const abs = (u) => {
    try { return new URL(u, document.baseURI).href; } catch (_) { return String(u || ''); }
  };
  const hostOf = (u) => {
    try { return new URL(u, document.baseURI).hostname; } catch (_) { return ''; }
  };
  const isHttp = (u) => /^https?:/i.test(u || '');
  const isTinyFrame = () => !IS_TOP && (innerWidth < 260 || innerHeight < 180);

  function sanitizeName(s) {
    return String(s || '')
      .replace(/[\u0000-\u001f\u007f\\/:*?"<>|]+/g, '_')
      .replace(/\s+/g, ' ')
      .replace(/^[.\s_]+|[.\s_]+$/g, '')
      .slice(0, 80);
  }

  function stamp() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
  }

  function colorAlpha(c) {
    const m = /^rgba?\(([^)]+)\)$/.exec(String(c || '').trim());
    if (!m) return 0;
    const parts = m[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 4) return 1;
    const a = parseFloat(parts[3]);
    if (!Number.isFinite(a)) return 1;
    return /%$/.test(parts[3]) ? a / 100 : a;
  }

  /* ====================================================================
   * 3. ค้นหาสิ่งที่อยู่ใต้นิ้ว (hit testing)
   * ==================================================================== */
  const isOwn = (el) => !!(state.host && (el === state.host || state.host.contains(el)));

  // elementsFromPoint ที่ลงลึกถึง open shadow root (ชั้นบนสุดมาก่อน)
  function deepElementsFromPoint(x, y) {
    const out = [];
    const seen = new Set();
    const walk = (root) => {
      let list = [];
      try { list = root.elementsFromPoint(x, y) || []; } catch (_) { /* ignore */ }
      for (const el of list) {
        if (seen.has(el)) continue;
        seen.add(el);
        if (el.shadowRoot && el !== state.host) walk(el.shadowRoot);
        out.push(el);
      }
    };
    walk(document);
    return out;
  }

  function deepQueryAll(selector) {
    const out = [];
    const visit = (root) => {
      root.querySelectorAll(selector).forEach((n) => out.push(n));
      root.querySelectorAll('*').forEach((n) => {
        if (n.shadowRoot && n !== state.host) visit(n.shadowRoot);
      });
    };
    visit(document);
    return out;
  }

  function paintsOpaque(el) {
    const t = el.localName;
    if (t === 'html' || t === 'body' || t === 'img' || t === 'canvas' || t === 'video' ||
        t === 'svg' || t === 'picture' || t === 'image') return false;
    let cs;
    try { cs = getComputedStyle(el); } catch (_) { return false; }
    if (cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.5) return false;
    return colorAlpha(cs.backgroundColor) >= 0.95;
  }

  // ตัดสิ่งที่ถูกชั้นทึบ (เช่น modal พื้นขาว) บังอยู่ออก แต่เก็บ "บรรพบุรุษ" ของสิ่งที่มองเห็นไว้
  function visibleStack(stack) {
    const out = [];
    let blocked = false;
    for (const el of stack) {
      if (!blocked) {
        out.push(el);
        if (paintsOpaque(el)) blocked = true;
        continue;
      }
      if (out.some((v) => v !== el && el.contains(v))) out.push(el);
    }
    return out;
  }

  /* ---------- รูป ---------- */
  const LAZY_ATTRS = [
    'data-original', 'data-src', 'data-lazy-src', 'data-lazy', 'data-actualsrc',
    'data-hi-res-src', 'data-echo', 'data-original-src', 'data-lazyload'
  ];

  function looksLikeUrl(v) {
    return /^(https?:)?\/\//i.test(v) || /^(data|blob):/i.test(v) || v.charAt(0) === '/' ||
      /\.(jpe?g|png|gif|webp|avif|bmp|svg)(\?|#|$)/i.test(v);
  }

  function parseSrcset(str) {
    const out = [];
    let s = String(str || '').trim();
    while (s) {
      const m = /^\s*(\S+)\s*/.exec(s);
      if (!m) break;
      let url = m[1];
      s = s.slice(m[0].length);
      let desc = '';
      if (/,$/.test(url)) {
        url = url.replace(/,+$/, '');
      } else {
        const d = /^([^,]*)(,|$)/.exec(s);
        desc = d ? d[1].trim() : '';
        s = s.slice(d ? d[0].length : 0);
      }
      if (url) {
        const n = parseFloat(desc);
        let score = 1;
        if (/w$/i.test(desc)) score = n || 0;
        else if (/x$/i.test(desc)) score = (n || 1) * 1000;
        out.push({ url, score });
      }
    }
    return out;
  }

  function bestImageUrl(img) {
    for (const a of LAZY_ATTRS) {
      const v = (img.getAttribute(a) || '').trim();
      if (v && looksLikeUrl(v)) return abs(v);
    }
    const inPicture = img.parentElement && img.parentElement.localName === 'picture';
    if (!inPicture) {
      const set = parseSrcset(img.getAttribute('srcset') || '');
      if (set.length > 1) {
        set.sort((a, b) => b.score - a.score);
        return abs(set[0].url);
      }
    }
    return img.currentSrc || img.src || '';
  }

  function mkItem(o) {
    const rect = o.rect;
    return {
      kind: o.kind,
      el: o.el || null,
      url: o.url || '',
      key: o.key,
      group: o.group,
      label: (o.label || '').trim().slice(0, 60),
      rw: rect ? rect.width : 0,
      rh: rect ? rect.height : 0,
      area: rect ? rect.width * rect.height : 0,
      nw: o.nw || 0,
      nh: o.nh || 0
    };
  }

  function fromImg(img, rect) {
    if (rect.width < 24 || rect.height < 24) return null;
    const url = bestImageUrl(img);
    if (!url) return null;
    const cur = img.currentSrc || img.src || '';
    // รูปล่อหลอก 1x1 ที่เว็บวางทับไว้
    if (img.complete && img.naturalWidth > 0 && img.naturalWidth <= 2 && img.naturalHeight <= 2 && url === cur) return null;
    return mkItem({
      kind: 'img', el: img, url, rect, key: 'u:' + url, group: 0,
      label: img.alt || img.title || '', nw: img.naturalWidth, nh: img.naturalHeight
    });
  }

  function fromCanvas(c, rect) {
    if (rect.width < 48 || rect.height < 48) return null;
    return mkItem({ kind: 'canvas', el: c, rect, key: 'c:' + idOf(c), group: 0, nw: c.width, nh: c.height });
  }

  function fromSvg(svg, rect) {
    if (rect.width < 48 || rect.height < 48) return null;
    if (svg.parentElement && svg.parentElement.closest('svg')) return null;
    return mkItem({ kind: 'svg', el: svg, rect, key: 's:' + idOf(svg), group: 1 });
  }

  function fromSvgImage(node, rect) {
    if (rect.width < 24 || rect.height < 24) return null;
    const href = node.getAttribute('href') || node.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || '';
    if (!href) return null;
    const url = abs(href);
    return mkItem({ kind: 'img', el: null, url, rect, key: 'u:' + url, group: 0 });
  }

  function fromVideo(v, rect) {
    const items = [];
    if (v.poster) {
      const url = abs(v.poster);
      items.push(mkItem({ kind: 'poster', url, rect, key: 'u:' + url, group: 1 }));
    }
    if (v.readyState >= 2 && v.videoWidth > 0 && rect.width >= 96 && rect.height >= 96) {
      items.push(mkItem({
        kind: 'frame', el: v, rect, key: 'f:' + idOf(v), group: 1, nw: v.videoWidth, nh: v.videoHeight
      }));
    }
    return items;
  }

  function bgUrlsOf(el, pseudo) {
    let bg = '';
    try { bg = getComputedStyle(el, pseudo || null).backgroundImage; } catch (_) { return []; }
    if (!bg || bg === 'none') return [];
    const urls = [];
    const re = /url\(\s*(['"]?)(.*?)\1\s*\)/g;
    let m;
    while ((m = re.exec(bg))) { if (m[2]) urls.push(m[2]); }
    return urls;
  }

  function fromBackgrounds(el, rect, vw, vh) {
    const t = el.localName;
    if (t === 'html' || t === 'body') return [];
    if (rect.width < 48 || rect.height < 48) return [];
    if (rect.width * rect.height >= vw * vh * 0.7) return [];
    const out = [];
    const label = el.getAttribute('aria-label') || el.getAttribute('title') || '';
    for (const u of bgUrlsOf(el, null)) {
      const url = abs(u);
      out.push(mkItem({ kind: 'bg', url, rect, key: 'u:' + url, group: 2, label }));
    }
    for (const ps of ['::before', '::after']) {
      for (const u of bgUrlsOf(el, ps)) {
        const url = abs(u);
        out.push(mkItem({ kind: 'bg', url, rect, key: 'u:' + url, group: 3, label }));
      }
    }
    return out;
  }

  // ใช้ตัดสินว่าจะกัน contextmenu ดั้งเดิมของมือถือหรือไม่ (เร็ว ใช้เฉพาะ stack)
  function quickMediaHit(x, y) {
    const stack = deepElementsFromPoint(x, y);
    for (const el of stack) {
      if (isOwn(el)) continue;
      const t = el.localName;
      if (t === 'img' || t === 'canvas' || t === 'video' || t === 'svg' || t === 'image' || t === 'picture') return true;
      if (t === 'html' || t === 'body') continue;
      const bg = safe(() => getComputedStyle(el).backgroundImage, 'none');
      if (bg && bg !== 'none' && bg.indexOf('url(') !== -1) return true;
    }
    return false;
  }

  function safe(fn, fallback) {
    try { return fn(); } catch (_) { return fallback; }
  }

  /* ---------- ข้อความ ---------- */
  const INTERACTIVE = 'button,[role="button"],[role="tab"],[role="menuitem"],[role="switch"],[role="checkbox"],summary,input,select,textarea';
  const SKIP_TEXT_TAGS = new Set(['html', 'body', 'script', 'style', 'noscript', 'template', 'img', 'canvas', 'video', 'svg']);

  function hasOwnText(el) {
    for (const n of el.childNodes) {
      if (n.nodeType === 3 && /\S/.test(n.nodeValue)) return true;
    }
    return false;
  }

  function textOf(node) {
    let t = '';
    try { t = node.innerText; } catch (_) { /* ignore */ }
    if (!t) t = node.textContent || '';
    return t.replace(/\r\n?/g, '\n').replace(/[ \t\u00a0]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function climbToBlock(el) {
    let cur = el;
    while (cur && cur.parentElement && cur !== document.body) {
      const d = safe(() => getComputedStyle(cur).display, 'block');
      const inline = d === 'inline' || d === 'contents' || d.indexOf('ruby') === 0;
      if (!inline) break;
      cur = cur.parentElement;
    }
    return cur === document.body ? el : cur;
  }

  function findTextBlock(stack) {
    for (const el of stack) {
      if (SKIP_TEXT_TAGS.has(el.localName)) continue;
      if (el.closest && el.closest(INTERACTIVE)) continue;
      if (!hasOwnText(el)) continue;
      const block = climbToBlock(el);
      if (block && textOf(block).length >= 2) return block;
    }
    return null;
  }

  function isTextBlocked(el) {
    if (unlockOn()) return false;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      const us = cs.userSelect || cs.webkitUserSelect || 'auto';
      if (us === 'none') return true;
      if (us !== 'auto') break;
    }
    try {
      const b = document.body;
      if (document.oncopy || document.onselectstart || (b && (b.oncopy || b.onselectstart))) return true;
      if (el.closest && el.closest('[oncopy],[oncut],[onselectstart]')) return true;
    } catch (_) { /* ignore */ }
    state.probing = true;
    try {
      const ev = new Event('selectstart', { bubbles: true, cancelable: true, composed: true });
      el.dispatchEvent(ev);
      if (ev.defaultPrevented) return true;
    } catch (_) { /* ignore */ } finally {
      state.probing = false;
    }
    return false;
  }

  function pointInSelection(x, y) {
    const sel = safe(() => getSelection(), null);
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return false;
    for (let i = 0; i < sel.rangeCount; i++) {
      const rects = sel.getRangeAt(i).getClientRects();
      for (const r of rects) {
        if (x >= r.left - 8 && x <= r.right + 8 && y >= r.top - 8 && y <= r.bottom + 8) return true;
      }
    }
    return false;
  }

  function findLink(stack) {
    for (const el of stack) {
      const a = el.closest && el.closest('a[href]');
      if (!a) continue;
      const raw = (a.getAttribute('href') || '').trim();
      if (!raw || raw === '#' || /^javascript:/i.test(raw)) continue;
      const href = abs(raw);
      if (/^(https?:|mailto:|tel:)/i.test(href)) return href;
    }
    return null;
  }

  /* ---------- รวมผลทั้งหมด ---------- */
  function collectTargets(x, y) {
    const stack = visibleStack(deepElementsFromPoint(x, y).filter((el) => !isOwn(el)));
    const vw = innerWidth;
    const vh = innerHeight;
    const found = new Map();
    const considered = new Set();
    const add = (it) => { if (it && !found.has(it.key)) found.set(it.key, it); };

    const consider = (el) => {
      if (considered.has(el) || isOwn(el)) return;
      considered.add(el);
      let cs;
      try { cs = getComputedStyle(el); } catch (_) { return; }
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return;
      const rect = el.getBoundingClientRect();
      switch (el.localName) {
        case 'img': add(fromImg(el, rect)); break;
        case 'canvas': add(fromCanvas(el, rect)); break;
        case 'svg': add(fromSvg(el, rect)); break;
        case 'image': add(fromSvgImage(el, rect)); break;
        case 'video': fromVideo(el, rect).forEach(add); break;
        default: break;
      }
    };

    // (ก) สิ่งที่ hit-test เจอและไม่ถูกบัง
    for (const el of stack) {
      consider(el);
      const rect = el.getBoundingClientRect();
      fromBackgrounds(el, rect, vw, vh).forEach(add);
    }

    // (ข) สแกนตามพิกัด: เก็บรูปที่เป็น pointer-events:none หรืออยู่ใต้ overlay
    for (const el of deepQueryAll('img,canvas,video,svg,image')) {
      if (considered.has(el)) continue;
      const r = el.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      consider(el);
    }

    const images = Array.from(found.values())
      .sort((a, b) => a.group - b.group || b.area - a.area)
      .slice(0, MAX_CARDS);

    // ข้อความ
    let text = null;
    if (settings.textMode !== 'off') {
      const selText = ((safe(() => getSelection().toString(), '')) || '').trim();
      const selOk = !!selText && pointInSelection(x, y);
      const block = findTextBlock(stack);
      if (block || selOk) {
        const wanted = settings.textMode === 'always' || selOk || (block && isTextBlocked(block));
        if (wanted) text = { block: block || null, selection: selOk ? selText : '' };
      }
    }

    if (!images.length && !text) return null;
    return { images, text, link: findLink(stack), x, y };
  }

  /* ====================================================================
   * 4. ดึงไฟล์ / แปลงไฟล์ / บันทึก / คัดลอก
   * ==================================================================== */
  const ascii = (b, s, e) => String.fromCharCode.apply(null, b.subarray(s, Math.min(e, b.length)));

  function sniffType(b) {
    if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
    if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
    if (b.length >= 6 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return 'image/gif';
    if (b.length >= 12 && ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP') return 'image/webp';
    if (b.length >= 12 && ascii(b, 4, 8) === 'ftyp') {
      const brand = ascii(b, 8, 12);
      if (brand === 'avif' || brand === 'avis') return 'image/avif';
      if (/^(heic|heix|hevc|hevx|mif1|msf1)/.test(brand)) return 'image/heic';
    }
    if (b.length >= 2 && b[0] === 0x42 && b[1] === 0x4d) return 'image/bmp';
    if (b.length >= 4 && b[0] === 0x00 && b[1] === 0x00 && b[2] === 0x01 && b[3] === 0x00) return 'image/x-icon';
    const head = ascii(b, 0, 300).replace(/^\s+/, '').toLowerCase();
    if (head.indexOf('<svg') === 0 || (head.indexOf('<?xml') === 0 && head.indexOf('<svg') !== -1)) return 'image/svg+xml';
    return '';
  }

  function isAnimatedWebp(b) {
    return b.length > 21 && ascii(b, 12, 16) === 'VP8X' && (b[20] & 0x02) !== 0;
  }

  // ข้อมูลที่ได้เป็นหน้า HTML / JSON (เช่นหน้า error หรือหน้าแทนที่จากระบบกัน hotlink) ไม่ใช่รูป
  function looksLikeText(b) {
    const head = ascii(b, 0, 1000).replace(/^\s+/, '').toLowerCase();
    if (head.indexOf('<svg') !== -1) return false;
    return /^(<!doctype|<html|<head|<body|\{|\[)/.test(head);
  }

  const EXT_BY_MIME = {
    'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp', 'image/avif': 'avif',
    'image/heic': 'heic', 'image/bmp': 'bmp', 'image/x-icon': 'ico', 'image/svg+xml': 'svg'
  };
  const MIME_BY_EXT = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp',
    avif: 'image/avif', heic: 'image/heic', bmp: 'image/bmp', ico: 'image/x-icon', svg: 'image/svg+xml'
  };

  function mimeFromUrl(url) {
    const m = /^data:(image\/[a-z0-9.+-]+)/i.exec(url || '');
    if (m) return m[1].toLowerCase();
    try {
      const p = new URL(url, location.href).pathname;
      const e = /\.([a-z0-9]{2,5})$/i.exec(p.split('~')[0]);
      return e ? (MIME_BY_EXT[e[1].toLowerCase()] || '') : '';
    } catch (_) { return ''; }
  }

  function guessFormat(url) {
    const mime = mimeFromUrl(url);
    const ext = EXT_BY_MIME[mime];
    return ext ? ext.toUpperCase() : '';
  }

  // นามสกุลไฟล์จาก URL (ใช้เมื่อเดาชนิดไฟล์จากเนื้อไฟล์ไม่ได้ แทนที่จะลงท้าย .bin)
  function extFromUrl(url) {
    if (!url || /^(data|blob):/i.test(url)) return '';
    try {
      const p = new URL(url, location.href).pathname.split('~')[0];
      const e = /\.([a-z0-9]{2,5})$/i.exec(p);
      return e ? e[1].toLowerCase() : '';
    } catch (_) { return ''; }
  }

  function dataUrlToBytes(url) {
    const i = url.indexOf(',');
    const meta = url.slice(5, i);
    const body = url.slice(i + 1);
    if (/;base64/i.test(meta)) {
      const bin = atob(body.replace(/\s+/g, ''));
      const out = new Uint8Array(bin.length);
      for (let k = 0; k < bin.length; k++) out[k] = bin.charCodeAt(k);
      return out;
    }
    return new TextEncoder().encode(decodeURIComponent(body));
  }

  function gmGetBytes(url, headers) {
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: 'GET',
        url,
        headers,
        responseType: 'arraybuffer',
        timeout: 30000,
        onload: (r) => {
          if (r.status >= 200 && r.status < 300 && r.response) resolve(new Uint8Array(r.response));
          else reject(new Error('HTTP ' + r.status));
        },
        onerror: () => reject(new Error('เชื่อมต่อไม่สำเร็จ')),
        ontimeout: () => reject(new Error('timeout')),
        onabort: () => reject(new Error('ยกเลิกการโหลด'))
      });
    });
  }

  function sameOrigin(url) {
    try { return new URL(url, location.href).origin === location.origin; } catch (_) { return false; }
  }

  async function fetchBytes(url) {
    if (/^data:/i.test(url)) return dataUrlToBytes(url);
    if (/^blob:/i.test(url)) {
      const r = await fetch(url);
      return new Uint8Array(await r.arrayBuffer());
    }
    if (sameOrigin(url)) {
      try {
        const r = await fetch(url, { credentials: 'include' });
        if (r.ok) return new Uint8Array(await r.arrayBuffer());
      } catch (_) { /* ลองวิธีถัดไป */ }
    }
    if (typeof GM_xmlhttpRequest === 'function') {
      let origin = '';
      try { origin = new URL(url).origin + '/'; } catch (_) { /* ignore */ }
      const attempts = [{ Referer: location.href }];
      if (origin) attempts.push({ Referer: origin });
      attempts.push({});
      let lastErr = null;
      for (const headers of attempts) {
        try { return await gmGetBytes(url, headers); } catch (e) { lastErr = e; }
      }
      throw lastErr || new Error('โหลดรูปไม่สำเร็จ');
    }
    const r = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return new Uint8Array(await r.arrayBuffer());
  }

  function canvasToBlob(c) {
    return new Promise((resolve, reject) => {
      try {
        c.toBlob((b) => (b ? resolve(b) : reject(new Error('อ่านภาพจากแคนวาสไม่ได้'))), 'image/png');
      } catch (e) { reject(e); }
    });
  }

  function serializeSvg(svg) {
    const clone = svg.cloneNode(true);
    if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    if (!clone.getAttribute('xmlns:xlink') && /xlink:/.test(svg.outerHTML)) {
      clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
    }
    const r = svg.getBoundingClientRect();
    if (!clone.getAttribute('width')) clone.setAttribute('width', String(Math.round(r.width)));
    if (!clone.getAttribute('height')) clone.setAttribute('height', String(Math.round(r.height)));
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(clone);
  }

  async function loadItemBlob(item) {
    switch (item.kind) {
      case 'canvas':
        return { blob: await canvasToBlob(item.el), mime: 'image/png', bytes: null };
      case 'frame': {
        const c = document.createElement('canvas');
        c.width = item.el.videoWidth;
        c.height = item.el.videoHeight;
        c.getContext('2d').drawImage(item.el, 0, 0);
        return { blob: await canvasToBlob(c), mime: 'image/png', bytes: null };
      }
      case 'svg': {
        const blob = new Blob([serializeSvg(item.el)], { type: 'image/svg+xml' });
        return { blob, mime: 'image/svg+xml', bytes: null };
      }
      default: {
        const bytes = await fetchBytes(item.url);
        const sniffed = sniffType(bytes);
        if (!sniffed && looksLikeText(bytes)) throw new Error('เซิร์ฟเวอร์ส่งหน้าเว็บหรือข้อความมาแทนรูป');
        const mime = sniffed || mimeFromUrl(item.url) || 'application/octet-stream';
        return { blob: new Blob([bytes], { type: mime }), mime, bytes };
      }
    }
  }

  async function decodeBlob(blob) {
    if (typeof createImageBitmap === 'function' && blob.type !== 'image/svg+xml') {
      try {
        const bmp = await createImageBitmap(blob);
        return { src: bmp, w: bmp.width, h: bmp.height, done: () => { if (bmp.close) bmp.close(); } };
      } catch (_) { /* ใช้ <img> แทน */ }
    }
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      await img.decode();
      return { src: img, w: img.naturalWidth || 1024, h: img.naturalHeight || 1024, done: () => URL.revokeObjectURL(url) };
    } catch (e) {
      URL.revokeObjectURL(url);
      throw e;
    }
  }

  async function transcode(blob, fmt) {
    const d = await decodeBlob(blob);
    try {
      const c = document.createElement('canvas');
      c.width = d.w;
      c.height = d.h;
      const g = c.getContext('2d');
      if (fmt === 'jpg') { g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); }
      g.drawImage(d.src, 0, 0, d.w, d.h);
      return await new Promise((resolve, reject) => {
        c.toBlob((b) => (b ? resolve(b) : reject(new Error('แปลงไฟล์ไม่สำเร็จ'))),
          fmt === 'jpg' ? 'image/jpeg' : 'image/png', 0.95);
      });
    } finally {
      d.done();
    }
  }

  function needsTranscode(mime, fmt, bytes) {
    if (fmt === 'original') return false;
    const target = fmt === 'jpg' ? 'image/jpeg' : 'image/png';
    if (mime === target) return false;
    if (mime === 'image/gif') return false;
    if (mime === 'image/webp' && bytes && isAnimatedWebp(bytes)) return false;
    return true;
  }

  function buildFilename(item, ext) {
    const title = sanitizeName(document.title).slice(0, 40);
    let base = '';
    if (item.url && !/^(data|blob):/i.test(item.url)) {
      try {
        const u = new URL(item.url, location.href);
        let seg = u.pathname.split('/').filter(Boolean).pop() || '';
        try { seg = decodeURIComponent(seg); } catch (_) { /* ignore */ }
        seg = seg.split('~')[0].replace(/\.[a-z0-9]{2,5}$/i, '');
        base = sanitizeName(seg);
      } catch (_) { /* ignore */ }
    }
    if (base.length < 3) base = (sanitizeName(item.label) || title || item.kind) + '_' + stamp();
    return base + '.' + ext;
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = mk('a', { href: url, download: filename, rel: 'noopener' });
    a.style.display = 'none';
    (state.layer || document.documentElement).append(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 30000);
  }

  async function actSave(item) {
    const loaded = await loadItemBlob(item);
    let out = loaded.blob;
    let type = loaded.mime;
    if (needsTranscode(loaded.mime, settings.format, loaded.bytes)) {
      try {
        out = await transcode(loaded.blob, settings.format);
        type = out.type;
      } catch (e) { log('transcode failed, keeping original', e); }
    }
    const name = buildFilename(item, EXT_BY_MIME[type] || extFromUrl(item.url) || 'bin');
    triggerDownload(out, name);
    return name;
  }

  function actCopyImage(item) {
    const ok = navigator.clipboard && navigator.clipboard.write &&
      typeof ClipboardItem !== 'undefined' && window.isSecureContext;
    if (!ok) return Promise.reject(new Error('หน้านี้ (หรือเบราว์เซอร์) ไม่รองรับการคัดลอกรูป ลองใช้ "บันทึกรูป" แทน'));
    const pngPromise = (async () => {
      const loaded = await loadItemBlob(item);
      return loaded.mime === 'image/png' ? loaded.blob : transcode(loaded.blob, 'png');
    })();
    return navigator.clipboard.write([new ClipboardItem({ 'image/png': pngPromise })]);
  }

  async function writeClipboardText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (_) { /* ลองวิธีถัดไป */ }
    }
    if (typeof GM_setClipboard === 'function') {
      try { GM_setClipboard(text, 'text'); return true; } catch (_) { /* ลองวิธีถัดไป */ }
    }
    try {
      const ta = mk('textarea', { readonly: true });
      ta.value = text;
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
      (state.layer || document.documentElement).append(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (_) { return false; }
  }

  function openUrl(url) {
    try {
      if (typeof GM_openInTab === 'function') { GM_openInTab(url, { active: true, insert: true, setParent: true }); return; }
    } catch (_) { /* fall through */ }
    window.open(url, '_blank', 'noopener');
  }

  function explainError(err) {
    const msg = String((err && err.message) || err || '');
    if (err && err.name === 'SecurityError') return 'เว็บไซต์ล็อกไม่ให้อ่านภาพนี้ (cross-origin)';
    if (/HTTP 40[13]/.test(msg)) return 'เซิร์ฟเวอร์รูปไม่อนุญาตให้ดาวน์โหลด (' + msg.replace('HTTP ', '') + ')';
    if (/HTTP 404/.test(msg)) return 'ไม่พบไฟล์รูป (404)';
    if (/timeout/i.test(msg)) return 'โหลดรูปนานเกินไป ลองใหม่อีกครั้ง';
    return msg || 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ';
  }

  /* ====================================================================
   * 5. UI (Shadow DOM)
   * ==================================================================== */
  const CSS_TEXT = `
:host{all:initial}
*,*::before,*::after{box-sizing:border-box}
.layer{position:fixed;inset:0;pointer-events:none;z-index:2147483647;
  --bg:#1b1d22;--bg2:#272a31;--bg3:#343842;--line:rgba(255,255,255,.1);--fg:#f2f3f5;--muted:#a3a9b4;
  --accent:#5eead4;--accent-fg:#052b26;--hl:rgba(94,234,212,.14);
  font:14px/1.45 "Noto Sans Thai UI","Noto Sans Thai","Sarabun",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  color:var(--fg);-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent}
@media (prefers-color-scheme:light){.layer{--bg:#ffffff;--bg2:#f0f2f5;--bg3:#e2e5ea;--line:rgba(0,0,0,.12);
  --fg:#15181d;--muted:#596170;--accent:#0b7a6d;--accent-fg:#ffffff;--hl:rgba(11,122,109,.12)}}
.scrim{position:absolute;inset:0;pointer-events:auto;background:rgba(0,0,0,.32);touch-action:none}
.scrim.clear{background:transparent}
.sheet{position:absolute;pointer-events:auto;background:var(--bg);border:1px solid var(--line);
  overflow-y:auto;overscroll-behavior:contain;animation:rise .16s ease-out}
.sheet.bottom{left:0;right:0;bottom:0;max-height:80%;border-radius:18px 18px 0 0;
  padding:6px 14px calc(14px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 40px rgba(0,0,0,.4)}
.sheet.pop{width:344px;max-width:calc(100% - 16px);max-height:calc(100% - 16px);border-radius:14px;
  padding:4px 12px 12px;box-shadow:0 12px 40px rgba(0,0,0,.4)}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.sheet,.toast{animation:none}}
.grab{width:38px;height:4px;border-radius:2px;background:var(--bg3);margin:2px auto 8px}
.sec{padding:10px 0}
.sec+.sec{border-top:1px solid var(--line)}
.head{display:flex;gap:12px;align-items:center;margin-bottom:10px}
.thumb{flex:none;width:56px;height:56px;border-radius:10px;overflow:hidden;background:var(--bg2);
  display:flex;align-items:center;justify-content:center}
.thumb img,.thumb canvas{max-width:100%;max-height:100%;display:block;object-fit:contain}
.meta{min-width:0;flex:1}
.title{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{color:var(--muted);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row{display:flex;gap:8px}
.row+.row{margin-top:8px}
.btn{all:unset;box-sizing:border-box;flex:1 1 0;min-width:0;min-height:44px;padding:0 10px;display:flex;
  align-items:center;justify-content:center;text-align:center;border-radius:12px;background:var(--bg2);
  color:var(--fg);font:inherit;font-weight:500;cursor:pointer;user-select:none;-webkit-user-select:none;
  touch-action:manipulation}
.btn:hover{background:var(--bg3)}
.btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.btn.primary{background:var(--accent);color:var(--accent-fg);font-weight:600}
.btn.ghost{min-height:36px;font-size:13px;color:var(--muted);background:transparent;border:1px solid var(--line)}
.btn[aria-disabled="true"]{opacity:.4;pointer-events:none}
.label{display:flex;justify-content:space-between;align-items:baseline;gap:8px;color:var(--muted);font-size:12px;margin:0 0 6px}
.preview{white-space:pre-wrap;word-break:break-word;max-height:4.4em;overflow:hidden;background:var(--bg2);
  border-radius:10px;padding:8px 10px;margin-bottom:8px;line-height:1.45}
.linkline{color:var(--muted);font-size:12px;word-break:break-all;max-height:2.9em;overflow:hidden;margin-bottom:8px}
.toast{position:absolute;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);
  max-width:calc(100% - 32px);padding:10px 16px;border-radius:999px;background:#14161a;color:#f2f3f5;font-size:13px;
  text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.4);pointer-events:none;animation:rise .14s ease-out}
.toast.err{background:#5a1d17;color:#ffe2dc}
.hl{position:absolute;pointer-events:none;border:2px dashed var(--accent);background:var(--hl);border-radius:6px}
.row.wrap{flex-wrap:wrap}
.row.wrap .btn{flex:1 1 auto;padding:0 12px}
@keyframes fade{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.pv{animation:none}}
.sheet.center{left:50%;top:50%;width:344px;max-width:calc(100% - 16px);max-height:calc(100% - 16px);
  border-radius:14px;padding:4px 14px 14px;transform:translate(-50%,-50%);box-shadow:0 12px 40px rgba(0,0,0,.4);
  animation:fade .16s ease-out}
.range{display:block;width:100%;height:30px;margin:4px 0 10px;accent-color:var(--accent)}
.hint{color:var(--muted);font-size:12px;margin-top:8px}
.zone{position:relative;overflow:hidden;min-height:76px;padding:10px;border-radius:12px;background:var(--bg2);
  border:1px dashed var(--line);display:flex;align-items:center;justify-content:center;text-align:center;
  user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;cursor:pointer}
.zone.ok{border:1px solid var(--accent)}
.zone .fill{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--hl);pointer-events:none}
.zone .zt{position:relative;pointer-events:none;font-size:13px}
.pv{position:absolute;inset:0;pointer-events:auto;display:flex;flex-direction:column;background:#0b0c0e;
  touch-action:none;overscroll-behavior:none;
  --bg2:#272a31;--bg3:#343842;--line:rgba(255,255,255,.14);--fg:#f2f3f5;--muted:#a3a9b4;
  --accent:#5eead4;--accent-fg:#052b26;color:#f2f3f5;animation:fade .14s ease-out}
.pvtop{flex:none;display:flex;gap:10px;align-items:center;justify-content:space-between;
  padding:calc(8px + env(safe-area-inset-top,0px)) 14px 6px}
.pvtop .btn{flex:none;padding:0 18px}
.pvinfo{min-width:0;flex:1;font-size:12px;color:#c4c9d2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pvstage{position:relative;overflow:hidden;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;
  padding:6px;touch-action:none}
.pvzoom{flex:none;display:flex;gap:8px;justify-content:center;padding:4px 14px}
.pvzoom .btn{flex:none;min-height:36px;min-width:56px;padding:0 14px;font-size:13px}
.pvzoom .btn.mid{min-width:96px}
.pvstage img{display:block;max-width:100%;max-height:100%;object-fit:contain;pointer-events:none;
  transform-origin:center;will-change:transform;user-select:none;-webkit-user-select:none;-webkit-user-drag:none;
  background:repeating-conic-gradient(#2a2d33 0% 25%,#1b1d22 0% 50%) 50%/16px 16px}
.pvmsg{color:#c4c9d2;font-size:13px;text-align:center;padding:0 20px}
.pvbar{flex:none;display:flex;gap:8px;padding:8px 14px calc(14px + env(safe-area-inset-bottom,0px))}
`;

  function ensureUI() {
    if (state.host && state.host.isConnected) return;
    const host = document.createElement('div');
    host.setAttribute('data-lps-host', '');
    host.style.cssText = [
      'all:initial', 'display:block', 'position:fixed', 'inset:0', 'width:100%', 'height:100%',
      'margin:0', 'padding:0', 'border:0', 'background:none', 'overflow:visible',
      'pointer-events:none', 'z-index:2147483647'
    ].map((d) => d + ' !important').join(';');
    try { host.setAttribute('popover', 'manual'); } catch (_) { /* ignore */ }
    const root = host.attachShadow({ mode: 'open' });
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS_TEXT);
      root.adoptedStyleSheets = [sheet];
    } catch (_) {
      const st = document.createElement('style');
      st.textContent = CSS_TEXT;
      root.append(st);
    }
    const layer = mk('div', { class: 'layer' });
    root.append(layer);
    document.documentElement.append(host);
    state.host = host;
    state.layer = layer;
    state.toastEl = null;
  }

  // ดัน host ขึ้น top layer เพื่อให้อยู่เหนือ <dialog> / fullscreen ของหน้าเว็บ
  function bringToFront() {
    const host = state.host;
    if (!host) return;
    try {
      if (host.hidePopover) { try { host.hidePopover(); } catch (_) { /* not open */ } }
      if (host.showPopover) host.showPopover();
    } catch (_) { /* browser ไม่รองรับ Popover API */ }
  }

  function toast(msg, kind) {
    ensureUI();
    bringToFront();
    if (!state.toastEl) state.toastEl = mk('div', { class: 'toast', role: 'status' });
    const t = state.toastEl;
    t.className = 'toast' + (kind === 'err' ? ' err' : '');
    t.textContent = msg;
    t.remove();
    state.layer.append(t);
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => t.remove(), kind === 'err' ? 4600 : 2200);
  }

  function closePreview() {
    const pv = state.preview;
    if (!pv) return;
    state.preview = null;
    state.gesture = null;
    pv.root.remove();
    if (pv.objUrl) URL.revokeObjectURL(pv.objUrl);
  }

  // ปิดเฉพาะแผงเมนู / แผงตั้งค่า (ไม่แตะหน้าดูรูปเต็มจอ)
  function closeSheet() {
    const cur = state.current;
    if (!cur) return;
    state.current = null;
    endZoneTest(null, true);
    cur.sheet.remove();
    cur.scrim.remove();
    if (cur.hl) cur.hl.remove();
    if (cur.mode === 'center') registerMenus();
  }

  function closeMenu() {
    closePreview();
    closeSheet();
  }

  function showHighlight(el) {
    const cur = state.current;
    if (!cur || !el) return;
    if (!cur.hl) {
      cur.hl = mk('div', { class: 'hl' });
      cur.scrim.after(cur.hl);
    }
    const r = el.getBoundingClientRect();
    const L = Math.max(0, r.left);
    const T = Math.max(0, r.top);
    const R = Math.min(innerWidth, r.right);
    const B = Math.min(innerHeight, r.bottom);
    if (R - L < 2 || B - T < 2) { cur.hl.style.display = 'none'; return; }
    Object.assign(cur.hl.style, {
      display: 'block', left: L + 'px', top: T + 'px', width: (R - L) + 'px', height: (B - T) + 'px'
    });
  }

  function placePopover(sheet, x, y) {
    const r = sheet.getBoundingClientRect();
    const pad = 8;
    let left = x + 14;
    let top = y + 14;
    if (left + r.width + pad > innerWidth) left = Math.max(pad, x - r.width - 14);
    if (top + r.height + pad > innerHeight) top = Math.max(pad, innerHeight - r.height - pad);
    sheet.style.left = left + 'px';
    sheet.style.top = top + 'px';
  }

  function describeItem(item) {
    const dims = item.nw && item.nh
      ? item.nw + '×' + item.nh
      : (item.rw && item.rh ? Math.round(item.rw) + '×' + Math.round(item.rh) : '');
    const parts = [dims ? dims + ' px' : '', guessFormat(item.url), hostOf(item.url)].filter(Boolean);
    return parts.join(', ');
  }

  function probeNaturalSize(item, done) {
    if (item.nw || !item.url || !/^(https?:|data:|blob:)/i.test(item.url)) return;
    const im = new Image();
    im.onload = () => {
      if (im.naturalWidth) { item.nw = im.naturalWidth; item.nh = im.naturalHeight; done(); }
    };
    im.src = item.url;
  }

  function attachThumb(box, item) {
    const src = item.el && (item.kind === 'img' || item.kind === 'canvas' || item.kind === 'frame') ? item.el : null;
    if (src) {
      try {
        const w = src.naturalWidth || src.videoWidth || src.width || 0;
        const hgt = src.naturalHeight || src.videoHeight || src.height || 0;
        const ready = item.kind !== 'img' || (src.complete && item.url === (src.currentSrc || src.src));
        if (w > 2 && hgt > 2 && ready) {
          const k = Math.min(1, 112 / Math.max(w, hgt));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(w * k));
          c.height = Math.max(1, Math.round(hgt * k));
          c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
          box.append(c);
          return;
        }
      } catch (_) { /* ใช้ <img> แทน */ }
    }
    let url = item.url;
    if (item.kind === 'svg') {
      url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(safe(() => serializeSvg(item.el), ''));
    }
    if (url) {
      const im = document.createElement('img');
      im.alt = '';
      im.decoding = 'async';
      im.src = url;
      box.append(im);
    }
  }

  function renderImageCard(item) {
    const thumb = mk('div', { class: 'thumb' });
    attachThumb(thumb, item);
    const sub = mk('div', { class: 'sub' });
    const refreshSub = () => { sub.textContent = describeItem(item); };
    refreshSub();
    probeNaturalSize(item, refreshSub);
    const canLink = isHttp(item.url);
    return mk('div', { class: 'sec' },
      mk('div', { class: 'head' }, thumb,
        mk('div', { class: 'meta' }, mk('div', { class: 'title', text: item.label || KIND_LABEL[item.kind] || 'รูปภาพ' }), sub)),
      mk('div', { class: 'row' },
        mk('button', { class: 'btn primary', type: 'button', text: 'บันทึกรูป', act: () => doSave(item) }),
        mk('button', { class: 'btn', type: 'button', text: 'คัดลอกรูป', act: () => doCopyImage(item) })),
      mk('div', { class: 'row wrap' },
        mk('button', { class: 'btn ghost', type: 'button', text: 'ดูเต็มจอ', act: () => openPreview(item) }),
        canLink ? mk('button', { class: 'btn ghost', type: 'button', text: 'คัดลอกลิงก์รูป', act: () => doCopyText(item.url, 'คัดลอกลิงก์แล้ว') }) : null,
        canLink ? mk('button', { class: 'btn ghost', type: 'button', text: 'เปิดในแท็บใหม่', act: () => { closeMenu(); openUrl(item.url); } }) : null));
  }

  function renderLinkCard(url) {
    return mk('div', { class: 'sec' },
      mk('div', { class: 'label' }, mk('span', { text: 'ลิงก์ของจุดที่กด' })),
      mk('div', { class: 'linkline', text: url }),
      mk('div', { class: 'row' },
        mk('button', { class: 'btn ghost', type: 'button', text: 'คัดลอกลิงก์', act: () => doCopyText(url, 'คัดลอกลิงก์แล้ว') }),
        isHttp(url) ? mk('button', { class: 'btn ghost', type: 'button', text: 'เปิดลิงก์', act: () => { closeMenu(); openUrl(url); } }) : null));
  }

  function renderTextCard(info) {
    let block = info.block;
    const history = [];
    const count = mk('span');
    const preview = mk('div', { class: 'preview' });
    const upBtn = mk('button', { class: 'btn ghost', type: 'button', text: 'ขยายขึ้น', act: () => expand() });
    const downBtn = mk('button', { class: 'btn ghost', type: 'button', text: 'ย่อลง', act: () => shrink() });

    const nextUp = () => {
      if (!block) return null;
      const cur = textOf(block).length;
      let p = block.parentElement;
      while (p && p !== document.body && textOf(p).length <= cur) p = p.parentElement;
      if (!p || p === document.documentElement) return null;
      return textOf(p).length > cur ? p : null;
    };

    const refresh = () => {
      if (!block) return;
      const t = textOf(block);
      preview.textContent = t.length > 600 ? t.slice(0, 600) + '…' : t;
      count.textContent = t.length.toLocaleString('en-US') + ' ตัวอักษร';
      upBtn.setAttribute('aria-disabled', String(!nextUp()));
      downBtn.setAttribute('aria-disabled', String(history.length === 0));
      showHighlight(block);
    };
    function expand() {
      const n = nextUp();
      if (!n) return;
      history.push(block);
      block = n;
      refresh();
    }
    function shrink() {
      if (!history.length) return;
      block = history.pop();
      refresh();
    }

    const sec = mk('div', { class: 'sec' });
    if (info.selection) {
      sec.append(
        mk('div', { class: 'label' }, mk('span', { text: 'ข้อความที่เลือกไว้' }),
          mk('span', { text: info.selection.length.toLocaleString('en-US') + ' ตัวอักษร' })),
        mk('div', { class: 'row' },
          mk('button', {
            class: 'btn primary', type: 'button', text: 'คัดลอกข้อความที่เลือก',
            act: () => doCopyText(info.selection, null)
          })));
    }
    if (block) {
      const wrap = mk('div', { style: info.selection ? 'margin-top:12px' : null },
        mk('div', { class: 'label' }, mk('span', { text: 'ข้อความตรงจุดที่กด' }), count),
        preview,
        mk('div', { class: 'row' },
          mk('button', {
            class: info.selection ? 'btn' : 'btn primary', type: 'button', text: 'คัดลอกข้อความนี้',
            act: () => doCopyText(textOf(block), null)
          })),
        mk('div', { class: 'row' }, upBtn, downBtn));
      sec.append(wrap);
      sec.__init = refresh;
    }
    return sec;
  }

  function openMenu(model, press) {
    closeMenu();
    ensureUI();
    bringToFront();
    const mode = press.type === 'mouse' ? 'pop' : 'bottom';
    const scrim = mk('div', { class: 'scrim' + (mode === 'pop' ? ' clear' : ''), act: closeMenu });
    const sheet = mk('div', { class: 'sheet ' + mode, role: 'dialog', 'aria-label': 'บันทึกหรือคัดลอก' });
    state.current = { sheet, scrim, hl: null, mode };
    state.layer.append(scrim, sheet);
    if (mode === 'bottom') sheet.append(mk('div', { class: 'grab' }));
    for (const item of model.images) sheet.append(renderImageCard(item));
    if (model.link) sheet.append(renderLinkCard(model.link));
    if (model.text) {
      const card = renderTextCard(model.text);
      sheet.append(card);
      if (card.__init) card.__init();
    }
    sheet.append(mk('div', { class: 'sec' },
      mk('div', { class: 'row' },
        mk('button', {
          class: 'btn ghost', type: 'button',
          text: '⚙ ตั้งค่าเวลากดค้าง · ' + settings.holdMs + ' มิลลิวินาที',
          act: () => openSettings()
        }))));
    if (mode === 'pop') placePopover(sheet, press.x, press.y);
  }

  /* ---------- ดูรูปเต็มจอ ---------- */
  function fmtBytes(n) {
    if (!n) return '';
    if (n < 1024) return n + ' B';
    if (n < 1048576) return Math.round(n / 1024) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result));
      fr.onerror = () => reject(new Error('แสดงภาพไม่ได้'));
      fr.readAsDataURL(blob);
    });
  }

  // ลองแสดงรูปจากแหล่งที่ให้มาตามลำดับ (บางเว็บมี CSP ที่บล็อก blob: หรือ data:)
  function tryImageSources(sources) {
    return new Promise((resolve, reject) => {
      let i = 0;
      const next = () => {
        if (i >= sources.length) { reject(new Error('แสดงภาพไม่ได้')); return; }
        const src = sources[i++];
        if (typeof src === 'function') {
          Promise.resolve().then(src).then((u) => { if (u) attempt(u); else next(); }, next);
        } else {
          attempt(src);
        }
      };
      const attempt = (url) => {
        const img = document.createElement('img');
        img.alt = '';
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = next;
        img.src = url;
      };
      next();
    });
  }

  function openPreview(item) {
    closeMenu();
    ensureUI();
    bringToFront();
    const token = {};
    const info = mk('span', { class: 'pvinfo', text: describeItem(item) });
    const stage = mk('div', { class: 'pvstage' },
      mk('div', { class: 'pvmsg', text: 'กำลังโหลดภาพ…' }));
    const g = { stage, img: null, label: null, pts: new Map(), s: 1, tx: 0, ty: 0, moved: false, pan: null, pinch: null, lastTap: null };
    const labelBtn = mk('button', {
      class: 'btn ghost mid', type: 'button', text: 'พอดีจอ',
      act: () => { if (g.img) { const m = gMetrics(g); gToggle(g, m.cx, m.cy); } }
    });
    g.label = labelBtn;
    const root = mk('div', { class: 'pv', role: 'dialog', 'aria-label': 'ดูรูปเต็มจอ' },
      mk('div', { class: 'pvtop' }, info,
        mk('button', { class: 'btn ghost', type: 'button', text: 'ปิด', act: closeMenu })),
      stage,
      mk('div', { class: 'pvzoom' },
        mk('button', { class: 'btn ghost', type: 'button', text: '−', 'aria-label': 'ย่อ', act: () => gZoomStep(g, 1 / 1.5) }),
        labelBtn,
        mk('button', { class: 'btn ghost', type: 'button', text: '+', 'aria-label': 'ขยาย', act: () => gZoomStep(g, 1.5) })),
      mk('div', { class: 'pvbar' },
        mk('button', { class: 'btn primary', type: 'button', text: 'บันทึกรูป', act: () => doSave(item) }),
        mk('button', { class: 'btn', type: 'button', text: 'คัดลอกรูป', act: () => doCopyImage(item) })));
    state.layer.append(root);
    const pv = { root, token, objUrl: '' };
    state.preview = pv;
    state.gesture = g;
    const alive = () => state.preview === pv;
    const mount = (img) => {
      stage.textContent = '';
      stage.append(img);
      g.img = img;
      g.s = 1; g.tx = 0; g.ty = 0;
      gApply(g, 1, 0, 0);
    };

    const showMsg = (text) => {
      stage.textContent = '';
      stage.append(mk('div', { class: 'pvmsg', text }));
    };

    loadItemBlob(item).then((loaded) => {
      if (!alive()) return null;
      const blob = loaded.blob;
      pv.objUrl = URL.createObjectURL(blob);
      return tryImageSources([pv.objUrl, () => blobToDataUrl(blob)]).then((img) => {
        if (!alive()) return;
        mount(img);
        const w = img.naturalWidth || item.nw || Math.round(item.rw);
        const h = img.naturalHeight || item.nh || Math.round(item.rh);
        const ext = EXT_BY_MIME[loaded.mime];
        info.textContent = [w && h ? w + '×' + h + ' px' : '', ext ? ext.toUpperCase() : '', fmtBytes(blob.size),
          hostOf(item.url)].filter(Boolean).join(', ');
      });
    }).catch((err) => {
      if (!alive()) return;
      log(err);
      // โหลดผ่านสคริปต์ไม่ได้ ลองให้เบราว์เซอร์โหลดรูปตรง ๆ
      if (isHttp(item.url)) {
        tryImageSources([item.url]).then((img) => {
          if (!alive()) return;
          mount(img);
        }, () => showMsg(explainError(err)));
      } else {
        showMsg(explainError(err));
      }
    });
  }

  /* ---------- ซูม / เลื่อนรูปในหน้าดูเต็มจอ ---------- */
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  function gMetrics(g) {
    const r = g.stage.getBoundingClientRect();
    return {
      cx: r.left + r.width / 2, cy: r.top + r.height / 2, sw: r.width, sh: r.height,
      w: g.img ? g.img.offsetWidth || 1 : 1, h: g.img ? g.img.offsetHeight || 1 : 1
    };
  }

  function gMaxScale(g, m) {
    const nat = (g.img && g.img.naturalWidth) || m.w;
    return clamp((nat / m.w) * 3, 4, 16);
  }

  function gApply(g, s, tx, ty) {
    if (!g.img) return;
    const m = gMetrics(g);
    const s2 = clamp(s, 1, gMaxScale(g, m));
    let x = 0;
    let y = 0;
    if (s2 > 1.0001) {
      const mx = Math.max(0, (m.w * s2 - m.sw) / 2);
      const my = Math.max(0, (m.h * s2 - m.sh) / 2);
      x = clamp(tx, -mx, mx);
      y = clamp(ty, -my, my);
    }
    g.s = s2; g.tx = x; g.ty = y;
    g.img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s2 + ')';
    const nat = g.img.naturalWidth || m.w;
    g.label.textContent = s2 <= 1.0001 ? 'พอดีจอ' : Math.round((s2 * m.w / nat) * 100) + '%';
  }

  // ซูมโดยให้จุด (px, py) บนหน้าจอคงอยู่ที่เดิม
  function gZoomAt(g, newScale, px, py) {
    if (!g.img) return;
    const m = gMetrics(g);
    const s2 = clamp(newScale, 1, gMaxScale(g, m));
    const dx = px - m.cx;
    const dy = py - m.cy;
    const k = s2 / g.s;
    gApply(g, s2, dx - k * (dx - g.tx), dy - k * (dy - g.ty));
  }

  function gZoomStep(g, factor) {
    if (!g.img) return;
    const m = gMetrics(g);
    gZoomAt(g, g.s * factor, m.cx, m.cy);
  }

  function gToggle(g, px, py) {
    if (!g.img) return;
    if (g.s > 1.05) { gZoomAt(g, 1, px, py); return; }
    const m = gMetrics(g);
    const nat = (g.img.naturalWidth || m.w) / m.w;
    gZoomAt(g, clamp(nat, 2, 6), px, py);
  }

  function gStartPinch(g) {
    const pts = Array.from(g.pts.values());
    const a = pts[0];
    const b = pts[1];
    g.pinch = {
      d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), s: g.s, tx: g.tx, ty: g.ty,
      mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2
    };
  }

  function inGestureStage(e) {
    const g = state.gesture;
    if (!g) return false;
    try { return e.composedPath().indexOf(g.stage) !== -1; } catch (_) { return false; }
  }

  function gestureDown(e) {
    const g = state.gesture;
    if (!g) return;
    if (e.pointerType === 'mouse') g.pts.clear();
    g.pts.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now() });
    if (g.pts.size === 1) {
      g.moved = false;
      g.pan = { x: e.clientX, y: e.clientY, tx: g.tx, ty: g.ty };
    } else if (g.pts.size === 2) {
      g.moved = true;
      gStartPinch(g);
    }
  }

  function gestureMove(e) {
    const g = state.gesture;
    if (!g) return;
    const pt = g.pts.get(e.pointerId);
    if (!pt) return;
    pt.x = e.clientX;
    pt.y = e.clientY;
    if (!g.img) return;
    if (g.pts.size >= 2 && g.pinch) {
      const pts = Array.from(g.pts.values());
      const a = pts[0];
      const b = pts[1];
      const m = gMetrics(g);
      const p = g.pinch;
      const s2 = clamp(p.s * Math.hypot(a.x - b.x, a.y - b.y) / p.d, 1, gMaxScale(g, m));
      const ux = (p.mx - m.cx - p.tx) / p.s;
      const uy = (p.my - m.cy - p.ty) / p.s;
      gApply(g, s2, (a.x + b.x) / 2 - m.cx - s2 * ux, (a.y + b.y) / 2 - m.cy - s2 * uy);
      return;
    }
    if (g.pts.size === 1) {
      if (Math.hypot(pt.x - pt.x0, pt.y - pt.y0) > 8) g.moved = true;
      if (g.moved && g.s > 1.0001 && g.pan) gApply(g, g.s, g.pan.tx + (pt.x - g.pan.x), g.pan.ty + (pt.y - g.pan.y));
    }
  }

  function gestureEnd(e, cancelled) {
    const g = state.gesture;
    if (!g) return;
    const pt = g.pts.get(e.pointerId);
    if (!pt) return;
    g.pts.delete(e.pointerId);
    g.pinch = null;
    if (g.pts.size >= 1) {
      // นิ้วที่เหลือทำหน้าที่เลื่อนต่อ
      const rest = Array.from(g.pts.values());
      g.pan = { x: rest[0].x, y: rest[0].y, tx: g.tx, ty: g.ty };
      if (rest.length >= 2) gStartPinch(g);
      g.moved = true;
      return;
    }
    if (cancelled || g.moved || performance.now() - pt.t0 > 500) return;
    gTap(g, e.clientX, e.clientY);
  }

  function gTap(g, x, y) {
    let onImage = false;
    if (g.img) {
      const r = g.img.getBoundingClientRect();
      onImage = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    }
    if (!onImage) { closeMenu(); return; }
    const now = performance.now();
    const last = g.lastTap;
    if (last && now - last.t < 320 && Math.hypot(x - last.x, y - last.y) < 32) {
      g.lastTap = null;
      gToggle(g, x, y);
    } else {
      g.lastTap = { t: now, x, y };
    }
  }

  function onWheel(e) {
    if (!state.preview || !pathHasHost(e)) return;
    e.preventDefault();
    const g = state.gesture;
    if (!g || !g.img) return;
    const unit = e.deltaMode === 1 ? 16 : 1;
    gZoomAt(g, g.s * Math.exp(-e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY);
  }

  function previewKey(e) {
    const g = state.gesture;
    if (!g || !g.img || e.ctrlKey || e.metaKey || e.altKey) return false;
    const m = gMetrics(g);
    if (e.key === '+' || e.key === '=') gZoomAt(g, g.s * 1.5, m.cx, m.cy);
    else if (e.key === '-' || e.key === '_') gZoomAt(g, g.s / 1.5, m.cx, m.cy);
    else if (e.key === '0') gApply(g, 1, 0, 0);
    else return false;
    e.preventDefault();
    e.stopImmediatePropagation();
    return true;
  }

  /* ---------- แผงตั้งค่าเวลากดค้าง ---------- */
  function setHold(value, ui, fromRange) {
    const n = Math.min(HOLD_MAX, Math.max(HOLD_MIN, Math.round(Number(value) / HOLD_STEP) * HOLD_STEP));
    settings.holdMs = n;
    store.set('holdMs', n);
    if (ui) {
      ui.value.textContent = n + ' มิลลิวินาที';
      if (!fromRange) ui.range.value = String(n);
    }
    return n;
  }

  function findHoldZone(e) {
    try {
      for (const n of e.composedPath()) { if (n && HOLDZONES.has(n)) return n; }
    } catch (_) { /* ignore */ }
    return null;
  }

  function resetZoneBar(node) {
    const parts = HOLDZONES.get(node);
    if (!parts) return;
    parts.fill.style.transition = 'none';
    parts.fill.style.width = '0';
    node.classList.remove('ok');
  }

  function startZoneTest(node, e) {
    endZoneTest(null, true);
    const parts = HOLDZONES.get(node);
    if (!parts) return;
    const run = { node, id: e.pointerId, t0: performance.now(), done: false, timer: 0 };
    resetZoneBar(node);
    void parts.fill.offsetWidth; // บังคับให้คำนวณ layout ก่อนเริ่มแอนิเมชัน
    parts.fill.style.transition = 'width ' + settings.holdMs + 'ms linear';
    parts.fill.style.width = '100%';
    parts.zt.textContent = 'กำลังนับ… ค้างไว้';
    run.timer = setTimeout(() => {
      run.done = true;
      node.classList.add('ok');
      parts.zt.textContent = '✓ ถึงเวลาแล้ว (' + settings.holdMs + ' มิลลิวินาที) ปล่อยได้';
    }, settings.holdMs);
    state.zone = run;
  }

  function endZoneTest(e, silent) {
    const run = state.zone;
    if (!run) return;
    if (e && e.pointerId !== run.id) return;
    clearTimeout(run.timer);
    state.zone = null;
    if (silent || run.done) return;
    const parts = HOLDZONES.get(run.node);
    resetZoneBar(run.node);
    if (parts) {
      parts.zt.textContent = 'ปล่อยเร็วไป (' + Math.round(performance.now() - run.t0) + ' มิลลิวินาที) ลองค้างให้นานขึ้น';
    }
  }

  function openSettings() {
    closeMenu();
    ensureUI();
    bringToFront();
    const scrim = mk('div', { class: 'scrim', act: closeMenu });
    const sheet = mk('div', { class: 'sheet center', role: 'dialog', 'aria-label': 'ตั้งค่าเวลากดค้าง' });
    state.current = { sheet, scrim, hl: null, mode: 'center' };

    const valueEl = mk('span', { text: settings.holdMs + ' มิลลิวินาที' });
    const range = mk('input', {
      type: 'range', class: 'range', min: HOLD_MIN, max: HOLD_MAX, step: HOLD_STEP,
      value: settings.holdMs, 'aria-label': 'เวลากดค้าง'
    });
    const ui = { value: valueEl, range };
    const onRange = () => { setHold(range.value, ui, true); };
    range.addEventListener('input', onRange);
    range.addEventListener('change', onRange);

    const fill = mk('div', { class: 'fill' });
    const zt = mk('div', { class: 'zt', text: 'กดค้างที่นี่เพื่อทดสอบ' });
    const zone = mk('div', { class: 'zone', role: 'button', 'aria-label': 'พื้นที่ทดสอบการกดค้าง' }, fill, zt);
    HOLDZONES.set(zone, { fill, zt });

    sheet.append(
      mk('div', { class: 'sec' },
        mk('div', { class: 'label' }, mk('span', { text: 'เวลากดค้าง' }), valueEl),
        range,
        mk('div', { class: 'row' },
          mk('button', { class: 'btn ghost', type: 'button', text: '− ' + HOLD_STEP, act: () => setHold(settings.holdMs - HOLD_STEP, ui) }),
          mk('button', { class: 'btn ghost', type: 'button', text: '+ ' + HOLD_STEP, act: () => setHold(settings.holdMs + HOLD_STEP, ui) }),
          mk('button', { class: 'btn ghost', type: 'button', text: 'รีเซ็ต ' + HOLD_DEFAULT, act: () => setHold(HOLD_DEFAULT, ui) }))),
      mk('div', { class: 'sec' },
        mk('div', { class: 'label' }, mk('span', { text: 'ทดสอบ' })),
        zone,
        mk('div', { class: 'hint', text: 'ค่าน้อย = เมนูเด้งไว แต่อาจเด้งโดยไม่ตั้งใจ · ค่ามาก = กดพลาดน้อยลง' })),
      mk('div', { class: 'row' },
        mk('button', { class: 'btn primary', type: 'button', text: 'เสร็จสิ้น', act: closeMenu })));
    state.layer.append(scrim, sheet);
  }

  /* ---------- ปุ่มต่าง ๆ ---------- */
  function doSave(item) {
    closeMenu();
    toast('กำลังบันทึกรูป…');
    return actSave(item).then(
      (name) => toast('บันทึกแล้ว: ' + name),
      (err) => {
        log(err);
        if (isHttp(item.url)) {
          toast('โหลดตรง ๆ ไม่ได้ (' + explainError(err) + ') จึงเปิดรูปในแท็บใหม่ ให้กดค้างที่รูปอีกครั้งเพื่อบันทึก', 'err');
          openUrl(item.url);
        } else {
          toast(explainError(err), 'err');
        }
      });
  }

  function doCopyImage(item) {
    closeMenu();
    toast('กำลังคัดลอกรูป…');
    let p;
    try { p = actCopyImage(item); } catch (e) { p = Promise.reject(e); }
    return p.then(
      () => toast('คัดลอกรูปแล้ว'),
      (err) => { log(err); toast(explainError(err), 'err'); });
  }

  function doCopyText(text, okMessage) {
    closeMenu();
    return writeClipboardText(text).then((ok) => {
      if (ok) toast(okMessage || ('คัดลอกแล้ว (' + text.length.toLocaleString('en-US') + ' ตัวอักษร)'));
      else toast('คัดลอกไม่สำเร็จ ลองอีกครั้งหรือเปลี่ยนเบราว์เซอร์', 'err');
    });
  }

  /* ====================================================================
   * 6. ตรวจจับการกดค้าง + จัดการ event
   * ==================================================================== */
  const EDITABLE = 'input,textarea,select,[contenteditable=""],[contenteditable="true"],[role="slider"],[role="textbox"],[role="scrollbar"]';

  function isIgnoredTarget(e) {
    try {
      if (e.composedPath().some((n) => n && n.id === 'lps-douyin-host')) return true;
    } catch (_) { /* ignore */ }
    const t = (e.composedPath && e.composedPath()[0]) || e.target;
    if (!t || t.nodeType !== 1) return false;
    if (t.closest && t.closest(EDITABLE)) return true;
    if (t.localName === 'video' && t.controls) {
      const r = t.getBoundingClientRect();
      if (e.clientY > r.bottom - 56) return true;
    }
    return false;
  }

  function pathHasHost(e) {
    const host = state.host;
    if (!host) return false;
    try { return e.composedPath().indexOf(host) !== -1; } catch (_) { return false; }
  }

  function findActionNode(e) {
    try {
      for (const n of e.composedPath()) { if (n && ACTIONS.has(n)) return n; }
    } catch (_) { /* ignore */ }
    return null;
  }

  function runAction(node) {
    state.suppressClickUntil = Date.now() + 500;
    const fail = (err) => { log(err); toast('เกิดข้อผิดพลาด: ' + explainError(err), 'err'); };
    try {
      const r = ACTIONS.get(node)();
      if (r && typeof r.catch === 'function') r.catch(fail);
    } catch (err) { fail(err); }
  }

  function cancelPress(force) {
    const p = state.press;
    if (!p) return;
    if (p.fired && !force) return;
    clearTimeout(p.timer);
    state.press = null;
  }

  function firePress(press) {
    if (state.press !== press || press.fired) return;
    let model = null;
    try { model = collectTargets(press.x, press.y); } catch (err) { log('collectTargets failed', err); }
    if (!model) return;
    press.fired = true;
    state.lastFireAt = Date.now();
    try {
      if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(12);
    } catch (_) { /* ignore */ }
    if (press.type !== 'mouse' && !pointInSelection(press.x, press.y)) {
      try { getSelection().removeAllRanges(); } catch (_) { /* ignore */ }
    }
    openMenu(model, press);
  }

  function onPointerDown(e) {
    if (pathHasHost(e)) {
      e.stopImmediatePropagation();
      state.uiDownNode = findActionNode(e);
      const zone = findHoldZone(e);
      if (zone) startZoneTest(zone, e);
      if (inGestureStage(e)) gestureDown(e);
      return;
    }
    cancelPress(true);
    if (!e.isTrusted || siteDisabled() || isTinyFrame()) return;
    if (e.pointerType === 'mouse') {
      if (!settings.mouse || e.button !== 0) return;
    } else if (!e.isPrimary) {
      return;
    }
    if (isIgnoredTarget(e)) return;
    const press = {
      id: e.pointerId, type: e.pointerType || 'mouse', x: e.clientX, y: e.clientY, fired: false, timer: 0
    };
    press.timer = setTimeout(() => firePress(press), settings.holdMs);
    state.press = press;
  }

  function onPointerMove(e) {
    if (state.gesture) gestureMove(e);
    const p = state.press;
    if (!p || p.fired || e.pointerId !== p.id) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    const tol = p.type === 'mouse' ? 6 : 12;
    if (dx * dx + dy * dy > tol * tol) cancelPress(true);
  }

  function endPress(e) {
    const p = state.press;
    if (!p || (e && e.pointerId !== p.id)) return;
    if (p.fired) state.suppressClickUntil = Date.now() + 700;
    cancelPress(true);
  }

  function onPointerUp(e) {
    endZoneTest(e);
    gestureEnd(e, false);
    if (pathHasHost(e)) {
      e.stopImmediatePropagation();
      const node = findActionNode(e);
      const down = state.uiDownNode;
      state.uiDownNode = null;
      if (node && node === down) runAction(node);
      return;
    }
    endPress(e);
  }

  function onPointerCancel(e) {
    endZoneTest(e);
    gestureEnd(e, true);
    if (pathHasHost(e)) { state.uiDownNode = null; return; }
    endPress(e);
  }

  function onClick(e) {
    if (pathHasHost(e)) {
      e.stopImmediatePropagation();
      if (e.detail === 0) {
        const node = findActionNode(e);
        if (node) runAction(node);
      }
      return;
    }
    if (e.isTrusted && Date.now() < state.suppressClickUntil) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }

  function onContextMenu(e) {
    if (pathHasHost(e)) {
      if (findHoldZone(e)) e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    const p = state.press;
    // มือถือ: เบราว์เซอร์ยิง contextmenu ของตัวเองตอนกดค้าง ถ้าใต้นิ้วมีรูปให้ปิดของเดิม
    if (p && p.type !== 'mouse' && !p.fired && quickMediaHit(p.x, p.y)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if ((p && p.fired) || Date.now() - state.lastFireAt < 1200) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (unlockOn()) e.stopImmediatePropagation();
  }

  function onSelectStart(e) {
    if (state.probing) return;
    if (Date.now() - state.lastFireAt < 1500) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (unlockOn()) e.stopImmediatePropagation();
  }

  function onDragStart(e) {
    cancelPress();
    if (unlockOn() && !pathHasHost(e)) e.stopImmediatePropagation();
  }

  function onCopyCut(e) {
    if (unlockOn() && !pathHasHost(e)) e.stopImmediatePropagation();
  }

  const COMBO_KEYS = ['c', 'x', 'a', 's', 'u', 'p'];
  const DEVTOOLS_KEYS = ['i', 'j', 'c', 'k'];

  function isBlockedCombo(e) {
    if (e.key === 'F12') return true;
    const k = String(e.key || '').toLowerCase();
    if (!(e.ctrlKey || e.metaKey)) return false;
    if (e.shiftKey) return DEVTOOLS_KEYS.indexOf(k) !== -1;
    return !e.altKey && COMBO_KEYS.indexOf(k) !== -1;
  }

  function isEditableTarget(e) {
    const t = (e.composedPath && e.composedPath()[0]) || e.target;
    return !!(t && t.nodeType === 1 && t.closest && t.closest('input,textarea,select,[contenteditable=""],[contenteditable="true"]'));
  }

  function onKeyDown(e) {
    if (pathHasHost(e)) {
      e.stopImmediatePropagation();
      if (e.key === 'Escape') closeMenu();
      else previewKey(e);
      return;
    }
    if ((state.current || state.preview) && e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      closeMenu();
      return;
    }
    if (state.preview && previewKey(e)) return;
    if (unlockOn() && isBlockedCombo(e) && !isEditableTarget(e)) e.stopImmediatePropagation();
  }

  function onKeyOther(e) {
    if (pathHasHost(e)) { e.stopImmediatePropagation(); return; }
    if (unlockOn() && isBlockedCombo(e) && !isEditableTarget(e)) e.stopImmediatePropagation();
  }

  function shield(e) {
    if (pathHasHost(e)) e.stopImmediatePropagation();
  }

  function installEvents() {
    const on = (type, fn, opts) => window.addEventListener(type, fn, opts || true);
    const passive = { capture: true, passive: true };
    on('pointerdown', onPointerDown, passive);
    on('pointermove', onPointerMove, passive);
    on('pointerup', onPointerUp, passive);
    on('pointercancel', onPointerCancel, passive);
    on('click', onClick);
    on('contextmenu', onContextMenu);
    on('selectstart', onSelectStart);
    on('dragstart', onDragStart);
    on('copy', onCopyCut);
    on('cut', onCopyCut);
    on('keydown', onKeyDown);
    on('keyup', onKeyOther);
    on('keypress', onKeyOther);
    on('scroll', () => cancelPress(), passive);
    on('wheel', () => cancelPress(), passive);
    on('wheel', onWheel, { capture: true, passive: false });
    on('resize', () => {
      if (state.current && state.current.mode !== 'center') closeSheet();
      if (state.gesture && state.gesture.img) gApply(state.gesture, 1, 0, 0);
    }, passive);
    on('blur', () => cancelPress(true), passive);
    ['mousedown', 'mouseup', 'dblclick', 'auxclick', 'focusin'].forEach((t) => on(t, shield));
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach((t) => on(t, shield, passive));
  }

  /* ====================================================================
   * 7. โหมดปลดล็อก (เปิดต่อเว็บ): คลิกขวา / เลือกข้อความ / คัดลอก / ลาก
   * ==================================================================== */
  let unlockSheet = null;
  let unlockStyle = null;
  const UNLOCK_CSS = '*,*::before,*::after{-webkit-user-select:text!important;user-select:text!important;' +
    '-webkit-touch-callout:default!important}img{-webkit-user-drag:auto!important}';

  function applyUnlockCss() {
    if (!unlockOn()) {
      if (unlockSheet) {
        try { document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== unlockSheet); } catch (_) { /* ignore */ }
        unlockSheet = null;
      }
      if (unlockStyle) { unlockStyle.remove(); unlockStyle = null; }
      return;
    }
    if (unlockSheet || (unlockStyle && unlockStyle.isConnected)) return;
    try {
      const sh = new CSSStyleSheet();
      sh.replaceSync(UNLOCK_CSS);
      document.adoptedStyleSheets = document.adoptedStyleSheets.concat([sh]);
      unlockSheet = sh;
      return;
    } catch (_) { /* ใช้ <style> แทน */ }
    const mount = () => {
      const root = document.head || document.documentElement;
      if (!root) return false;
      unlockStyle = document.createElement('style');
      unlockStyle.textContent = UNLOCK_CSS;
      root.append(unlockStyle);
      return true;
    };
    if (!mount()) document.addEventListener('readystatechange', mount, { once: true });
  }

  /* ====================================================================
   * 8. เมนู Violentmonkey
   * ==================================================================== */
  let menuHandles = [];

  function cycle(list, current) {
    return list[(list.indexOf(current) + 1) % list.length];
  }

  function toggleListed(key) {
    const arr = settings[key].slice();
    const i = arr.indexOf(HOST);
    if (i >= 0) arr.splice(i, 1); else arr.push(HOST);
    settings[key] = arr;
    store.set(key, arr);
  }

  function registerMenus() {
    if (!IS_TOP || typeof GM_registerMenuCommand !== 'function') return;
    for (const h of menuHandles) {
      try {
        if (typeof GM_unregisterMenuCommand !== 'function') break;
        // Violentmonkey บางเวอร์ชันใช้ id ที่ได้ตอนลงทะเบียน บางเวอร์ชันใช้ชื่อเมนู จึงลองทั้งสองแบบ
        if (h.handle !== undefined) GM_unregisterMenuCommand(h.handle);
        if (h.handle !== h.label) GM_unregisterMenuCommand(h.label);
      } catch (_) { /* ignore */ }
    }
    menuHandles = [];
    const add = (label, fn) => {
      try { menuHandles.push({ label, handle: GM_registerMenuCommand(label, fn) }); } catch (_) { /* ignore */ }
    };
    const refresh = (msg) => { registerMenus(); if (msg) toast(msg); };

    add((siteDisabled() ? '▶ เปิดใช้สคริปต์ในเว็บนี้' : '⏸ ปิดสคริปต์ในเว็บนี้') + ' (' + HOST + ')', () => {
      toggleListed('siteOff');
      refresh(siteDisabled() ? 'ปิดการกดค้างในเว็บนี้แล้ว' : 'เปิดการกดค้างในเว็บนี้แล้ว');
    });
    add('⏱ เวลากดค้าง: ' + settings.holdMs + ' มิลลิวินาที (เปิดแผงปรับ)', () => openSettings());
    add('🖱 กดเมาส์ค้างบนคอมพิวเตอร์: ' + (settings.mouse ? 'เปิด' : 'ปิด'), () => {
      settings.mouse = !settings.mouse;
      store.set('mouse', settings.mouse);
      refresh('กดเมาส์ค้าง: ' + (settings.mouse ? 'เปิด' : 'ปิด'));
    });
    add('🖼 บันทึกรูปเป็น: ' + FORMAT_LABEL[settings.format], () => {
      settings.format = cycle(FORMAT_ORDER, settings.format);
      store.set('format', settings.format);
      refresh('บันทึกรูปเป็น ' + FORMAT_LABEL[settings.format]);
    });
    add('📝 เมนูคัดลอกข้อความ: ' + TEXT_MODE_LABEL[settings.textMode], () => {
      settings.textMode = cycle(TEXT_MODE_ORDER, settings.textMode);
      store.set('textMode', settings.textMode);
      refresh('เมนูคัดลอกข้อความ: ' + TEXT_MODE_LABEL[settings.textMode]);
    });
    add('🔓 ปลดล็อกเว็บนี้ (เลือก/คัดลอก/คลิกขวา): ' + (unlockOn() ? 'เปิด' : 'ปิด'), () => {
      toggleListed('unlockHosts');
      applyUnlockCss();
      refresh(unlockOn() ? 'ปลดล็อกเว็บนี้แล้ว (ถ้าไม่เห็นผล ให้รีเฟรชหน้า)' : 'ปิดการปลดล็อกแล้ว');
    });
  }

  let refreshTimer = 0;
  function scheduleRefresh() {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => { loadSettings(); applyUnlockCss(); registerMenus(); }, 250);
  }

  function watchStorage() {
    if (typeof GM_addValueChangeListener !== 'function') return;
    ['holdMs', 'mouse', 'format', 'textMode', 'siteOff', 'unlockHosts'].forEach((k) => {
      try {
        GM_addValueChangeListener(k, scheduleRefresh);
      } catch (_) { /* ignore */ }
    });
  }

  /* ====================================================================
   * 9. เริ่มทำงาน
   * ==================================================================== */
  loadSettings();
  installEvents();
  applyUnlockCss();
  registerMenus();
  watchStorage();
})();

/* ======================================================================
 * ฟังก์ชันที่ 2: ดาวน์โหลดวิดีโอ Douyin ทีละหลายคลิป
 * แยกเป็นโมดูลอิสระ ไม่ใช้ตัวแปรร่วมกับฟังก์ชันกดค้างด้านบน
 * ====================================================================== */

(function () {
  'use strict';

  // ทำงานเฉพาะหน้าหลักของ Douyin เท่านั้น
  let onDouyin = false;
  try {
    onDouyin = /(^|\.)(iesdouyin|douyin)\.com$/i.test(location.hostname) && window.top === window;
  } catch (_) { /* ignore */ }
  if (!onDouyin) return;

  const W = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  const MOBILE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1';
  const REFERER = 'https://www.iesdouyin.com/';
  const CONCURRENCY = 2;
  const MAX_PAGES = 60;

  // รูปแบบชื่อไฟล์ (จำค่าไว้ด้วย GM_setValue)
  const NAME_TPL_DEFAULT = '{mix}_{ep2}_{title}';
  const NAME_PRESETS = [
    [NAME_TPL_DEFAULT, 'ค่าเริ่มต้น (มี 第X集)'],
    ['EP{ep2}_{name}', 'EP01_ชื่อตอน'],
    ['{mix}_{ep2}_{name}', 'ชื่อเรื่อง_01_ชื่อตอน'],
    ['{mix}_{ep2}', 'ชื่อเรื่อง_01'],
    ['{mix}_{ep2}_{desc}', 'ชื่อเรื่อง_01_คำบรรยายเต็ม'],
    ['{ep3}', '001']
  ];
  let nameTpl = NAME_TPL_DEFAULT;
  try {
    const saved = typeof GM_getValue === 'function' ? GM_getValue('douyinNameTpl') : '';
    if (typeof saved === 'string' && saved.trim()) nameTpl = saved;
  } catch (_) { /* ignore */ }

  /* ====================================================================
   * 1. สถานะกลาง + log
   * ==================================================================== */
  const items = new Map();
  const logs = [];
  let ui = null;
  let running = false;
  let stopFlag = false;
  let renderTimer = 0;
  let fetching = false; // กำลังดึงรายการคลิปจาก API (ทั้งแบบกดเองและอัตโนมัติ)
  let autoMix = '';     // mix id ที่ดึงรายการอัตโนมัติไปแล้ว (ทำครั้งเดียวต่อคอลเลกชัน)
  let autoSeq = 0;      // เลขรอบของตัวเฝ้ารอ เปิดแผงใหม่แล้วเริ่มนับใหม่
  let itemsMix = '';    // mix id ของคอลเลกชันที่รายการใน items เป็นของ

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function log(msg) {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    logs.push('[' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()) + '] ' + msg);
    if (logs.length > 300) logs.shift();
    if (ui && ui.log) {
      ui.log.textContent = logs.slice(-40).join('\n');
      ui.log.scrollTop = ui.log.scrollHeight;
    }
  }

  /* ====================================================================
   * 2. ตัวช่วยอ่านข้อมูล
   * ==================================================================== */
  const CN_DIGIT = { '零': 0, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };

  function cnNum(s) {
    if (/^\d+$/.test(s)) return Number(s);
    if (s.indexOf('十') !== -1) {
      const parts = s.split('十');
      const tens = parts[0] ? CN_DIGIT[parts[0]] : 1;
      const ones = parts[1] ? CN_DIGIT[parts[1]] : 0;
      if (tens === undefined || ones === undefined) return NaN;
      return tens * 10 + ones;
    }
    const v = CN_DIGIT[s];
    return v === undefined ? NaN : v;
  }

  function episodeOf(rec) {
    const m = /^\s*第?\s*([0-9]+|[零一二三四五六七八九十]+)\s*集/.exec(rec.desc || '');
    return m ? cnNum(m[1]) : NaN;
  }

  function sortedItems() {
    const list = Array.from(items.values());
    list.forEach((r) => { r.ep = episodeOf(r); });
    const allHaveEp = list.length > 0 && list.every((r) => Number.isFinite(r.ep));
    return list.sort((a, b) => (allHaveEp ? a.ep - b.ep : a.order - b.order));
  }

  function sanitizeName(s) {
    return String(s || '')
      .replace(/[\u0000-\u001f\u007f\\/:*?"<>|]+/g, '_')
      .replace(/\s+/g, ' ')
      .replace(/^[.\s_]+|[.\s_]+$/g, '')
      .slice(0, 60);
  }

  function mixName() {
    const el = document.querySelector('.mix-info-name-text');
    const t = (el && el.textContent) || document.title || 'douyin';
    return sanitizeName(t) || 'douyin';
  }

  // สร้างชื่อไฟล์จากรูปแบบ เช่น {mix}_{ep2}_{title} (ตัวแปรที่ไม่รู้จักจะคงไว้ตามที่พิมพ์)
  function buildName(tpl, rec, index) {
    const ep = Number.isFinite(rec.ep) ? rec.ep : index + 1;
    const title = sanitizeName(String(rec.desc || '').split(/[「#]/)[0]) || rec.id;
    // ชื่อตอนที่ตัดคำนำหน้า เช่น "第一集：" ออก
    const name = sanitizeName(String(rec.desc || '').split(/[「#]/)[0]
      .replace(/^\s*第?\s*(?:[0-9]+|[零一二三四五六七八九十百]+)\s*集\s*[:：\-—、.\s]*/, '')) || title;
    const fullDesc = sanitizeName(String(rec.desc || '').replace(/#[^\s#]+/g, ' ')) || rec.id;
    const map = {
      mix: mixName(),
      ep: String(ep),
      ep2: String(ep).padStart(2, '0'),
      ep3: String(ep).padStart(3, '0'),
      title,
      name,
      desc: fullDesc,
      id: String(rec.id),
      n: String(index + 1)
    };
    const out = String(tpl).replace(/\{(\w+)\}/g, (m, k) => (Object.prototype.hasOwnProperty.call(map, k) ? map[k] : m));
    const clean = out
      .replace(/[\u0000-\u001f\u007f\\/:*?"<>|]+/g, '_')
      .replace(/\s+/g, ' ')
      .replace(/^[.\s_]+|[.\s_]+$/g, '')
      .slice(0, 150);
    return (clean || (mixName() + '_' + rec.id)) + '.mp4';
  }

  function fileNameOf(rec, index) {
    return buildName(nameTpl, rec, index);
  }

  function walk(node, cb, depth) {
    depth = depth || 0;
    if (!node || typeof node !== 'object' || depth > 14) return;
    if (Array.isArray(node)) {
      for (const x of node) walk(x, cb, depth + 1);
      return;
    }
    if (node.aweme_id && node.video && typeof node.video === 'object') cb(node);
    for (const k of Object.keys(node)) walk(node[k], cb, depth + 1);
  }

  function ingest(json) {
    syncMix(); // ถ้าสลับคอลเลกชันแล้ว ล้างรายการเก่าก่อนเพิ่มของใหม่
    let added = 0;
    walk(json, (it) => {
      const id = String(it.aweme_id);
      const play = (it.video && it.video.play_addr) || {};
      const urls = Array.isArray(play.url_list) ? play.url_list.filter(Boolean) : [];
      let rec = items.get(id);
      if (!rec) {
        rec = { id, desc: '', urls: [], status: 'idle', pct: 0, err: '', selected: true, order: items.size, ep: NaN, statusEl: null };
        items.set(id, rec);
        added++;
      }
      if (it.desc) rec.desc = String(it.desc);
      if (urls.length) rec.urls = urls;
    });
    if (added) scheduleRender();
    return added;
  }

  function ingestText(text, source) {
    if (!text || text.indexOf('aweme_id') === -1) return 0;
    try {
      const n = ingest(JSON.parse(text));
      if (n) log('เจอ ' + n + ' คลิปจาก ' + source);
      return n;
    } catch (_) { return 0; }
  }

  function extractRouterData(text) {
    const m = /_ROUTER_DATA\s*=\s*([\s\S]*)$/.exec(text || '');
    if (!m) return null;
    let body = m[1];
    const end = body.indexOf('</script>');
    if (end !== -1) body = body.slice(0, end);
    body = body.trim().replace(/;\s*$/, '');
    try { return JSON.parse(body); } catch (_) { return null; }
  }

  function scanInlineScripts() {
    let n = 0;
    for (const s of Array.from(document.scripts)) {
      const t = s.textContent || '';
      if (t.indexOf('_ROUTER_DATA') === -1) continue;
      const data = extractRouterData(t);
      if (data) n += ingest(data);
    }
    if (n) log('อ่านจากข้อมูลในหน้า ' + n + ' คลิป');
  }

  /* ====================================================================
   * 3. ดักข้อมูลที่หน้าเว็บโหลดเอง (fetch / XHR)
   * ==================================================================== */
  const wanted = (u) => /aweme|mix|item\/list|collection|post/i.test(String(u || ''));

  try {
    const origFetch = W.fetch;
    if (typeof origFetch === 'function') {
      W.fetch = function () {
        const p = origFetch.apply(this, arguments);
        try {
          const a0 = arguments[0];
          const url = typeof a0 === 'string' ? a0 : (a0 && a0.url) || '';
          if (wanted(url)) {
            p.then((r) => {
              const ct = (r.headers && r.headers.get && r.headers.get('content-type')) || '';
              if (!r.ok || (ct && !/json|text|javascript/i.test(ct))) return '';
              return r.clone().text();
            }).then((t) => ingestText(t, 'fetch')).catch(() => {});
          }
        } catch (_) { /* ignore */ }
        return p;
      };
    }
    const XP = W.XMLHttpRequest && W.XMLHttpRequest.prototype;
    if (XP) {
      const origOpen = XP.open;
      const origSend = XP.send;
      XP.open = function (method, url) {
        try { this.__lpsUrl = String(url); } catch (_) { /* ignore */ }
        return origOpen.apply(this, arguments);
      };
      XP.send = function () {
        try {
          this.addEventListener('load', () => {
            try {
              if (wanted(this.__lpsUrl) && (this.responseType === '' || this.responseType === 'text')) {
                ingestText(this.responseText, 'xhr');
              }
            } catch (_) { /* ignore */ }
          });
        } catch (_) { /* ignore */ }
        return origSend.apply(this, arguments);
      };
    }
  } catch (e) { log('ติดตั้งตัวดักข้อมูลไม่สำเร็จ: ' + e.message); }

  /* ====================================================================
   * 4. เครือข่าย
   * ==================================================================== */
  function gm(url, opt) {
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest(Object.assign({
        method: 'GET',
        url,
        timeout: 90000,
        onload: (r) => (r.status >= 200 && r.status < 300 ? resolve(r) : reject(new Error('HTTP ' + r.status))),
        onerror: () => reject(new Error('เครือข่ายผิดพลาด')),
        ontimeout: () => reject(new Error('หมดเวลา'))
      }, opt || {}));
    });
  }

  function mixIdFromUrl() {
    const m = /\/mix\/detail\/(\d+)/.exec(location.pathname);
    return m ? m[1] : '';
  }

  // ถ้า URL สลับไปเป็นคอลเลกชันอื่น (หรือเข้าหน้าคอลเลกชันหลังจากอยู่หน้าอื่น) ให้ล้างรายการเก่า
  // ไม่ล้างระหว่างกำลังดาวน์โหลด รอบถัดไปของตัวตรวจจะล้างให้เมื่อโหลดเสร็จ
  function syncMix() {
    const mixId = mixIdFromUrl();
    if (!mixId || mixId === itemsMix || running) return false;
    const stale = items.size > 0;
    itemsMix = mixId;
    autoMix = '';
    if (!stale) return false;
    items.clear();
    log('สลับคอลเลกชัน ล้างรายการเก่าแล้ว');
    scheduleRender();
    if (ui && ui.panel.classList.contains('open')) {
      setTimeout(() => { if (ui && ui.panel.classList.contains('open')) startAutoWatch(); }, 300);
    }
    return true;
  }

  function expectedTotal() {
    const m = /更新至第\s*(\d+)\s*集/.exec(document.body ? document.body.textContent : '');
    return m ? Number(m[1]) : 0;
  }

  async function fetchAllFromApi() {
    const mixId = mixIdFromUrl();
    if (!mixId) { log('ไม่พบ mix_id ใน URL (หน้านี้ไม่ใช่หน้าคอลเลกชัน)'); return; }
    let cursor = 0;
    let total = 0;
    for (let page = 0; page < MAX_PAGES; page++) {
      const url = 'https://www.iesdouyin.com/web/api/mix/item/list/?reflow_source=reflow_page&aid=1128&mix_id=' +
        mixId + '&cursor=' + cursor + '&count=20';
      let json;
      try {
        const r = await gm(url, { headers: { Referer: REFERER, 'User-Agent': MOBILE_UA }, responseType: 'text' });
        json = JSON.parse(r.responseText);
      } catch (e) {
        log('เรียก API รายการไม่สำเร็จ (หน้า ' + (page + 1) + '): ' + e.message);
        return;
      }
      const n = ingest(json);
      total += n;
      log('API หน้า ' + (page + 1) + ': เพิ่ม ' + n + ' คลิป');
      const hasMore = json && (json.has_more === 1 || json.has_more === true);
      const next = json && json.cursor !== undefined ? Number(json.cursor) : NaN;
      if (!hasMore || !Number.isFinite(next) || next === cursor) break;
      cursor = next;
      await sleep(400);
    }
    if (!total && !items.size) log('API ไม่คืนรายการ อาจต้องเลื่อนหน้าให้เว็บโหลดเอง');
  }

  // ดึงรายการทั้งหมด (ใช้ทั้งปุ่ม "ดึงรายการทั้งหมด" และการดึงอัตโนมัติ)
  async function loadFullList() {
    if (fetching || running) return;
    syncMix();
    fetching = true;
    updateButtons();
    try {
      scanInlineScripts();
      await fetchAllFromApi();
    } catch (e) {
      log('ดึงรายการไม่สำเร็จ: ' + e.message);
    } finally {
      fetching = false;
      render();
    }
  }

  // ถ้าพบคลิปน้อยกว่าจำนวนตอนที่หน้าเว็บบอก (เช่น 10 / 18) ให้ดึงรายการที่เหลือเอง ครั้งเดียวต่อคอลเลกชัน
  function maybeAutoFetch() {
    if (fetching || running) return;
    syncMix();
    const mixId = mixIdFromUrl();
    if (!mixId || autoMix === mixId) return;
    const exp = expectedTotal();
    if (!exp) return; // ยังไม่รู้จำนวนตอนทั้งหมด (ข้อความอาจยังโหลดไม่ครบ) รอบถัดไปจะลองใหม่
    autoMix = mixId;
    if (items.size >= exp) return;
    log('พบ ' + items.size + ' / ' + exp + ' คลิป กำลังดึงรายการที่เหลืออัตโนมัติ');
    loadFullList().then(() => {
      const n = items.size;
      if (n >= exp) log('ดึงรายการครบแล้ว ' + n + ' / ' + exp + ' คลิป');
      else log('ดึงได้ ' + n + ' / ' + exp + ' คลิป ถ้ายังไม่ครบ ลองเลื่อนหน้าให้เว็บโหลดเพิ่ม หรือกด "ดึงรายการทั้งหมด" อีกครั้ง');
    });
  }

  // เปิดแผงแล้วเฝ้าดูสักครู่ เพราะข้อความ "更新至第N集" ของหน้าเว็บอาจโหลดช้ากว่าแผง
  function startAutoWatch() {
    const seq = ++autoSeq;
    let tries = 0;
    const step = () => {
      if (seq !== autoSeq || !ui || !ui.panel.classList.contains('open')) return;
      const mixId = mixIdFromUrl();
      if (!mixId || autoMix === mixId) return;
      maybeAutoFetch();
      if (autoMix === mixId) return;
      if (++tries < 8) setTimeout(step, 1500);
    };
    step();
  }

  async function resolveUrls(rec) {
    if (!rec.urls.length) {
      const html = (await gm('https://www.iesdouyin.com/share/video/' + rec.id + '/', {
        headers: { Referer: REFERER, 'User-Agent': MOBILE_UA },
        responseType: 'text'
      })).responseText;
      const data = extractRouterData(html);
      if (!data) throw new Error('ไม่พบข้อมูลวิดีโอในหน้าแชร์');
      ingest(data);
    }
    if (!rec.urls.length) throw new Error('ไม่พบลิงก์วิดีโอ');
    const list = [];
    for (const u of rec.urls) {
      const clean = String(u).replace('/playwm/', '/play/');
      if (list.indexOf(clean) === -1) list.push(clean);
      if (list.indexOf(u) === -1) list.push(u);
    }
    return list;
  }

  function saveBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.style.display = 'none';
    document.body.append(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 30000);
  }

  // ลองโหลดจากลิงก์ที่ได้มาทีละลิงก์ จนกว่าจะสำเร็จ
  async function tryUrls(rec, index, urls) {
    let lastErr = null;
    for (const u of urls) {
      try {
        rec.status = 'downloading'; rec.pct = 0;
        renderRow(rec);
        const r = await gm(u, {
          responseType: 'blob',
          headers: { Referer: REFERER },
          onprogress: (e) => {
            if (e && e.lengthComputable && e.total) {
              rec.pct = Math.round((e.loaded / e.total) * 100);
              renderRow(rec);
            }
          }
        });
        const blob = r.response;
        if (!blob || blob.size < 10000) throw new Error('ไฟล์เล็กผิดปกติ');
        if (/json|html|text/i.test(blob.type || '')) throw new Error('ได้ข้อมูลที่ไม่ใช่วิดีโอ');
        saveBlob(blob, fileNameOf(rec, index));
        rec.status = 'done'; rec.pct = 100;
        log('บันทึกแล้ว: ' + fileNameOf(rec, index));
        return;
      } catch (e) {
        lastErr = e;
        log('ลองลิงก์ถัดไป (' + rec.id + '): ' + e.message);
      }
    }
    throw lastErr || new Error('โหลดไม่สำเร็จ');
  }

  async function downloadOne(rec, index) {
    rec.status = 'resolving'; rec.pct = 0; rec.err = '';
    renderRow(rec);
    const urls = await resolveUrls(rec);
    try {
      await tryUrls(rec, index, urls);
    } catch (e) {
      // ลิงก์จากรายการอาจหมดอายุ จึงขอลิงก์ใหม่จากหน้าแชร์อีกหนึ่งครั้ง
      log('ขอลิงก์ใหม่ (' + rec.id + '): ' + e.message);
      rec.urls = [];
      rec.status = 'resolving'; rec.pct = 0;
      renderRow(rec);
      await tryUrls(rec, index, await resolveUrls(rec));
    }
  }

  async function runQueue() {
    if (running) return;
    const all = sortedItems();
    const todo = all.filter((r) => r.selected && r.status !== 'done');
    if (!todo.length) { log('ยังไม่ได้เลือกคลิปที่จะโหลด'); return; }
    running = true; stopFlag = false;
    updateButtons();
    log('เริ่มโหลด ' + todo.length + ' คลิป');
    let cursor = 0;
    const worker = async () => {
      while (!stopFlag) {
        const rec = todo[cursor++];
        if (!rec) return;
        try {
          await downloadOne(rec, all.indexOf(rec));
        } catch (e) {
          rec.status = 'error'; rec.err = e.message;
          log('ล้มเหลว ' + rec.id + ': ' + e.message);
        }
        renderRow(rec);
        await sleep(600);
      }
    };
    const workers = [];
    for (let i = 0; i < CONCURRENCY; i++) workers.push(worker());
    await Promise.all(workers);
    running = false;
    log(stopFlag ? 'หยุดแล้ว' : 'เสร็จสิ้น');
    updateButtons();
  }

  /* ====================================================================
   * 5. หน้าจอ (Shadow DOM)
   * ==================================================================== */
  const CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box;font-family:system-ui,-apple-system,"Noto Sans Thai",sans-serif}',
    '.fab{position:fixed;right:12px;bottom:calc(42vh + env(safe-area-inset-bottom,0px));width:58px;height:58px;border-radius:50%;',
    'border:3px solid #fff;background:#c6ff00;color:#000;font-size:28px;font-weight:700;line-height:1;padding:0;',
    'box-shadow:0 0 0 2px #000,0 4px 16px rgba(0,0,0,.55);z-index:2147483647}',
    '.fab:active{transform:scale(.94)}',
    '.panel.open ~ .fab{display:none}',
    '.x{border:0;border-radius:8px;padding:4px 10px;font-size:16px;background:#2a2d33;color:#eee;margin-left:8px}',
    '.panel{position:fixed;left:8px;right:8px;bottom:calc(12px + env(safe-area-inset-bottom,0px));max-height:62vh;display:none;',
    'flex-direction:column;background:#16181c;color:#eee;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.5);z-index:2147483647;overflow:hidden}',
    '.panel.open{display:flex}',
    '.head{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;font-weight:600;border-bottom:1px solid #2a2d33}',
    '.head small{font-weight:400;color:#9aa0a6}',
    '.panel{font-size:14px;line-height:1.4}',
    '.head{font-size:15px}',
    '.head small{font-size:12px}',
    '.bar{display:flex;flex-wrap:wrap;gap:6px;padding:8px 10px;border-bottom:1px solid #2a2d33}',
    'button.b{border:0;border-radius:8px;padding:8px 10px;font-size:13px;background:#2a2d33;color:#eee}',
    'button.b.main{background:#fe2c55;color:#fff}',
    'button.b:disabled{opacity:.45}',
    '.list{flex:1;overflow:auto;padding:4px 8px;min-height:80px}',
    '.row{display:flex;align-items:center;gap:8px;padding:7px 4px;border-bottom:1px solid #22252a;font-size:13px}',
    '.row input{width:18px;height:18px;flex:none}',
    '.row .t{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.row .s{flex:none;font-size:12px;color:#9aa0a6;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.row .s.ok{color:#4cd964}.row .s.err{color:#ff6b6b}',
    '.empty{padding:16px 6px;color:#9aa0a6;font-size:13px;line-height:1.6}',
    '.namebox{display:none;padding:8px 10px;border-bottom:1px solid #2a2d33}',
    '.namebox.open{display:block}',
    '.namebox .tpl{width:100%;padding:8px 10px;border-radius:8px;border:1px solid #3a3e46;background:#101215;color:#eee;font-size:14px}',
    '.namebox .presets{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.namebox .hint{margin-top:6px;font-size:11px;line-height:1.5;color:#9aa0a6;word-break:break-all}',
    '.namebox .hint.prev{color:#c6ff00}',
    '.log{margin:0;padding:6px 10px;height:84px;overflow:auto;font:11px/1.45 ui-monospace,monospace;color:#8a9099;background:#101215;white-space:pre-wrap;border-top:1px solid #2a2d33}'
  ].join('');

  function statusText(rec) {
    switch (rec.status) {
      case 'resolving': return ['กำลังหาลิงก์…', ''];
      case 'downloading': return [rec.pct + '%', ''];
      case 'done': return ['✓ เสร็จ', 'ok'];
      case 'error': return ['✗ ' + rec.err, 'err'];
      default: return ['', ''];
    }
  }

  function renderRow(rec) {
    if (!rec.statusEl) return;
    const st = statusText(rec);
    rec.statusEl.textContent = st[0];
    rec.statusEl.className = 's ' + st[1];
  }

  function updateButtons() {
    if (!ui) return;
    const all = Array.from(items.values());
    const sel = all.filter((r) => r.selected && r.status !== 'done').length;
    ui.btnDl.textContent = 'ดาวน์โหลดที่เลือก (' + sel + ')';
    ui.btnDl.disabled = running || fetching || sel === 0;
    ui.btnStop.disabled = !running;
    ui.btnList.disabled = running || fetching;
    const exp = expectedTotal();
    ui.count.textContent = 'พบ ' + all.length + (exp ? ' / ' + exp : '') + ' คลิป' + (fetching ? ' · กำลังดึง…' : '');
  }

  function render() {
    if (!ui) return;
    const list = sortedItems();
    ui.list.replaceChildren();
    if (!list.length) {
      const d = document.createElement('div');
      d.className = 'empty';
      d.textContent = 'ยังไม่พบรายการ ลองเลื่อนหน้าลงสุด หรือกด "ดึงรายการทั้งหมด"';
      ui.list.append(d);
    }
    list.forEach((rec) => {
      const row = document.createElement('label');
      row.className = 'row';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = rec.selected;
      cb.addEventListener('change', () => { rec.selected = cb.checked; updateButtons(); });
      const t = document.createElement('span');
      t.className = 't';
      const num = Number.isFinite(rec.ep) ? 'ตอน ' + rec.ep + ' · ' : '';
      t.textContent = num + (String(rec.desc || rec.id).split(/[「#]/)[0] || rec.id);
      const s = document.createElement('span');
      rec.statusEl = s;
      row.append(cb, t, s);
      ui.list.append(row);
      renderRow(rec);
    });
    updateButtons();
  }

  function scheduleRender() {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(render, 120);
  }

  function copyLog() {
    const text = logs.join('\n');
    try {
      if (typeof GM_setClipboard === 'function') { GM_setClipboard(text); log('คัดลอก log แล้ว'); return; }
    } catch (_) { /* fall through */ }
    try { navigator.clipboard.writeText(text); log('คัดลอก log แล้ว'); } catch (_) { log('คัดลอกไม่สำเร็จ'); }
  }

  function mountUi() {
    if (ui || !document.body) return;
    const host = document.createElement('div');
    host.id = 'lps-douyin-host';
    const root = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = CSS;

    const fab = document.createElement('button');
    fab.className = 'fab';
    fab.textContent = '⬇';
    fab.setAttribute('aria-label', 'Douyin Batch Downloader');

    const panel = document.createElement('div');
    panel.className = 'panel';

    const head = document.createElement('div');
    head.className = 'head';
    const title = document.createElement('span');
    title.textContent = 'ดาวน์โหลด Douyin';
    const count = document.createElement('small');
    const btnX = document.createElement('button');
    btnX.className = 'x';
    btnX.textContent = '✕';
    btnX.setAttribute('aria-label', 'ปิด');
    btnX.addEventListener('click', () => panel.classList.remove('open'));
    const headRight = document.createElement('span');
    headRight.append(count, btnX);
    head.append(title, headRight);

    const bar = document.createElement('div');
    bar.className = 'bar';
    const mkBtn = (text, cls, fn) => {
      const b = document.createElement('button');
      b.className = 'b' + (cls ? ' ' + cls : '');
      b.textContent = text;
      b.addEventListener('click', fn);
      return b;
    };
    const btnList = mkBtn('ดึงรายการทั้งหมด', '', () => { loadFullList(); });
    const btnAll = mkBtn('เลือกทั้งหมด', '', () => {
      const all = Array.from(items.values());
      const anyOff = all.some((r) => !r.selected);
      all.forEach((r) => { r.selected = anyOff; });
      render();
    });
    const btnDl = mkBtn('ดาวน์โหลดที่เลือก (0)', 'main', runQueue);
    const btnStop = mkBtn('หยุด', '', () => { stopFlag = true; log('กำลังหยุดหลังคลิปปัจจุบัน…'); });
    const btnLog = mkBtn('คัดลอก log', '', copyLog);

    // แผงตั้งรูปแบบชื่อไฟล์
    const nameBox = document.createElement('div');
    nameBox.className = 'namebox';
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'tpl';
    nameInput.value = nameTpl;
    nameInput.setAttribute('spellcheck', 'false');
    nameInput.setAttribute('autocomplete', 'off');
    nameInput.setAttribute('aria-label', 'รูปแบบชื่อไฟล์');
    // กันปุ่มที่พิมพ์ไม่ให้ไปสั่งทางลัดของหน้าเว็บ
    ['keydown', 'keyup', 'keypress'].forEach((t) => nameInput.addEventListener(t, (e) => e.stopPropagation()));
    const namePrev = document.createElement('div');
    namePrev.className = 'hint prev';
    const refreshPrev = () => {
      const rec = sortedItems()[0] || { id: '7000000000000000000', desc: '第1集「ตัวอย่างชื่อตอน」', ep: 1 };
      namePrev.textContent = 'ตัวอย่าง: ' + buildName(nameInput.value || NAME_TPL_DEFAULT, rec, 0);
    };
    const setTpl = (v) => {
      nameTpl = String(v).trim() ? String(v) : NAME_TPL_DEFAULT;
      try { if (typeof GM_setValue === 'function') GM_setValue('douyinNameTpl', nameTpl); } catch (_) { /* ignore */ }
      refreshPrev();
    };
    nameInput.addEventListener('input', () => setTpl(nameInput.value));
    const presets = document.createElement('div');
    presets.className = 'presets';
    NAME_PRESETS.forEach((pr) => {
      presets.append(mkBtn(pr[1], '', () => { nameInput.value = pr[0]; setTpl(pr[0]); }));
    });
    const nameHint = document.createElement('div');
    nameHint.className = 'hint';
    nameHint.textContent = 'ตัวแปร: {mix} ชื่อคอลเลกชัน · {ep} {ep2} {ep3} เลขตอน · {title} ชื่อตอนเต็ม · {name} ชื่อตอนไม่รวม 第X集 · {desc} คำบรรยายเต็ม · {id} รหัสคลิป · {n} ลำดับในรายการ';
    nameBox.append(nameInput, presets, nameHint, namePrev);
    const btnName = mkBtn('ตั้งชื่อไฟล์', '', () => {
      nameBox.classList.toggle('open');
      if (nameBox.classList.contains('open')) { nameInput.value = nameTpl; refreshPrev(); }
    });
    bar.append(btnList, btnAll, btnDl, btnStop, btnName, btnLog);

    const list = document.createElement('div');
    list.className = 'list';
    const logEl = document.createElement('pre');
    logEl.className = 'log';

    panel.append(head, bar, nameBox, list, logEl);
    fab.addEventListener('click', () => {
      panel.classList.toggle('open');
      if (panel.classList.contains('open')) { syncMix(); render(); startAutoWatch(); }
    });

    root.append(style, panel, fab);
    document.body.append(host);
    ui = { root, panel, list, log: logEl, count, btnDl, btnStop, btnList };
    logEl.textContent = logs.slice(-40).join('\n');
    render();
  }

  /* ====================================================================
   * 6. เริ่มทำงาน
   * ==================================================================== */
  function togglePanel() {
    mountUi();
    if (!ui) return;
    ui.panel.classList.toggle('open');
    if (ui.panel.classList.contains('open')) { syncMix(); render(); startAutoWatch(); }
  }

  if (typeof GM_registerMenuCommand === 'function') {
    try { GM_registerMenuCommand('⬇ แผงดาวน์โหลด Douyin (เปิด/ปิด)', togglePanel); } catch (_) { /* ignore */ }
  }

  function boot() {
    scanInlineScripts();
    mountUi();
    log('พร้อมใช้งาน · ' + location.pathname);
    // หน้าเว็บ Douyin เป็น SPA ที่สลับหน้าโดยไม่โหลดใหม่ จึงตรวจ URL เป็นระยะเพื่อล้างรายการเมื่อสลับคอลเลกชัน
    setInterval(() => { syncMix(); }, 1000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
