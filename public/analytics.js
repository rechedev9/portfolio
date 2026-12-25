// What a visitor does, sent to Umami as events. analytics-plugin.ts adds this file to every page.
// It sets no cookies and never sends text the visitor typed or selected.
(function () {
  var home = location.pathname === '/';
  var post = /^\/blog\/[^/]+\/$/.test(location.pathname);
  var waiting = [];

  // Open the site once with ?umami=off to leave your own visits out of the numbers, and ?umami=on to undo it.
  try {
    var choice = new URLSearchParams(location.search).get('umami');
    if (choice === 'off') localStorage.setItem('umami.disabled', '1');
    if (choice === 'on') localStorage.removeItem('umami.disabled');
  } catch (e) {}

  // Umami loads async and sends the page view once the page is complete. What happens before that waits here,
  // so the page view always comes first.
  function ready() {
    return window.umami && document.readyState === 'complete';
  }
  function run(job) {
    if (ready()) job(window.umami);
    else if (waiting.length < 50) waiting.push(job);
  }
  function track(name, data) {
    run(function (umami) {
      umami.track(name, data);
    });
  }
  function flush() {
    if (window.umami) {
      waiting.splice(0).forEach(function (job) {
        job(window.umami);
      });
    }
  }
  var tracker = document.querySelector('script[data-website-id]');
  if (tracker) {
    tracker.addEventListener('load', function () {
      if (ready()) flush();
    });
  }
  addEventListener('load', flush);

  // Errors thrown before Umami is ready. From then on it catches them itself.
  function early(error) {
    if (!window.umami) {
      run(function (umami) {
        if (umami.captureException) umami.captureException(error);
      });
    }
  }
  addEventListener('error', function (event) {
    if (event.error) early(event.error);
  });
  addEventListener('unhandledrejection', function (event) {
    early(event.reason);
  });

  function trackLink(href, from) {
    var url;
    try {
      url = new URL(href, location.href);
    } catch (e) {
      return;
    }
    var data = { from: from };
    if (url.protocol === 'mailto:') return track('contact-email', data);
    if (url.origin === location.origin) {
      if (/\.pdf$/.test(url.pathname)) return track('cv-download', data);
      if (url.pathname === '/cv/' && location.pathname !== '/cv/') return track('cv-open', data);
      if (/^\/blog\//.test(url.pathname) && url.pathname !== location.pathname) {
        return track('blog-open', { from: from, page: url.pathname });
      }
      return;
    }
    if (!/^https?:$/.test(url.protocol) || url.hostname === 'luisreche.dev') return;
    var target = url.hostname.replace(/^www\./, '') + url.pathname.replace(/\/$/, '');
    if (/^linkedin\.com\/in\//.test(target)) return track('contact-linkedin', data);
    if (target === 'github.com/rechedev9') return track('contact-github', data);
    track('link-open', { from: from, link: target });
  }

  // Which part of the page a link was in.
  function areaOf(element) {
    var section = element.closest('section[id]');
    if (section) return section.id;
    var part = element.closest('header, nav, footer, article, main');
    return part ? part.tagName.toLowerCase() : 'page';
  }
  function onClick(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    var link = event.target instanceof Element && event.target.closest('a[href]');
    if (link) trackLink(link.href, areaOf(link));
  }
  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);

  // The command palette opens links from code, where there is no click on a link to see.
  document.addEventListener('site:action', function (event) {
    if (event.detail.href) trackLink(event.detail.href, 'palette');
    else track(event.detail.name, event.detail.data);
  });

  document.addEventListener('copy', function () {
    if (String(getSelection()).includes('@')) track('contact-email-copy');
  });
  if (location.pathname === '/cv/') {
    addEventListener('beforeprint', function () {
      track('cv-print');
    });
  }
  if (/^404\b/.test(document.title)) track('page-not-found', { path: location.pathname });

  // Home: each section, the first time it reaches the middle of the screen.
  if (home && 'IntersectionObserver' in window) {
    var sections = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          sections.unobserve(entry.target);
          track('section-view', { section: entry.target.id });
        });
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    document.querySelectorAll('section[data-chapter]').forEach(function (section) {
      sections.observe(section);
    });
  }

  // How far down the page the bottom of the screen has been, in %. On a post it is measured on the article.
  var deepest = 0;
  var marks = [25, 50, 75, 100];
  function measure() {
    var article = post && document.querySelector('article');
    var box = (article || document.documentElement).getBoundingClientRect();
    if (box.height === 0) return;
    var seen = Math.round(((innerHeight - box.top) / box.height) * 100);
    deepest = Math.max(deepest, Math.min(100, Math.max(0, seen)));
  }
  addEventListener(
    'scroll',
    function () {
      measure();
      while (post && marks.length > 0 && deepest >= marks[0]) track('post-read', { percent: marks.shift() });
    },
    { passive: true },
  );
  measure();

  // Seconds with the page in front. Sent each time it is hidden and counted from the last send, so they add up.
  var since = document.visibilityState === 'visible' ? performance.now() : null;
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') {
      since = performance.now();
      return;
    }
    flush();
    if (since === null) return;
    var seconds = Math.round((performance.now() - since) / 1000);
    since = null;
    if (seconds > 0) track('page-time', { seconds: seconds, depth: deepest });
  });
})();
