/* PostTrace — Browser-local storage for saved watchlist, search history, and visited markers. */
(function (root) {
  'use strict';

  var KEYS = {
    WATCHLIST: 'posttrace_watchlist_v1',
    HISTORY: 'posttrace_history_v1',
    VISITED: 'posttrace_visited_v1'
  };

  var MAX_HISTORY = 250;

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getWatchlist() {
    var list = readJson(KEYS.WATCHLIST, []);
    return Array.isArray(list) ? list : [];
  }

  function addToWatchlist(keyword) {
    var clean = String(keyword || '').trim().replace(/\s+/g, ' ').slice(0, 300);
    if (!clean) return { ok: false, reason: 'empty', items: getWatchlist() };
    var items = getWatchlist();
    var exists = items.some(function (item) {
      return item.q.toLowerCase() === clean.toLowerCase();
    });
    if (exists) return { ok: true, already: true, items: items };
    items.unshift({
      id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      q: clean,
      addedAt: Date.now()
    });
    writeJson(KEYS.WATCHLIST, items);
    return { ok: true, already: false, items: items };
  }

  function removeFromWatchlist(id) {
    var items = getWatchlist().filter(function (item) { return item.id !== id; });
    writeJson(KEYS.WATCHLIST, items);
    return items;
  }

  function clearWatchlist() {
    writeJson(KEYS.WATCHLIST, []);
    return [];
  }

  function getHistory() {
    var list = readJson(KEYS.HISTORY, []);
    return Array.isArray(list) ? list : [];
  }

  function addHistory(entry) {
    if (!entry || !entry.q || !entry.url) return getHistory();
    var items = getHistory();
    var last = items[0];
    if (last && last.q === entry.q && last.platformId === entry.platformId && last.preset === entry.preset && (Date.now() - last.ts) < 3000) {
      return items;
    }
    items.unshift({
      id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5),
      ts: Date.now(),
      q: entry.q,
      platformId: entry.platformId,
      platformName: entry.platformName,
      preset: entry.preset,
      url: entry.url
    });
    if (items.length > MAX_HISTORY) items = items.slice(0, MAX_HISTORY);
    writeJson(KEYS.HISTORY, items);
    return items;
  }

  function clearHistory() {
    writeJson(KEYS.HISTORY, []);
    return [];
  }

  function historyToCsv(items) {
    var escapeCell = function (val) {
      var s = String(val == null ? '' : val);
      if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
      return s;
    };
    var lines = ['timestamp_iso,keyword,platform,filter,url'];
    items.forEach(function (r) {
      lines.push([
        escapeCell(new Date(r.ts).toISOString()),
        escapeCell(r.q),
        escapeCell(r.platformName || r.platformId),
        escapeCell(r.preset),
        escapeCell(r.url)
      ].join(','));
    });
    return lines.join('\r\n');
  }

  function getVisitedForQuery(normLower) {
    if (!normLower) return {};
    var state = readJson(KEYS.VISITED, { q: '', map: {} });
    if (state.q !== normLower) return {};
    return state.map || {};
  }

  function markVisitedForQuery(normLower, key) {
    if (!normLower || !key) return {};
    var current = getVisitedForQuery(normLower);
    current[key] = true;
    writeJson(KEYS.VISITED, { q: normLower, map: current });
    return current;
  }

  function clearVisited() {
    writeJson(KEYS.VISITED, { q: '', map: {} });
  }

  root.PostTraceStorage = {
    getWatchlist: getWatchlist,
    addToWatchlist: addToWatchlist,
    removeFromWatchlist: removeFromWatchlist,
    clearWatchlist: clearWatchlist,
    getHistory: getHistory,
    addHistory: addHistory,
    clearHistory: clearHistory,
    historyToCsv: historyToCsv,
    getVisitedForQuery: getVisitedForQuery,
    markVisitedForQuery: markVisitedForQuery,
    clearVisited: clearVisited
  };
})(typeof window !== 'undefined' ? window : globalThis);
