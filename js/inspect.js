/* PostTrace: Date & views page. Runs entirely in the browser, no proxy.
   - TikTok and Instagram upload times: decoded from the link itself.
   - TikTok views: tikwm.com public API (readable from any site).
   - YouTube upload time + views: YouTube Data API v3 with a browser API key.
     Without a key, title comes from YouTube oEmbed and an approximate view
     count from returnyoutubedislikeapi.com.
   - Pinterest title, accounts and saves: Pinterest's public widget API. It has
     no date, and browsers cannot read pin pages from another site, so the date
     comes from a small helper (config: pinterestHelper). If the helper is not
     set or fails, the page offers a bookmark to run on the pin itself, which
     returns here with #pin=<id>&t=<unix seconds>&r=<1 if repin>. */
(function () {
  'use strict';

  var TZ = 'Asia/Dhaka';
  var IG_EPOCH = 1314220021721n;
  var IG_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  var STORE_KEY = 'posttrace.checks.v1';
  var ICONS = {"pinterest": "M12 0C5.4 0 0 5.4 0 12c0 5.1 3.2 9.4 7.6 11.2-.1-.9-.2-2.4 0-3.4.2-.9 1.4-6 1.4-6s-.4-.7-.4-1.8c0-1.7 1-2.9 2.2-2.9 1 0 1.5.8 1.5 1.7 0 1-.7 2.6-1 4-.3 1.2.6 2.2 1.8 2.2 2.1 0 3.8-2.2 3.8-5.5 0-2.9-2.1-4.9-5-4.9-3.4 0-5.4 2.6-5.4 5.2 0 1 .4 2.1.9 2.7.1.1.1.2.1.3-.1.4-.3 1.2-.3 1.4-.1.2-.2.3-.4.2-1.5-.7-2.4-2.9-2.4-4.6 0-3.8 2.7-7.3 7.9-7.3 4.2 0 7.4 3 7.4 6.9 0 4.1-2.6 7.5-6.2 7.5-1.2 0-2.4-.6-2.8-1.4l-.7 2.8c-.3 1-1 2.4-1.5 3.1 1.1.3 2.3.5 3.6.5 6.6 0 12-5.4 12-12S18.6 0 12 0Z", "tiktok": "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z", "youtube": "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z", "instagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"};
  var PLATFORM = {
    tiktok: { name: 'TikTok', bg: '#000000' },
    youtube: { name: 'YouTube', bg: '#FF0000' },
    pinterest: { name: 'Pinterest', bg: '#E60023' },
    instagram: { name: 'Instagram', bg: 'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285aeb 90%)' }
  };

  var NOUN = { tiktok: 'video', youtube: 'video', instagram: 'post', pinterest: 'pin' };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function logo(p) {
    return '<span class="plogo" style="--pcolor:' + PLATFORM[p].bg + '" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="' + ICONS[p] + '"/></svg></span>';
  }

  /* ---------------- Time formatting (Bangladesh) ---------------- */
  var fmtDate = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  var fmtTime = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
  var fmtShort = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' });
  var fmtShortTime = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit', hour12: true });

  function bdOffset(ms) {
    try {
      var part = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'shortOffset' })
        .formatToParts(new Date(ms)).find(function (p) { return p.type === 'timeZoneName'; });
      return part ? part.value.replace('GMT', 'UTC') : 'UTC+6';
    } catch (e) {
      return 'UTC+6';
    }
  }
  function utcString(ms, withTime) {
    var iso = new Date(ms).toISOString();
    return withTime ? iso.slice(0, 10) + ' ' + iso.slice(11, 19) + ' UTC' : iso.slice(0, 10);
  }
  function ago(ms) {
    var diff = Date.now() - ms;
    if (diff < 0) return 'in the future';
    var s = Math.floor(diff / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60), d = Math.floor(h / 24);
    if (s < 60) return 'just now';
    if (m < 60) return m + (m === 1 ? ' minute' : ' minutes') + ' ago';
    if (h < 24) return h + (h === 1 ? ' hour' : ' hours') + ' ago';
    if (d < 31) return d + (d === 1 ? ' day' : ' days') + ' ago';
    var mo = Math.floor(d / 30.44), y = Math.floor(mo / 12), rm = mo % 12;
    if (y < 1) return mo + (mo === 1 ? ' month' : ' months') + ' ago';
    return y + (y === 1 ? ' year' : ' years') + (rm ? ', ' + rm + (rm === 1 ? ' month' : ' months') : '') + ' ago';
  }
  function compact(n) {
    if (n == null) return '';
    if (n < 1000) return String(n);
    var units = [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
    for (var i = 0; i < units.length; i++) {
      if (n >= units[i][0]) {
        var v = n / units[i][0];
        return (v >= 100 ? Math.round(v) : Math.round(v * 10) / 10) + units[i][1];
      }
    }
    return String(n);
  }
  function full(n) { return n == null ? '' : Number(n).toLocaleString('en-US'); }

  /* ---------------- Link parsing ---------------- */
  function detect(raw) {
    var s = String(raw || '').trim();
    if (!s) return { error: 'Paste a TikTok, YouTube, Instagram or Pinterest link first.' };
    if (!/^https?:\/\//i.test(s) && /^(www\.|m\.|vm\.|vt\.|[a-z]{2}\.)?(tiktok|youtube|youtu|instagram|instagr|pinterest|pin)\./i.test(s)) s = 'https://' + s;

    if (/^\d{17,21}$/.test(s)) return { platform: 'tiktok', id: s, url: '' };
    if (/^[A-Za-z0-9_-]{11}$/.test(s) && /[A-Z]/.test(s) && /[a-z]/.test(s) && !/^\d+$/.test(s)) {
      return { error: 'That looks like a bare ID. Paste the full link so PostTrace knows which platform it is from.' };
    }

    var u;
    try { u = new URL(s); } catch (e) { return { error: 'That does not look like a link. Copy the full address of the post and paste it here.' }; }
    var host = u.hostname.toLowerCase().replace(/^www\./, '');

    if (/(^|\.)tiktok\.com$/.test(host)) {
      var tm = u.pathname.match(/\/(?:video|photo|v)\/(\d{15,21})/) || u.search.match(/[?&](?:item_id|share_item_id)=(\d{15,21})/);
      if (tm) return { platform: 'tiktok', id: tm[1], url: u.origin + u.pathname };
      if (host === 'vm.tiktok.com' || host === 'vt.tiktok.com' || /^\/t\//.test(u.pathname)) {
        return { platform: 'tiktok', id: '', url: u.toString(), shortLink: true };
      }
      return { error: 'This TikTok link has no video in it. Open the video itself and copy its link.' };
    }

    if (host === 'youtu.be' || /(^|\.)youtube\.com$/.test(host) || host === 'youtube-nocookie.com') {
      var yid = '';
      if (host === 'youtu.be') yid = u.pathname.split('/')[1] || '';
      else yid = u.searchParams.get('v') || ((u.pathname.match(/\/(?:shorts|live|embed|v|e)\/([A-Za-z0-9_-]{11})/) || [])[1] || '');
      yid = yid.slice(0, 11);
      if (/^[A-Za-z0-9_-]{11}$/.test(yid)) return { platform: 'youtube', id: yid, url: 'https://www.youtube.com/watch?v=' + yid };
      return { error: 'This YouTube link has no video in it. Open the video and copy its link.' };
    }

    if (/(^|\.)instagram\.com$/.test(host) || host === 'instagr.am') {
      if (/^\/share\//.test(u.pathname)) {
        return { error: 'Instagram "share" links hide the post code. Open the link in your browser, then copy the address it lands on (it contains /p/ or /reel/).' };
      }
      var im = u.pathname.match(/\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]{5,})/);
      if (im) return { platform: 'instagram', id: im[1], url: 'https://www.instagram.com/p/' + im[1] + '/' };
      return { error: 'This Instagram link is not a post. Open the post or reel and copy its link (it contains /p/ or /reel/).' };
    }

    if (host === 'pin.it') {
      return { error: 'Short pin.it links hide the pin number. Open the link in your browser, then copy the address it lands on (it contains /pin/).' };
    }
    if (/^([a-z]{2,3}\.)?pinterest\.(com|[a-z]{2}|(com|co)\.[a-z]{2})$/.test(host)) {
      var pm = u.pathname.match(/^\/pin\/(?:[^\/]*--)?(\d{6,22})(?:\/|$)/);
      if (pm) return { platform: 'pinterest', id: pm[1], url: 'https://www.pinterest.com/pin/' + pm[1] + '/' };
      return { error: 'This Pinterest link is not a pin. Open the pin and copy its link (it contains /pin/ and a number).' };
    }

    return { error: 'PostTrace can read TikTok, YouTube, Instagram and Pinterest links here.' };
  }

  function tiktokTime(id) {
    try { return Number(BigInt(id) >> 32n) * 1000; } catch (e) { return null; }
  }

  function instagramTime(code) {
    var c = code.length > 11 ? code.slice(0, 11) : code;
    var n = 0n;
    for (var i = 0; i < c.length; i++) {
      var v = IG_ALPHABET.indexOf(c[i]);
      if (v < 0) return null;
      n = n * 64n + BigInt(v);
    }
    return { mediaId: n.toString(), ms: Number((n >> 23n) + IG_EPOCH) };
  }

  function plausible(ms) {
    return ms && ms > Date.UTC(2010, 0, 1) && ms < Date.now() + 86400000;
  }

  /* ---------------- Network (direct from the browser) ---------------- */
  function youtubeKey() {
    return ((window.POSTTRACE_CONFIG && window.POSTTRACE_CONFIG.youtubeApiKey) || '').trim();
  }

  function getJson(url, opts) {
    opts = opts || {};
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, opts.timeout || 15000) : null;
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined, referrerPolicy: opts.referrerPolicy || 'no-referrer', credentials: 'omit' })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          return { ok: res.ok, status: res.status, body: body };
        });
      }, function (err) {
        throw { code: err && err.name === 'AbortError' ? 'timeout' : 'network' };
      })
      .finally(function () { if (timer) clearTimeout(timer); });
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* TikTok stats from tikwm.com. Retries once, because its free tier
     allows about one request per second. */
  function tiktokStats(link, attempt) {
    attempt = attempt || 0;
    return getJson('https://www.tikwm.com/api/?url=' + encodeURIComponent(link) + '&hd=0').then(function (r) {
      var b = r.body || {};
      if (b.code === 0 && b.data) {
        var d = b.data;
        var n = function (v) { return v == null || v === '' || isNaN(+v) ? null : +v; };
        return {
          id: String(d.id || ''),
          author: d.author && d.author.unique_id || '',
          authorName: d.author && d.author.nickname || '',
          description: d.title || '',
          createTime: n(d.create_time),
          stats: { views: n(d.play_count), likes: n(d.digg_count), comments: n(d.comment_count), shares: n(d.share_count), saves: n(d.collect_count) }
        };
      }
      var msg = String(b.msg || '');
      if (attempt < 1 && (/limit|frequen|busy|wait/i.test(msg) || r.status === 429 || r.status >= 500)) {
        return wait(1300).then(function () { return tiktokStats(link, attempt + 1); });
      }
      if (/pars|not.*found|exist|private|deleted|unavailable/i.test(msg)) {
        throw { message: 'TikTok has no public data for this video. It may be private, removed, or the link may be incomplete.' };
      }
      throw { message: 'The TikTok views service did not answer' + (msg ? ' (' + msg + ')' : '') + '. Try again in a moment.' };
    }, function (e) {
      if (attempt < 1) return wait(1300).then(function () { return tiktokStats(link, attempt + 1); });
      throw { message: e && e.code === 'timeout' ? 'The TikTok views service took too long to answer. Try again in a moment.' : 'Could not reach the TikTok views service (tikwm.com). Check your internet connection or try again.' };
    });
  }

  function ytApiError(r) {
    var err = r.body && r.body.error || {};
    var reason = (err.errors && err.errors[0] && err.errors[0].reason) || (err.details && err.details[0] && err.details[0].reason) || '';
    var msg = String(err.message || '');
    if (/keyInvalid|API_KEY_INVALID/i.test(reason + msg)) return 'The YouTube API key is not valid. Please tell the site owner.';
    if (/quota/i.test(reason + msg)) return 'The YouTube API key has used up its free quota for today. It resets at midnight Pacific time (around 2 PM in Bangladesh).';
    if (/referer|referrer|blocked|ipRefererBlocked|API_KEY_HTTP_REFERRER_BLOCKED/i.test(reason + msg)) return 'The YouTube key on this site is not allowed on this address.';
    if (/accessNotConfigured|SERVICE_DISABLED|has not been used|disabled/i.test(reason + msg)) return 'YouTube Data API v3 is not turned on in the Google Cloud project for this key.';
    return 'YouTube did not answer (' + (msg || 'status ' + r.status) + ').';
  }

  function youtubeData(id) {
    var key = youtubeKey();
    if (key) {
      return getJson('https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,liveStreamingDetails&id=' + encodeURIComponent(id) + '&key=' + encodeURIComponent(key),
        { referrerPolicy: 'strict-origin-when-cross-origin' }).then(function (r) {
        if (!r.ok) throw { message: ytApiError(r), keyProblem: true };
        var v = r.body.items && r.body.items[0];
        if (!v) throw { message: 'This YouTube video is private, removed, or the link is wrong.' };
        var st = v.statistics || {};
        var n = function (x) { return x == null ? null : +x; };
        return {
          title: v.snippet.title, channel: v.snippet.channelTitle,
          publishedAt: v.snippet.publishedAt, precision: 'second',
          liveStartedAt: v.liveStreamingDetails && v.liveStreamingDetails.actualStartTime || null,
          stats: { views: n(st.viewCount), likes: n(st.likeCount), comments: n(st.commentCount) },
          source: 'YouTube Data API'
        };
      }, function () {
        throw { message: 'Could not reach YouTube. Check your internet connection and try again.' };
      });
    }
    // No key: title from oEmbed, approximate views from Return YouTube Dislike.
    return Promise.all([
      getJson('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)).catch(function () { return null; }),
      getJson('https://returnyoutubedislikeapi.com/votes?videoId=' + encodeURIComponent(id)).catch(function () { return null; })
    ]).then(function (res) {
      var o = res[0] && res[0].ok ? res[0].body : null;
      var ryd = res[1] && res[1].ok ? res[1].body : null;
      if (!o && !ryd) throw { message: 'This YouTube video could not be found. It may be private or removed.' };
      return {
        title: o && o.title || '', channel: o && o.author_name || '',
        publishedAt: null, precision: 'second',
        stats: { views: ryd && ryd.viewCount != null ? +ryd.viewCount : null, likes: null, comments: null },
        viewsApprox: true,
        source: ''
      };
    });
  }

  /* ---------------- Pinterest ---------------- */
  function pinData(id) {
    return getJson('https://widgets.pinterest.com/v3/pidgets/pins/info/?pin_ids=' + encodeURIComponent(id)).then(function (r) {
      var p = r.body && r.body.data && r.body.data[0];
      if (!r.ok || !r.body || r.body.status !== 'success') throw { message: 'Pinterest did not answer. Try again in a moment.' };
      if (!p) throw { message: 'Pinterest has no public data for this pin. It may be private, removed, or the link may be incomplete.' };
      var who = function (x) {
        var url = x && String(x.profile_url || '');
        return x ? { name: x.full_name || '', url: /^https:\/\/([a-z]+\.)?pinterest\.com\/[^\/]+\/?$/.test(url) ? url.replace(/\/?$/, '/') : '' } : null;
      };
      var meta = p.story_pin_data && p.story_pin_data.metadata || {};
      var agg = p.aggregated_pin_data && p.aggregated_pin_data.aggregated_stats || {};
      return {
        title: String(meta.pin_title || p.description || '').trim(),
        pinner: who(p.pinner), creator: who(p.native_creator),
        saves: agg.saves == null ? null : +agg.saves
      };
    }, function () {
      throw { message: 'Could not reach Pinterest. Check your internet connection and try again.' };
    });
  }

  /* Date from the helper. Resolves to null when it is not set or did not answer. */
  function pinDate(id) {
    var base = String(window.POSTTRACE_CONFIG && window.POSTTRACE_CONFIG.pinterestHelper || '').trim().replace(/\/+$/, '');
    if (!base) return Promise.resolve(null);
    return getJson(base + '/?id=' + encodeURIComponent(id)).then(function (r) {
      var ms = r.ok && r.body && r.body.id === id ? Date.parse(r.body.createdAt) : NaN;
      return plausible(ms) ? { ms: ms, repin: typeof r.body.repin === 'boolean' ? r.body.repin : undefined } : null;
    }, function () { return null; });
  }

  /* Runs on a pin page, not here: must stay self-contained. */
  function pinBookmark(base) {
    var m = /(^|\.)pinterest\./.test(location.hostname) && location.pathname.match(/^\/pin\/(?:[^\/]*--)?(\d+)/);
    if (!m) { alert('Open a Pinterest pin first, then click this bookmark.'); return; }
    fetch('/pin/' + m[1] + '/').then(function (r) { return r.text(); }).then(function (html) {
      var pin = null;
      function walk(o, depth) {
        if (pin || !o || typeof o !== 'object' || depth > 30) return;
        if (String(o.id) === m[1] && o.created_at) { pin = o; return; }
        for (var k in o) walk(o[k], depth + 1);
      }
      new DOMParser().parseFromString(html, 'text/html').querySelectorAll('script').forEach(function (s) {
        try { walk(JSON.parse(s.textContent), 0); } catch (e) {}
      });
      var t = pin && Math.floor(Date.parse(pin.created_at) / 1000);
      if (!t) throw 0;
      var url = base + '#pin=' + m[1] + '&t=' + t + (pin.is_repin == null ? '' : '&r=' + (pin.is_repin ? 1 : 0));
      if (!window.open(url)) location.href = url;
    }).catch(function () { alert('PostTrace could not find a date on this pin. Reload the page and try again.'); });
  }
  function bookmarkHref() {
    var code = '(' + pinBookmark.toString().replace(/\n\s*/g, ' ') + ')(' + JSON.stringify(location.href.split(/[?#]/)[0]) + ')';
    return 'javascript:' + encodeURIComponent(code);
  }

  function pinSteps(state) {
    return '<div class="when when--empty"><p class="when-date">The date did not load automatically</p>' +
      '<p class="when-zone">Try again in a minute, or read it from the pin yourself with a bookmark:</p>' +
      '<ol class="pin-steps">' +
        '<li><span>First time only: drag this button to your bookmarks bar.</span>' +
          '<span class="pin-row"><a class="btn btn-sm" id="pin-bm" href="' + esc(bookmarkHref()) + '">Get pin date</a>' +
          '<button type="button" class="btn btn-sm btn-ghost" id="pin-bm-copy">Copy bookmark code</button></span></li>' +
        '<li><span><a href="' + esc(state.url) + '" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Open the pin</a> on Pinterest.</span></li>' +
        '<li><span>Click the <strong>Get pin date</strong> bookmark. The date opens here.</span></li>' +
      '</ol></div>';
  }
  function bindPinSteps() {
    var bm = $('pin-bm');
    if (!bm) return;
    bm.addEventListener('click', function (e) {
      e.preventDefault();
      $('ins-feedback').textContent = 'Drag it to your bookmarks bar instead of clicking it.';
    });
    $('pin-bm-copy').addEventListener('click', function () {
      copyText(bookmarkHref(), 'Copied. Add a new bookmark and paste this as its address.');
    });
  }

  /* ---------------- Storage ---------------- */
  function loadChecks() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); } catch (e) { return []; }
  }
  function saveCheck(entry) {
    var list = loadChecks().filter(function (x) { return !(x.platform === entry.platform && x.id === entry.id); });
    list.unshift(entry);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list.slice(0, 30))); } catch (e) {}
  }

  /* ---------------- Rendering ---------------- */
  var current = null;
  var token = 0;

  function timeBlock(ms, precision, note) {
    if (!ms) {
      return '<div class="when when--empty"><p class="when-date">' + esc(note || 'Upload time not available') + '</p></div>';
    }
    var dateOnly = precision === 'day';
    return '<div class="when">' +
      '<p class="when-date">' + esc(fmtDate.format(new Date(ms))) + '</p>' +
      (dateOnly ? '<p class="when-time when-time--muted">Time of day not published</p>'
                : '<p class="when-time">' + esc(fmtTime.format(new Date(ms))) + '</p>') +
      '<p class="when-zone">Bangladesh time (' + esc(bdOffset(ms)) + ') <span aria-hidden="true">/</span> ' + esc(ago(ms)) + '</p>' +
    '</div>';
  }

  function statBlock(label, value, loading, hint) {
    var body;
    if (loading) body = '<span class="stat-skel" aria-hidden="true"></span><span class="sr-only">Loading</span>';
    else if (value == null) body = '<span class="stat-na">' + esc(hint || 'Not available') + '</span>';
    else body = '<span class="stat-num">' + esc(compact(value)) + '</span>' + (value >= 1000 ? '<span class="stat-full">' + esc(full(value)) + '</span>' : '');
    return '<div class="stat"><dt>' + esc(label) + '</dt><dd>' + body + '</dd></div>';
  }

  function render(state) {
    current = state;
    var box = $('ins-result');
    var p = state.platform;
    var title = state.title || (state.author ? '@' + state.author : PLATFORM[p].name + ' ' + NOUN[p]);
    var sub = [];
    if (state.channel) sub.push(state.channel);
    else if (state.description) sub.push(state.description);
    else if (state.authorName && state.author) sub.push(state.authorName);

    var stats = '';
    if (p === 'tiktok') {
      var hint = state.liveState === 'error' ? 'Could not load' : 'Not available';
      var loading = state.liveState === 'loading';
      stats = statBlock('Views', state.stats && state.stats.views, loading, hint) +
        statBlock('Likes', state.stats && state.stats.likes, loading, hint) +
        statBlock('Comments', state.stats && state.stats.comments, loading, hint) +
        statBlock('Shares', state.stats && state.stats.shares, loading, hint) +
        statBlock('Saves', state.stats && state.stats.saves, loading, hint);
    } else if (p === 'youtube') {
      var yl = state.liveState === 'loading';
      var yh = state.liveState === 'error' ? 'Could not load' : 'Not available';
      stats = statBlock(state.viewsApprox ? 'Views (approximate)' : 'Views', state.stats && state.stats.views, yl, yh) +
        (state.stats && state.stats.likes != null ? statBlock('Likes', state.stats.likes) : '') +
        (state.stats && state.stats.comments != null ? statBlock('Comments', state.stats.comments) : '');
    } else if (p === 'pinterest') {
      stats = statBlock('Saves (all copies of this pin)', state.stats && state.stats.saves, state.liveState === 'loading', state.liveState === 'error' ? 'Could not load' : 'Not available');
    }

    var whenHtml;
    if (p === 'pinterest' && !state.ms) {
      whenHtml = state.liveState === 'loading'
        ? '<div class="when"><span class="when-skel" aria-hidden="true"></span><span class="when-skel when-skel--sm" aria-hidden="true"></span><span class="sr-only">Loading pin date</span></div>'
        : state.liveState === 'error' ? timeBlock(null) : pinSteps(state);
    } else if (state.liveState === 'loading' && !state.ms) {
      whenHtml = '<div class="when"><span class="when-skel" aria-hidden="true"></span><span class="when-skel when-skel--sm" aria-hidden="true"></span><span class="sr-only">Loading upload time</span></div>';
    } else if (!state.ms && p === 'youtube' && state.noKey && state.liveState === 'done') {
      whenHtml = '<div class="when when--empty"><p class="when-date">Upload time not available right now</p><p class="when-zone">YouTube did not return the upload time for this video. Try again in a few minutes.</p></div>';
    } else {
      whenHtml = timeBlock(state.ms, state.precision, state.liveState === 'error' ? 'Upload time not available' : null);
    }

    var rows = [];
    if (state.ms) {
      rows.push(['UTC', state.precision === 'day' ? utcString(state.ms, false) : utcString(state.ms, true)]);
      if (state.precision !== 'day') rows.push(['Unix time', String(Math.floor(state.ms / 1000))]);
    }
    rows.push([p === 'instagram' ? 'Post code' : p === 'pinterest' ? 'Pin ID' : 'Video ID', state.id || 'Not available']);
    if (state.mediaId) rows.push(['Media ID', state.mediaId]);
    rows.push(['Time source', state.source || 'Not available']);
    if (state.liveStartedMs) rows.push(['Live stream started', fmtShort.format(new Date(state.liveStartedMs)) + ', ' + fmtShortTime.format(new Date(state.liveStartedMs)) + ' Bangladesh time']);
    if (p === 'pinterest') {
      if (state.repin != null) rows.push(['Type', state.repin ? 'Repin (a saved copy)' : 'Original pin']);
      if (state.pinner && state.pinner.name) rows.push(['Pinned by', state.pinner.name]);
      if (state.creator && state.creator.name) rows.push(['Original uploader', state.creator.name]);
    }
    if (state.statsSource && state.stats && (state.stats.views != null || p === 'pinterest')) rows.push(['Counts from', state.statsSource]);
    if (state.fetchedAt) rows.push(['Counts checked', fmtShort.format(new Date(state.fetchedAt)) + ', ' + fmtShortTime.format(new Date(state.fetchedAt)) + ' Bangladesh time']);

    var note = '';
    if (p === 'instagram') note = 'Read from the post code. This is when Instagram created the post, which can be a few seconds before it went public.';
    else if (p === 'tiktok' && state.source === 'Read from the video ID') note = 'Read from the video ID, which TikTok creates at the moment of upload.';
    else if (p === 'pinterest' && state.ms) {
      note = state.repin ? 'This is a repin. The date is when this copy was saved, so the original pin is older.'
        : state.repin === false ? 'Pinterest marks this pin as uploaded, not repinned. The image or video itself may be older or come from another site.' : '';
      if (state.fromLink) note += ' The date came in through the page address, so if someone sent you this result, run the bookmark yourself to confirm it.';
      note = note.trim();
    }
    if (state.liveError) note = (note ? note + ' ' : '') + state.liveError;

    box.innerHTML =
      '<article class="ins-card">' +
        '<header class="ins-head">' + logo(p) +
          '<div class="ins-title"><h2>' + esc(title) + '</h2>' +
            (sub.length ? '<p>' + esc(sub[0].slice(0, 160)) + '</p>' : '<p>' + esc(PLATFORM[p].name) + '</p>') +
          '</div>' +
          (state.url ? '<a class="btn btn-sm" href="' + esc(state.url) + '" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Open post</a>' : '') +
        '</header>' +
        '<div class="ins-main">' +
          '<section class="ins-when" aria-label="Upload time">' + whenHtml + '</section>' +
          (stats ? '<dl class="ins-stats">' + stats + '</dl>' : '') +
        '</div>' +
        '<dl class="ins-meta">' + rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
        (note ? '<p class="ins-note">' + esc(note) + '</p>' : '') +
        (p === 'pinterest' && isCopy(state) && state.creator.url ? '<p class="ins-note"><a href="' + esc(state.creator.url + '_saved/') + '" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Look for the original on ' + esc(state.creator.name || 'the uploader') + '\u2019s boards</a></p>' : '') +
        '<footer class="ins-actions">' +
          '<button type="button" class="btn btn-primary btn-md" id="ins-copy"' + (state.ms || (state.stats && state.stats.views != null) ? '' : ' disabled') + '>Copy for report</button>' +
          '<span class="ins-feedback" id="ins-feedback" aria-live="polite"></span>' +
        '</footer>' +
      '</article>';
    box.hidden = false;
    $('ins-copy').addEventListener('click', copyReport);
    bindPinSteps();
  }

  /* A pin is a copy if Pinterest says so, or if someone other than the uploader pinned it. */
  function isCopy(s) {
    if (!s.creator) return false;
    return s.repin === true || Boolean(s.repin == null && s.pinner && s.pinner.url && s.creator.url && s.pinner.url !== s.creator.url);
  }

  function reportText(s) {
    var lines = [];
    var who = s.title || (s.author ? '@' + s.author : '');
    lines.push(PLATFORM[s.platform].name + ' ' + NOUN[s.platform] + (who ? ': ' + who : ''));
    if (s.url) lines.push(s.url);
    if (s.ms) {
      var d = new Date(s.ms);
      lines.push((s.platform === 'pinterest' && s.repin ? 'Repinned: ' : 'Posted: ') + fmtDate.format(d) + (s.precision === 'day' ? '' : ', ' + fmtTime.format(d)) + ' Bangladesh time (' + bdOffset(s.ms) + ')' +
        ' / ' + (s.precision === 'day' ? utcString(s.ms, false) : utcString(s.ms, true)));
    }
    if (s.platform === 'pinterest') {
      if (s.pinner && s.pinner.name) lines.push('Pinned by: ' + s.pinner.name + (s.pinner.url ? ' (' + s.pinner.url + ')' : ''));
      if (isCopy(s)) lines.push('Original uploader: ' + s.creator.name + (s.creator.url ? ' (' + s.creator.url + ')' : ''));
    }
    if (s.stats) {
      var parts = [];
      [['views', 'Views'], ['likes', 'Likes'], ['comments', 'Comments'], ['shares', 'Shares'], ['saves', s.platform === 'pinterest' ? 'Saves (all copies)' : 'Saves']].forEach(function (k) {
        if (s.stats[k[0]] != null) parts.push(k[1] + (k[0] === 'views' && s.viewsApprox ? ' (approx.)' : '') + ' ' + full(s.stats[k[0]]));
      });
      if (parts.length) {
        var at = s.fetchedAt ? new Date(s.fetchedAt) : new Date();
        lines.push(parts.join(', ') + ' (checked ' + fmtShort.format(at) + ', ' + fmtShortTime.format(at) + ' Bangladesh time)');
      }
    }
    return lines.join('\n');
  }

  function copyReport() {
    if (current) copyText(reportText(current), 'Copied to clipboard', 1800);
  }

  function copyText(text, message, clearAfter) {
    var done = function () {
      var fb = $('ins-feedback');
      if (fb) { fb.textContent = message; if (clearAfter) setTimeout(function () { fb.textContent = ''; }, clearAfter); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  function showError(msg) {
    var fb = $('ins-error');
    fb.textContent = msg;
    fb.hidden = !msg;
  }

  /* ---------------- Run a check ---------------- */
  function check(raw, pinned) {
    showError('');
    var d = detect(raw);
    if (d.error) { showError(d.error); $('ins-result').hidden = true; return; }
    var my = ++token;
    var state = { platform: d.platform, id: d.id, url: d.url, shortLink: d.shortLink, stats: null };

    if (d.platform === 'instagram') {
      var ig = instagramTime(d.id);
      if (!ig || !plausible(ig.ms)) { showError('PostTrace could not read a date from this Instagram link. Check that the post code was copied in full.'); $('ins-result').hidden = true; return; }
      state.ms = ig.ms; state.mediaId = ig.mediaId; state.precision = 'second';
      state.source = 'Read from the post code';
      render(state); remember(state);
      return;
    }

    if (d.platform === 'pinterest') {
      var known = pinned || loadChecks().filter(function (x) { return x.platform === 'pinterest' && x.id === d.id && x.ms; })[0];
      if (known) {
        state.ms = known.ms; state.precision = 'second'; state.repin = known.repin; state.fromLink = Boolean(pinned);
        state.source = pinned ? 'Pinterest page, read by the bookmark' : 'Saved from your earlier check';
      }
      state.liveState = 'loading';
      render(state);
      if (state.ms) remember(state);
      Promise.all([
        pinData(d.id).catch(function (e) { return { failed: e }; }),
        known ? null : pinDate(d.id)
      ]).then(function (out) {
        if (my !== token) return;
        var res = out[0], when = out[1];
        if (when) {
          state.ms = when.ms; state.precision = 'second'; state.repin = when.repin;
          state.source = 'Pinterest pin page';
        }
        if (res.failed) {
          if (state.ms) remember(state);
          throw res.failed;
        }
        state.title = res.title; state.pinner = res.pinner; state.creator = res.creator;
        if (res.pinner) state.channel = res.pinner.name;
        if (state.ms && state.repin == null && isCopy(state)) state.repin = true;
        state.stats = { saves: res.saves };
        state.statsSource = 'Pinterest'; state.fetchedAt = new Date().toISOString();
        state.liveState = 'done';
        render(state); remember(state);
      }).catch(function (err) {
        if (my !== token) return;
        state.liveState = 'error';
        state.liveError = (err && err.message) || 'Pinterest data could not be loaded right now.';
        render(state);
      });
      return;
    }

    if (d.platform === 'tiktok') {
      if (d.id) {
        var t = tiktokTime(d.id);
        if (plausible(t)) { state.ms = t; state.precision = 'second'; state.source = 'Read from the video ID'; }
      }
      state.liveState = 'loading';
      render(state);
      if (state.ms) remember(state);
      tiktokStats(d.id && !d.shortLink ? (d.url || 'https://www.tiktok.com/@i/video/' + d.id) : d.url).then(function (res) {
        if (my !== token) return;
        if (res.id && !state.id) state.id = res.id;
        if (!state.url && state.id) state.url = 'https://www.tiktok.com/@' + (res.author || 'i') + '/video/' + state.id;
        if (state.shortLink && state.id) state.url = 'https://www.tiktok.com/@' + (res.author || 'i') + '/video/' + state.id;
        state.author = res.author; state.authorName = res.authorName; state.description = res.description;
        if (!state.ms && state.id) {
          var t2 = tiktokTime(state.id);
          if (plausible(t2)) { state.ms = t2; state.precision = 'second'; state.source = 'Read from the video ID'; }
        }
        if (!state.ms && res.createTime) { state.ms = res.createTime * 1000; state.precision = 'second'; state.source = 'From TikTok'; }
        state.stats = res.stats; state.fetchedAt = new Date().toISOString();
        state.statsSource = 'tikwm.com';
        state.liveState = 'done';
        render(state); remember(state);
      }, function (err) {
        if (my !== token) return;
        state.liveState = 'error';
        state.liveError = (err && err.message) || 'Views could not be loaded right now.';
        render(state);
      });
      return;
    }

    if (d.platform === 'youtube') {
      state.liveState = 'loading';
      state.noKey = !youtubeKey();
      render(state);
      youtubeData(d.id).then(function (res) {
        if (my !== token) return;
        state.title = res.title; state.channel = res.channel;
        if (res.publishedAt) {
          var ms = Date.parse(res.publishedAt);
          if (!isNaN(ms)) { state.ms = ms; state.precision = res.precision; state.source = res.source; }
        }
        if (res.liveStartedAt) { var l = Date.parse(res.liveStartedAt); if (!isNaN(l)) state.liveStartedMs = l; }
        state.stats = res.stats; state.viewsApprox = res.viewsApprox;
        state.statsSource = res.viewsApprox ? 'Return YouTube Dislike (approximate)' : 'YouTube Data API';
        state.fetchedAt = new Date().toISOString();
        state.liveState = 'done';
        render(state); remember(state);
      }, function (err) {
        if (my !== token) return;
        state.liveState = 'error';
        state.liveError = (err && err.message) || 'YouTube data could not be loaded right now.';
        render(state);
      });
    }
  }

  function remember(s) {
    saveCheck({
      platform: s.platform, id: s.id, url: s.url, title: s.title || (s.author ? '@' + s.author : ''),
      ms: s.ms || null, precision: s.precision || 'second', repin: s.repin,
      views: s.stats && s.stats.views != null ? s.stats.views : null,
      checkedAt: Date.now()
    });
    renderRecent();
  }

  function renderRecent() {
    var list = loadChecks();
    var wrap = $('ins-recent');
    var body = $('ins-recent-list');
    wrap.hidden = !list.length;
    body.innerHTML = list.map(function (x, i) {
      var when = x.ms ? fmtShort.format(new Date(x.ms)) + (x.precision === 'day' ? '' : ', ' + fmtShortTime.format(new Date(x.ms))) : 'No date';
      var label = x.title || (PLATFORM[x.platform].name + ' ' + x.id);
      return '<li><button type="button" class="recent-row" data-i="' + i + '">' +
        logo(x.platform) +
        '<span class="recent-label"><span class="recent-title">' + esc(label) + '</span><span class="recent-id">' + esc(x.id) + '</span></span>' +
        '<span class="recent-when">' + esc(when) + '</span>' +
        '<span class="recent-views">' + (x.views != null ? esc(compact(x.views)) + ' views' : '') + '</span>' +
      '</button></li>';
    }).join('');
  }

  /* Result sent back by the Pinterest bookmark. */
  function readPinHash() {
    var m = location.hash.match(/^#pin=(\d{6,22})&t=(\d{9,11})(?:&r=([01]))?$/);
    if (!m) return false;
    var ms = +m[2] * 1000;
    var url = 'https://www.pinterest.com/pin/' + m[1] + '/';
    $('ins-q').value = url;
    if (!plausible(ms)) { showError('The date in this link is not a valid Pinterest date.'); return true; }
    check(url, { ms: ms, repin: m[3] ? m[3] === '1' : undefined });
    return true;
  }

  function init() {
    var form = $('ins-form');
    var input = $('ins-q');
    form.addEventListener('submit', function (e) { e.preventDefault(); check(input.value); });
    input.addEventListener('paste', function () {
      setTimeout(function () { if (!detect(input.value).error) check(input.value); }, 0);
    });
    $('ins-clear').addEventListener('click', function () {
      input.value = ''; input.focus(); showError(''); $('ins-result').hidden = true;
    });

    $('ins-recent-list').addEventListener('click', function (e) {
      var b = e.target.closest('.recent-row');
      if (!b) return;
      var x = loadChecks()[+b.dataset.i];
      if (!x) return;
      input.value = x.url || x.id;
      check(input.value);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    $('ins-recent-clear').addEventListener('click', function () {
      try { localStorage.removeItem(STORE_KEY); } catch (e) {}
      renderRecent();
    });

    renderRecent();

    window.addEventListener('hashchange', readPinHash);
    if (readPinHash()) return;

    var m = location.hash.match(/[#&]u=([^&]+)/);
    if (m) {
      try { input.value = decodeURIComponent(m[1]); } catch (e) { input.value = m[1]; }
      check(input.value);
    }
  }


  window.PostTraceInspect = { detect: detect, tiktokTime: tiktokTime, instagramTime: instagramTime, bookmarkHref: bookmarkHref, reportText: reportText };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
