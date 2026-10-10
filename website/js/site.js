/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
 *
 * @author Daniel Pohl
 * @license EUPL-1.2
 */
/* HNOSS / MOSTVALUE — site script
 * Core UI (stars, nav, burger, reveal) + local-only analytics + debug panel.
 *
 * Analytics: privacy-friendly, no network calls, no cookies. Page views,
 *   section engagement and error counts are stored in localStorage
 *   (max 50 sessions). Read via console: HnossAnalytics.data()
 *
 * Debug panel: enable with ?debug=1 or #debug (or localStorage hnoss_debug=1).
 *   Captures console output, runtime errors and analytics data.
 */
'use strict';

/* ================= analytics (local-only) ================= */
var HnossAnalytics = (function () {
  var STORAGE_KEY = 'hnoss_analytics_v1';
  var MAX_SESSIONS = 50;

  var session = {
    page: location.pathname.split('/').pop() || 'index.html',
    lang: document.documentElement.lang || 'en',
    startedAt: Date.now(),
    sections: {},
    errors: 0
  };

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : null;
      if (data && typeof data.views === 'number' && Array.isArray(data.sessions)) {
        return data;
      }
    } catch {
      /* corrupted storage — start fresh */
    }
    return { views: 0, sessions: [] };
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* storage unavailable (private mode) — analytics degrades silently */
    }
  }

  function trackSection(id) {
    if (!session.sections[id]) {
      session.sections[id] = Date.now() - session.startedAt;
    }
  }

  function countError() {
    session.errors += 1;
  }

  function end() {
    var data = load();
    data.views += 1;
    data.sessions.push({
      t: new Date().toISOString(),
      page: session.page,
      lang: session.lang,
      ms: Date.now() - session.startedAt,
      sections: session.sections,
      errors: session.errors
    });
    if (data.sessions.length > MAX_SESSIONS) {
      data.sessions = data.sessions.slice(-MAX_SESSIONS);
    }
    save(data);
    return data;
  }

  window.addEventListener('pagehide', end);

  return {
    session: session,
    trackSection: trackSection,
    countError: countError,
    end: end,
    data: load
  };
})();

/* ================= core UI ================= */

/* stars */
(function initStars() {
  var c = document.getElementById('stars');
  if (!c) return;
  for (var i = 0; i < 42; i++) {
    var s = document.createElement('div');
    s.className = 'star';
    s.style.left = (Math.random() * 100) + '%';
    s.style.top = (Math.random() * 100) + '%';
    s.style.animationDelay = (Math.random() * 4) + 's';
    s.style.animationDuration = (3 + Math.random() * 4) + 's';
    var sc = 0.5 + Math.random() * 1.2;
    s.style.transform = 'scale(' + sc + ')';
    c.appendChild(s);
  }
})();

/* nav scroll */
(function initNav() {
  var nav = document.getElementById('nav');
  if (!nav) return;
  window.addEventListener('scroll', function () {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  });
})();

/* burger */
(function initBurger() {
  var burger = document.getElementById('burger');
  var links = document.getElementById('navLinks');
  if (!burger || !links) return;
  burger.addEventListener('click', function () {
    links.classList.toggle('open');
  });
  links.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') links.classList.remove('open');
  });
})();

/* reveal + section tracking */
(function initReveal() {
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add('visible');
        io.unobserve(en.target);
        var section = en.target.closest('section[id]');
        if (section) {
          HnossAnalytics.trackSection(section.id);
        }
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(function (el) {
    io.observe(el);
  });
})();

/* ================= debug panel ================= */
window.HnossDebug = (function () {
  var enabled =
    /[?&]debug=1\b/.test(location.search) ||
    /(^|[#&])debug\b/.test(location.hash) ||
    localStorage.getItem('hnoss_debug') === '1';
  if (!enabled) return { enabled: false };

  var logs = [];
  var MAX_LOGS = 200;
  var panel = null;
  var body = null;

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function render() {
    if (!body) return;
    var a = HnossAnalytics.data();
    var head =
      '<div class="hd-meta">page: ' + HnossAnalytics.session.page +
      ' &middot; lang: ' + HnossAnalytics.session.lang +
      ' &middot; views: ' + a.views +
      ' &middot; errors: ' + HnossAnalytics.session.errors + '</div>';
    var rows = logs.map(function (l) {
      return '<div class="hd-line hd-' + l.kind + '"><span class="hd-t">' +
        l.t + '</span> ' + escapeHtml(l.text) + '</div>';
    }).join('');
    body.innerHTML = head + (rows || '<div class="hd-line hd-info">no log output yet</div>');
    body.scrollTop = body.scrollHeight;
  }

  function push(kind, args) {
    var text = Array.prototype.map.call(args, function (a) {
      if (typeof a === 'object' && a !== null) {
        try {
          return JSON.stringify(a);
        } catch {
          return String(a);
        }
      }
      return String(a);
    }).join(' ');
    logs.push({ t: new Date().toISOString().slice(11, 23), kind: kind, text: text });
    if (logs.length > MAX_LOGS) logs.shift();
    render();
  }

  ['log', 'info', 'warn', 'error'].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      push(level, arguments);
      if (original) original.apply(console, arguments);
    };
  });

  window.addEventListener('error', function (e) {
    HnossAnalytics.countError();
    push('error', [e.message + ' (' + (e.filename || 'inline') + ':' + (e.lineno || '?') + ')']);
  });

  window.addEventListener('unhandledrejection', function (e) {
    HnossAnalytics.countError();
    var reason = e.reason;
    var msg = reason && reason.message ? reason.message : String(reason);
    push('error', ['unhandledrejection: ' + msg]);
  });

  function build() {
    panel = document.createElement('div');
    panel.id = 'hnoss-debug';
    panel.innerHTML =
      '<div class="hd-head">' +
      '<span class="hd-title">HNOSS DEBUG</span>' +
      '<span class="hd-actions">' +
      '<button type="button" data-act="clear">clear</button>' +
      '<button type="button" data-act="copy">copy</button>' +
      '<button type="button" data-act="persist">pin</button>' +
      '<button type="button" data-act="close">close</button>' +
      '</span></div>' +
      '<div class="hd-body"></div>';
    body = panel.querySelector('.hd-body');
    document.body.appendChild(panel);

    panel.querySelector('[data-act="clear"]').addEventListener('click', function () {
      logs = [];
      render();
    });
    panel.querySelector('[data-act="copy"]').addEventListener('click', function () {
      var text = JSON.stringify(
        { logs: logs, analytics: HnossAnalytics.data() },
        null,
        2
      );
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
      }
    });
    panel.querySelector('[data-act="persist"]').addEventListener('click', function () {
      try {
        localStorage.setItem('hnoss_debug', '1');
      } catch {
        /* ignore */
      }
    });
    panel.querySelector('[data-act="close"]').addEventListener('click', function () {
      if (panel) panel.remove();
    });
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }

  return { enabled: true, logs: function () { return logs.slice(); } };
})();
