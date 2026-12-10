/* PostTrace — Pure client-side query & URL builders for the supported platforms. */
(function (root) {
  'use strict';

  var MASTODON_INSTANCES = [
    'mastodon.social',
    'mastodon.online',
    'mstdn.social',
    'mas.to',
    'mastodon.world',
    'infosec.exchange',
    'journa.host',
    'mastodon.nl'
  ];

  var PLATFORM_EARLIEST = {
    facebook: '2004-02-04',
    x: '2006-03-21',
    bluesky: '2023-02-01'
  };

  var PLATFORMS = [
    {
      id: 'facebook',
      name: 'Facebook',
      tier: 'exact',
      tierLabel: 'Exact date + Graph',
      deep: true,
      color: '#0866FF',
      presets: [
        { id: 'today', label: 'Today' },
        { id: 'yesterday', label: 'Yesterday' },
        { id: 'week', label: 'Past week' },
        { id: 'all', label: 'All' }
      ]
    },
    {
      id: 'x',
      name: 'X (Twitter)',
      tier: 'exact',
      tierLabel: 'Exact date operators',
      deep: true,
      color: '#000000',
      presets: [
        { id: 'today', label: 'Today' },
        { id: 'yesterday', label: 'Yesterday' },
        { id: 'all', label: 'All' }
      ]
    },
    {
      id: 'bluesky',
      name: 'Bluesky',
      tier: 'exact',
      tierLabel: 'Exact date operators',
      deep: true,
      color: '#1185FE',
      presets: [
        { id: 'today', label: 'Today' },
        { id: 'yesterday', label: 'Yesterday' },
        { id: 'all', label: 'All' }
      ]
    },
    {
      id: 'threads',
      name: 'Threads',
      tier: 'plain',
      tierLabel: 'Undated search',
      color: '#000000',
      presets: [{ id: 'search', label: 'Search' }]
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      tier: 'rolling',
      tierLabel: 'Rolling window',
      color: '#0A66C2',
      presets: [
        { id: '24h', label: 'Past 24h' },
        { id: 'week', label: 'Past week' },
        { id: 'all', label: 'All' }
      ]
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      tier: 'plain',
      tierLabel: 'Undated search',
      color: '#000000',
      presets: [{ id: 'search', label: 'Search' }]
    },
    {
      id: 'instagram',
      name: 'Instagram',
      tier: 'index',
      tierLabel: 'Google index',
      viaIndex: true,
      color: 'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285aeb 90%)',
      presets: [{ id: 'google', label: 'Search via Google', dork: true }]
    },
    {
      id: 'reddit',
      name: 'Reddit',
      tier: 'rolling',
      tierLabel: 'Rolling window',
      color: '#FF4500',
      presets: [
        { id: '24h', label: 'Past 24h' },
        { id: 'week', label: 'Past week' },
        { id: 'all', label: 'All' }
      ]
    },
    {
      id: 'youtube',
      name: 'YouTube',
      tier: 'rolling',
      tierLabel: 'Upload date filter',
      color: '#FF0000',
      presets: [
        { id: '24h', label: 'Today' },
        { id: 'week', label: 'This week' },
        { id: 'month', label: 'This month' },
        { id: 'year', label: 'This year' },
        { id: 'all', label: 'All' }
      ]
    },
    {
      id: 'telegram',
      name: 'Telegram',
      tier: 'index',
      tierLabel: 'Google index',
      viaIndex: true,
      color: '#26A5E4',
      presets: [
        { id: '24h', label: 'Past 24h via Google', dork: true },
        { id: 'week', label: 'Past week via Google', dork: true },
        { id: 'all', label: 'All via Google', dork: true }
      ]
    },
    {
      id: 'googlenews',
      name: 'Google News',
      tier: 'rolling',
      tierLabel: 'Rolling window',
      color: '#174EA6',
      presets: [
        { id: '24h', label: 'Past 24h' },
        { id: 'week', label: 'Past week' },
        { id: 'all', label: 'All' }
      ]
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp Channels',
      tier: 'index',
      tierLabel: 'DuckDuckGo index',
      viaIndex: true,
      color: '#25D366',
      presets: [{ id: 'search', label: 'Search via DuckDuckGo', dork: true }]
    }
  ];

  function normalizeQuery(q) {
    return String(q == null ? '' : q).trim().replace(/\s+/g, ' ').slice(0, 300);
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatIso(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function localDay(dateObj) {
    return formatIso(dateObj || new Date());
  }

  function parseIsoDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return null;
    var y = Number(m[1]), mo = Number(m[2]), da = Number(m[3]);
    var d = new Date(y, mo - 1, da);
    if (d.getFullYear() !== y || d.getMonth() !== mo - 1 || d.getDate() !== da) return null;
    return d;
  }

  function addDays(iso, delta) {
    var d = parseIsoDate(iso);
    if (!d) return '';
    d.setDate(d.getDate() + delta);
    return formatIso(d);
  }

  function daysBetween(aIso, bIso) {
    var a = parseIsoDate(aIso), b = parseIsoDate(bIso);
    if (!a || !b) return 0;
    return Math.round((b - a) / 86400000);
  }

  function unpaddedParts(iso) {
    var d = parseIsoDate(iso);
    if (!d) return null;
    var y = String(d.getFullYear());
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    return {
      year: y,
      ym: y + '-' + m,
      ymd: y + '-' + m + '-' + day
    };
  }

  function toBase64Utf8(str) {
    if (typeof TextEncoder !== 'undefined') {
      var bytes = new TextEncoder().encode(str);
      var bin = '';
      for (var i = 0; i < bytes.length; i++) {
        bin += String.fromCharCode(bytes[i]);
      }
      return btoa(bin);
    }
    return btoa(unescape(encodeURIComponent(str)));
  }

  function cleanDigits(val) {
    return String(val == null ? '' : val).replace(/\D/g, '');
  }

  function wrapExact(q) {
    var trimmed = normalizeQuery(q);
    if (!trimmed) return '';
    if (trimmed.length >= 2 && trimmed.charAt(0) === '"' && trimmed.charAt(trimmed.length - 1) === '"') {
      return trimmed;
    }
    return '"' + trimmed + '"';
  }

  function buildFacebookFilters(opts, refDay) {
    var kind = opts.kind || 'posts';
    var filters = {};
    var from = opts.from || '';
    var to = opts.to || '';

    if (from && !to) to = refDay;
    if (to && !from) from = PLATFORM_EARLIEST.facebook;

    if ((kind === 'posts' || kind === 'photos') && from && to) {
      var fp = unpaddedParts(from);
      var tp = unpaddedParts(to);
      if (fp && tp) {
        filters['rp_creation_time:0'] = JSON.stringify({
          name: 'creation_time',
          args: JSON.stringify({
            start_year: fp.year,
            start_month: fp.ym,
            end_year: tp.year,
            end_month: tp.ym,
            start_day: fp.ymd,
            end_day: tp.ymd
          })
        });
      }
    }

    if (kind === 'events' && from && to) {
      var ef = unpaddedParts(from);
      var et = unpaddedParts(to);
      if (ef && et) {
        filters['rp_events_date:0'] = JSON.stringify({
          name: 'filter_events_date',
          args: ef.ymd + '~' + et.ymd
        });
      }
    }

    var loc = cleanDigits(opts.loc);
    if (loc) {
      if (kind === 'events') {
        filters['rp_events_location:0'] = JSON.stringify({ name: 'filter_events_location', args: loc });
      } else if (kind === 'posts' || kind === 'photos' || kind === 'videos') {
        filters['rp_location:0'] = JSON.stringify({ name: 'location', args: loc });
      }
    }

    var author = cleanDigits(opts.author);
    if (kind === 'posts' || kind === 'photos') {
      if (author) {
        filters['rp_author:0'] = JSON.stringify({ name: 'author', args: author });
      } else if (kind === 'posts' && opts.publicOnly) {
        filters['rp_author:0'] = JSON.stringify({ name: 'merged_public_posts', args: '' });
      }
    }

    var group = cleanDigits(opts.group);
    if (kind === 'posts' && group) {
      filters['rp_group:0'] = JSON.stringify({ name: 'group_posts', args: group });
    }

    if (kind === 'posts' && opts.recent) {
      filters['rp_chrono_sort:0'] = JSON.stringify({ name: 'chronosort', args: '' });
    }

    if (kind === 'people') {
      var city = cleanDigits(opts.city);
      var school = cleanDigits(opts.school);
      var employer = cleanDigits(opts.employer);
      var friends = cleanDigits(opts.friends);
      if (city) filters['city:0'] = JSON.stringify({ name: 'users_location', args: city });
      if (school) filters['school:0'] = JSON.stringify({ name: 'users_school', args: school });
      if (employer) filters['employer:0'] = JSON.stringify({ name: 'users_employer', args: employer });
      if (friends) filters['friends:0'] = JSON.stringify({ name: 'users_friends_of_people', args: friends });
    }

    if (kind === 'videos' && opts.vsrc) {
      var vmap = { live: 'videos_live', episode: 'videos_episode', feed: 'videos_feed' };
      if (vmap[opts.vsrc]) {
        filters['videos_source:0'] = JSON.stringify({ name: vmap[opts.vsrc], args: '' });
      }
    }

    if (kind === 'pages') {
      if (opts.verified) filters['verified:0'] = JSON.stringify({ name: 'pages_verified', args: '' });
      var cat = cleanDigits(opts.category);
      if (cat) filters['category:0'] = JSON.stringify({ name: 'pages_category', args: cat });
    }

    return Object.keys(filters).length ? toBase64Utf8(JSON.stringify(filters)) : '';
  }

  function buildFacebookUrl(query, preset, opts, refDay) {
    var options = Object.assign({}, opts || {});
    var kind = options.kind || 'posts';
    if (preset === 'today') {
      options.from = refDay;
      options.to = refDay;
    } else if (preset === 'yesterday') {
      var yest = addDays(refDay, -1);
      options.from = yest;
      options.to = yest;
    } else if (preset === 'week') {
      options.from = addDays(refDay, -6);
      options.to = refDay;
    }
    var params = new URLSearchParams({ q: query });
    if (preset !== 'all') {
      var b64 = buildFacebookFilters(options, refDay);
      if (b64) params.set('filters', b64);
    }
    var allowedKinds = ['posts', 'people', 'photos', 'videos', 'pages', 'places', 'events', 'groups'];
    var safeKind = allowedKinds.indexOf(kind) >= 0 ? kind : 'posts';
    return 'https://www.facebook.com/search/' + safeKind + '/?' + params.toString();
  }

  function buildXOrBlueskyUrl(platform, query, preset, opts, refDay) {
    var options = Object.assign({}, opts || {});
    var tokens = [options.exact ? wrapExact(query) : query];

    if (preset === 'today') {
      options.from = refDay;
      options.to = refDay;
    } else if (preset === 'yesterday') {
      var yest = addDays(refDay, -1);
      options.from = yest;
      options.to = yest;
    } else if (preset === 'all') {
      options.from = '';
      options.to = '';
    }

    var acct = String(options.acct || '').trim().replace(/^@+/, '');
    if (acct) tokens.push('from:' + acct);

    if (platform === 'x') {
      var reply = String(options.reply || '').trim().replace(/^@+/, '');
      if (reply) tokens.push('to:' + reply);
      var mentX = String(options.ment || '').trim().replace(/^@+/, '');
      if (mentX) tokens.push('@' + mentX);
    } else {
      var mentB = String(options.ment || '').trim().replace(/^@+/, '');
      if (mentB) tokens.push('mentions:' + mentB);
    }

    if (options.lang) tokens.push('lang:' + String(options.lang).trim());

    if (platform === 'x') {
      var likes = Number(options.likes);
      if (likes > 0) tokens.push('min_faves:' + Math.floor(likes));
      if (options.media) tokens.push('filter:' + options.media);
      if (options.noreplies) tokens.push('-filter:replies');
    }

    if (options.minus) {
      String(options.minus)
        .trim()
        .split(/\s+/)
        .forEach(function (w) {
          var cleaned = w.replace(/^-+/, '');
          if (cleaned) tokens.push('-' + cleaned);
        });
    }

    if (options.from) tokens.push('since:' + options.from);
    if (options.to) {
      var nextDay = addDays(options.to, 1);
      if (nextDay) tokens.push('until:' + nextDay);
    }

    var qStr = tokens.join(' ');
    if (platform === 'x') {
      return 'https://x.com/search?' + new URLSearchParams({ q: qStr, src: 'typed_query', f: 'live' }).toString();
    }
    return 'https://bsky.app/search?' + new URLSearchParams({ q: qStr }).toString();
  }

  function buildUrl(platformId, query, preset, opts, refDate) {
    var q = normalizeQuery(query);
    if (!q) return '';
    var refDay = refDate || localDay();

    switch (platformId) {
      case 'facebook':
        return buildFacebookUrl(q, preset || 'all', opts, refDay);

      case 'x':
      case 'bluesky':
        return buildXOrBlueskyUrl(platformId, q, preset || 'all', opts, refDay);

      case 'threads':
        return 'https://www.threads.com/search?' + new URLSearchParams({ q: q, serp_type: 'default' }).toString();

      case 'linkedin': {
        var lp = new URLSearchParams({ keywords: q });
        if (preset === '24h') {
          lp.set('datePosted', '"past-24h"');
          lp.set('sortBy', '"date_posted"');
        } else if (preset === 'week') {
          lp.set('datePosted', '"past-week"');
          lp.set('sortBy', '"date_posted"');
        }
        return 'https://www.linkedin.com/search/results/content/?' + lp.toString();
      }

      case 'tiktok':
        return 'https://www.tiktok.com/search?' + new URLSearchParams({ q: q }).toString();

      case 'instagram':
        return 'https://www.google.com/search?' + new URLSearchParams({ q: 'site:instagram.com ' + q }).toString();

      case 'pinterest':
        return 'https://www.pinterest.com/search/pins/?' + new URLSearchParams({ q: q }).toString();

      case 'reddit': {
        var rp = new URLSearchParams({ q: q, type: 'posts' });
        if (preset === '24h') {
          rp.set('sort', 'new');
          rp.set('t', 'day');
        } else if (preset === 'week') {
          rp.set('sort', 'new');
          rp.set('t', 'week');
        }
        return 'https://www.reddit.com/search/?' + rp.toString();
      }

      case 'youtube': {
        var yp = new URLSearchParams({ search_query: q });
        var spMap = {
          '24h': 'EgIIAg==',
          week: 'EgIIAw==',
          month: 'EgIIBA==',
          year: 'EgIIBQ=='
        };
        if (spMap[preset]) yp.set('sp', spMap[preset]);
        return 'https://www.youtube.com/results?' + yp.toString();
      }

      case 'telegram': {
        var tp = new URLSearchParams({ q: 'site:t.me ' + q });
        if (preset === '24h') tp.set('tbs', 'qdr:d');
        else if (preset === 'week') tp.set('tbs', 'qdr:w');
        return 'https://www.google.com/search?' + tp.toString();
      }

      case 'mastodon': {
        var mSites = MASTODON_INSTANCES.map(function (d) { return 'site:' + d; }).join(' OR ');
        var mp = new URLSearchParams({ q: q + ' (' + mSites + ')' });
        if (preset === '24h') mp.set('tbs', 'qdr:d');
        else if (preset === 'week') mp.set('tbs', 'qdr:w');
        return 'https://www.google.com/search?' + mp.toString();
      }

      case 'googlenews': {
        var gp = new URLSearchParams({ q: q, tbm: 'nws' });
        if (preset === '24h') gp.set('tbs', 'qdr:d');
        else if (preset === 'week') gp.set('tbs', 'qdr:w');
        return 'https://www.google.com/search?' + gp.toString();
      }

      case 'rumble': {
        var rbp = new URLSearchParams({ q: q });
        if (preset === 'today') rbp.set('date', 'today');
        else if (preset === 'week') rbp.set('date', 'this-week');
        return 'https://rumble.com/search/video?' + rbp.toString();
      }

      case 'truthsocial':
        return 'https://truthsocial.com/search?' + new URLSearchParams({ q: q }).toString();

      case 'vk':
        return 'https://vk.com/search/statuses?' + new URLSearchParams({ q: q }).toString();

      case 'weibo':
        return 'https://s.weibo.com/weibo?' + new URLSearchParams({ q: q }).toString();

      case 'tumblr':
        return 'https://www.tumblr.com/search/' + encodeURIComponent(q) + '/recent';

      case 'twitch':
        return 'https://www.twitch.tv/search?' + new URLSearchParams({ term: q }).toString();

      case 'quora':
        return 'https://www.quora.com/search?' + new URLSearchParams({ q: q }).toString();

      case 'substack':
        return 'https://substack.com/search/' + encodeURIComponent(q) + '?searching=all_posts';

      case 'whatsapp':
        return 'https://duckduckgo.com/?' + new URLSearchParams({ q: q + ' site:whatsapp.com/channel' }).toString();

      default:
        return '';
    }
  }

  function extractFacebookIdFromUrl(rawInput) {
    var input = String(rawInput || '').trim();
    if (!input) return { status: 'empty' };
    if (/^\d{3,}$/.test(input)) {
      return { status: 'id', id: input, source: 'Numeric ID entered directly' };
    }
    var url;
    try {
      url = new URL(/^https?:\/\//i.test(input) ? input : 'https://' + input);
    } catch (e) {
      return { status: 'invalid', message: 'Enter a valid Facebook link or numeric ID.' };
    }
    if (!/facebook\.com$/i.test(url.hostname) && !/\.facebook\.com$/i.test(url.hostname) && url.hostname !== 'fb.com') {
      return { status: 'invalid', message: 'Link does not appear to be a facebook.com URL.' };
    }

    var idParam = url.searchParams.get('id');
    if (idParam && /^\d+$/.test(idParam)) {
      return { status: 'id', id: idParam, source: 'Extracted from ?id= query parameter' };
    }
    var groupMatch = url.pathname.match(/\/groups\/(\d{4,})/);
    if (groupMatch) {
      return { status: 'id', id: groupMatch[1], source: 'Extracted from /groups/ path' };
    }
    var eventMatch = url.pathname.match(/\/events\/(\d{4,})/);
    if (eventMatch) {
      return { status: 'id', id: eventMatch[1], source: 'Extracted from /events/ path' };
    }
    var peopleMatch = url.pathname.match(/\/people\/[^/]+\/(\d{4,})/);
    if (peopleMatch) {
      return { status: 'id', id: peopleMatch[1], source: 'Extracted from /people/ path' };
    }
    var pagesMatch = url.pathname.match(/\/pages\/[^/]+\/(\d{4,})/);
    if (pagesMatch) {
      return { status: 'id', id: pagesMatch[1], source: 'Extracted from /pages/ path' };
    }
    var slug = url.pathname.replace(/^\/+|\/+$/g, '').split('/')[0] || '';
    return {
      status: 'vanity',
      slug: slug,
      url: url.toString()
    };
  }

  function morningCheckLinks(keyword, refDate) {
    var day = refDate || localDay();
    return PLATFORMS.map(function (p) {
      var preset = p.presets[0].id;
      if (p.id === 'facebook' || p.id === 'x' || p.id === 'bluesky') preset = 'yesterday';
      else if (p.id === 'rumble') preset = 'today';
      var presetObj = p.presets.find(function (pr) { return pr.id === preset; }) || p.presets[0];
      return {
        platformId: p.id,
        platformName: p.name,
        presetLabel: presetObj.label,
        url: buildUrl(p.id, keyword, preset, {}, day)
      };
    });
  }

  root.PostTraceBuilders = {
    PLATFORMS: PLATFORMS,
    PLATFORM_EARLIEST: PLATFORM_EARLIEST,
    MASTODON_INSTANCES: MASTODON_INSTANCES,
    normalizeQuery: normalizeQuery,
    localDay: localDay,
    parseIsoDate: parseIsoDate,
    addDays: addDays,
    daysBetween: daysBetween,
    cleanDigits: cleanDigits,
    buildFacebookFilters: buildFacebookFilters,
    buildUrl: buildUrl,
    extractFacebookIdFromUrl: extractFacebookIdFromUrl,
    morningCheckLinks: morningCheckLinks
  };
})(typeof window !== 'undefined' ? window : globalThis);
