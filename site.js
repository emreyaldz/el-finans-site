(function () {
  'use strict';

  const docEl = document.documentElement;
  // JS'e bağlı denetimler (tema, dil menüsü) ve giriş animasyonları bu sınıfla açılır.
  docEl.classList.add('js');
  const nav = document.querySelector('.nav');
  const drawer = document.querySelector('.nav-drawer');
  const drawerToggle = nav && nav.querySelector('.nav-burger');
  const langSwitch = document.querySelector('.lang-switch');
  const langToggle = langSwitch && langSwitch.querySelector('.lang-toggle');
  const langMenu = langSwitch && langSwitch.querySelector('.lang-menu');
  const langCurrent = langSwitch && langSwitch.querySelector('.lang-current');
  const drawerPanel = drawer && drawer.querySelector('.drawer-panel');

  // Dil düğmeleri: üstte dilin kendi adı, altta etkin dildeki adı (updateLangNames doldurur).
  const checkIcon = '<svg class="lang-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const chevronIcon = '<svg class="drawer-lang-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  if (langMenu) {
    langMenu.querySelectorAll('button[data-set-lang]').forEach(function (item) {
      item.innerHTML = '<span class="lang-text"><span class="lang-name">' + item.textContent.trim()
        + '</span><small class="lang-local"></small></span>' + checkIcon;
    });
  }

  // Mobil menüde dil tek satırdır; dokununca aynı panelde tam liste açılır.
  let drawerLangToggle = null;
  let drawerLangPanel = null;
  if (drawerPanel && langMenu) {
    drawerLangToggle = document.createElement('button');
    drawerLangToggle.type = 'button';
    drawerLangToggle.className = 'drawer-lang-toggle';
    drawerLangToggle.setAttribute('aria-expanded', 'false');
    drawerLangToggle.setAttribute('aria-controls', 'drawer-lang-panel');
    drawerLangToggle.innerHTML = langToggle.querySelector('.lang-globe').outerHTML
      + '<span data-en="Language">Dil</span><span class="drawer-lang-current"></span>' + chevronIcon;

    drawerLangPanel = document.createElement('div');
    drawerLangPanel.className = 'drawer-lang-panel';
    drawerLangPanel.id = 'drawer-lang-panel';
    drawerLangPanel.hidden = true;
    drawerLangPanel.innerHTML = '<button type="button" class="drawer-lang-back">' + chevronIcon
      + '<span id="drawer-lang-title" data-en="Language">Dil</span></button>'
      + '<div class="drawer-lang-options" role="group" aria-labelledby="drawer-lang-title"></div>';
    const options = drawerLangPanel.querySelector('.drawer-lang-options');
    langMenu.querySelectorAll('button[data-set-lang]').forEach(function (item) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.setLang = item.dataset.setLang;
      button.lang = item.lang;
      button.innerHTML = item.innerHTML;
      button.setAttribute('aria-pressed', item.getAttribute('aria-checked'));
      options.append(button);
    });

    drawerPanel.append(drawerLangToggle, drawerLangPanel);
    drawerLangToggle.addEventListener('click', function () { showDrawerLangs(true); });
    drawerLangPanel.querySelector('.drawer-lang-back').addEventListener('click', function () { showDrawerLangs(false); });
  }

  function showDrawerLangs(open) {
    if (!drawerLangPanel || drawerLangPanel.hidden === !open) return;
    drawerLangPanel.hidden = !open;
    drawerPanel.classList.toggle('lang-open', open);
    drawerLangToggle.setAttribute('aria-expanded', String(open));
    if (drawer.open) {
      drawer.scrollTop = 0;
      (open ? drawerLangPanel.querySelector('[aria-pressed="true"]') : drawerLangToggle).focus({ preventScroll: true });
    }
  }

  const langButtons = Array.from(document.querySelectorAll('[data-set-lang]'));
  const themeToggle = document.querySelector('.theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const langKey = 'el-finans-language';
  const themeKey = 'el-finans-theme';
  // Türkçe ve İngilizce sayfanın içindedir; diğer dillerin metni lang/<dil>.json dosyasından gelir.
  // Anahtar İngilizce metindir, çevirisi olmayan metin İngilizce kalır.
  const supportedLangs = ['tr', 'en', 'de', 'fr', 'es', 'pt', 'pt-BR', 'it', 'ja', 'zh'];
  const assetRoot = document.currentScript.src.replace(/site\.js.*$/, '');
  const assetVersion = document.currentScript.src.split('?')[1] || '';
  const packs = {};
  const listeners = new Set();
  const openDialogs = new Set();
  let activeLang = 'tr';
  let requestedLang = 'tr';

  // ── Yerel önizleme yolları ──
  const usePhysicalHtmlLinks = location.protocol === 'file:'
    || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const errorPage = document.body.classList.contains('error-page');
  const physicalRoutePrefix = errorPage && location.protocol !== 'file:' ? '/' : '';
  const routeFiles = {
    '/': 'index.html',
    '/support': 'support.html',
    '/privacy-policy': 'privacy-policy.html',
    '/terms': 'terms.html',
    '/account-deletion': 'account-deletion.html',
    '/cookie-policy': 'cookie-policy.html'
  };

  function localizeStaticRoutes(root = document) {
    if (!usePhysicalHtmlLinks) return;
    root.querySelectorAll('a[href]').forEach(function (link) {
      const match = link.getAttribute('href').match(/^(\/[^?#]*)([?#].*)?$/);
      if (match && routeFiles[match[1]]) link.setAttribute('href', physicalRoutePrefix + routeFiles[match[1]] + (match[2] || ''));
    });
  }

  if (!errorPage && !usePhysicalHtmlLinks && /^https?:$/.test(location.protocol) && /\.html$/.test(location.pathname)) {
    const cleanPath = location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
    history.replaceState(null, '', cleanPath + location.search + location.hash);
  }

  function savePreference(key, value) {
    try { localStorage.setItem(key, value); } catch (error) { /* Depolama kapalı olabilir. */ }
  }

  // ── Tema ──
  function localizedValue(turkish, english, portuguese) {
    if (activeLang === 'tr') return turkish;
    if (activeLang === 'pt-BR' && portuguese !== undefined) return portuguese;
    return translate(english) ?? turkish;
  }

  // İlk ziyarette tarayıcının tercih sırasındaki ilk desteklenen dil, hiçbiri yoksa İngilizce.
  // Arama motoru botları dilini İngilizce bildirir; onlar sayfanın asıl dilini (Türkçe) görür.
  function browserLang() {
    if (/bot|crawl|spider|slurp|mediapartners|facebookexternalhit|google-inspectiontool/i.test(navigator.userAgent)) return 'tr';
    for (const code of navigator.languages || [navigator.language || '']) {
      if (/^pt-br$/i.test(code)) return 'pt-BR';
      const base = code.toLowerCase().split('-')[0];
      if (supportedLangs.includes(base)) return base;
    }
    return 'en';
  }

  function textKey(value) {
    return value.replace(/\s+/g, ' ').trim();
  }

  function translate(english) {
    if (english === undefined || !packs[activeLang]) return english;
    return packs[activeLang][textKey(english)] ?? english;
  }

  function loadFile(path, type) {
    return fetch(assetRoot + path + (assetVersion ? '?' + assetVersion : '')).then(function (response) {
      if (!response.ok) throw new Error(path + ': ' + response.status);
      return response[type]();
    });
  }

  // Yasal sayfaların diğer dilleri uygulamadaki metinden üretilir (npm run legal:sync-site).
  function loadLegalSection(lang) {
    const article = document.querySelector('.legal-content[data-legal]');
    if (!article || !article.dataset.legalLangs.split(' ').includes(lang)
      || article.querySelector(':scope > section[data-lang="' + lang + '"]')) return null;
    return loadFile('lang/' + article.dataset.legal + '.' + lang + '.html', 'text').then(function (html) {
      const section = document.createElement('section');
      section.dataset.lang = lang;
      section.hidden = true;
      section.innerHTML = html;
      article.append(section);
    });
  }

  function requestLang(lang) {
    requestedLang = lang;
    if (lang === 'tr' || lang === 'en') {
      applyLang(lang);
      return;
    }
    Promise.all([
      packs[lang] || loadFile('lang/' + lang + '.json', 'json').then(function (pack) { packs[lang] = pack; }),
      loadLegalSection(lang)
    ]).then(function () {
      if (requestedLang === lang) applyLang(lang);
    }).catch(function () {
      // Dosya gelmezse kullanıcı boş sayfa değil, İngilizce görür.
      if (requestedLang === lang) applyLang('en');
    });
  }

  // İngilizce bölümü metin birimlerine ayırır: ikon gibi yazısız çocuklar yerinde kalır.
  function sectionUnits(section) {
    if (section.elUnits) return section.elUnits;
    const units = [];
    (function walk(element) {
      const texts = Array.from(element.childNodes).filter(function (node) { return node.nodeType === 3 && node.nodeValue.trim(); });
      const children = Array.from(element.children);
      if (!texts.length) children.forEach(walk);
      else if (texts.length === 1 && !children.some(function (child) { return child.textContent.trim(); })) {
        units.push({ node: texts[0], english: texts[0].nodeValue });
      } else units.push({ element: element, english: element.innerHTML });
    })(section);
    section.elUnits = units;
    return units;
  }

  function translateSection(section) {
    sectionUnits(section).forEach(function (unit) {
      const value = translate(unit.english);
      if (unit.node) {
        if (unit.node.nodeValue !== value) unit.node.nodeValue = value;
      } else if (unit.shown !== value && (unit.shown !== undefined || value !== unit.english)) {
        unit.element.innerHTML = value;
        unit.shown = value;
      }
    });
  }

  // Ekran görüntüleri: Türkçe images/screens altında, diğer diller images/screens/<dil> altında.
  function localizeScreens(lang) {
    const folder = 'images/screens/' + (lang === 'tr' ? '' : lang + '/');
    document.querySelectorAll('img[src*="images/screens/"], [data-full*="images/screens/"]').forEach(function (element) {
      ['srcset', 'src', 'data-full'].forEach(function (attribute) {
        const value = element.getAttribute(attribute);
        if (!value || !value.includes('images/screens/')) return;
        const next = value.replace(/images\/screens\/(?:(?:en|de|fr|es|pt|pt-BR|it|ja|zh)\/)?/g, folder);
        if (next !== value) element.setAttribute(attribute, next);
      });
    });
  }

  function updateThemeLabel() {
    if (!themeToggle) return;
    const data = themeToggle.dataset;
    const label = docEl.dataset.theme === 'light'
      ? localizedValue(data.darkLabelTr, data.darkLabelEn, data.darkLabelPtBr)
      : localizedValue(data.labelTr, data.labelEn, data.labelPtBr);
    themeToggle.setAttribute('aria-label', label);
  }

  function applyTheme(theme) {
    docEl.dataset.theme = theme;
    docEl.style.colorScheme = theme;
    if (themeColor) themeColor.content = getComputedStyle(docEl).getPropertyValue('--bg').trim();
    updateThemeLabel();
  }

  if (themeToggle) {
    let selectedTheme = docEl.dataset.theme;
    themeToggle.addEventListener('click', function () {
      selectedTheme = selectedTheme === 'light' ? 'dark' : 'light';
      savePreference(themeKey, selectedTheme);
      const change = function () { applyTheme(selectedTheme); };
      if (typeof document.startViewTransition === 'function') {
        document.startViewTransition(change).ready.catch(function () { /* Görüntü geçişi atlanabilir. */ });
      } else {
        change();
      }
    });
  }

  // ── Dil ve klavye ile gezilebilen dil menüsü ──
  function translateAttribute(attribute, prefix) {
    document.querySelectorAll('[data-' + prefix + '-en], [data-' + prefix + '-pt-br]').forEach(function (element) {
      const data = element.dataset;
      const original = prefix + 'Tr';
      if (data[original] === undefined) data[original] = element.getAttribute(attribute) || '';
      element.setAttribute(attribute, localizedValue(data[original], data[prefix + 'En'], data[prefix + 'PtBr']));
    });
  }

  function updateLangNames(lang) {
    let names = null;
    try { names = new Intl.DisplayNames([lang], { type: 'language' }); } catch (error) { /* Eski tarayıcıda yalnız dilin kendi adı görünür. */ }
    const codes = { pt: 'pt-PT', zh: 'zh-Hans' };
    langButtons.forEach(function (button) {
      const code = button.dataset.setLang;
      const own = button.querySelector('.lang-name').textContent;
      const small = button.querySelector('.lang-local');
      const local = names ? names.of(codes[code] || code) : '';
      const title = local.charAt(0).toLocaleUpperCase(lang) + local.slice(1);
      small.textContent = code === lang || title === own ? '' : title;
      small.lang = lang;
      if (code !== lang) return;
      const short = own.replace(/\s*\(.*\)/, '');
      if (langCurrent) langCurrent.textContent = short;
      if (drawerLangToggle) drawerLangToggle.querySelector('.drawer-lang-current').textContent = own;
    });
  }

  function applyLang(lang) {
    const previous = activeLang;
    activeLang = lang;
    docEl.lang = lang;
    docEl.dataset.activeLang = lang;
    document.querySelectorAll('[data-en], [data-pt-br]').forEach(function (element) {
      const data = element.dataset;
      if (data.tr === undefined) data.tr = element.innerHTML;
      const html = localizedValue(data.tr, data.en, data.ptBr);
      if (element.innerHTML !== html) element.innerHTML = html;
    });
    translateAttribute('aria-label', 'label');
    translateAttribute('alt', 'alt');
    updateThemeLabel();

    const langSections = Array.from(document.querySelectorAll('[data-lang]'));
    // Kendi bölümü olmayan dil, İngilizce bölümü çevrilmiş olarak gösterir.
    const sectionLang = langSections.some(function (section) { return section.dataset.lang === lang; }) ? lang : 'en';
    langSections.forEach(function (section) {
      section.hidden = section.dataset.lang !== sectionLang;
      if (section.dataset.lang === 'en') translateSection(section);
    });
    docEl.classList.add('lang-ready');
    localizeScreens(lang);
    langButtons.forEach(function (button) {
      const checked = String(button.dataset.setLang === lang);
      button.setAttribute(button.getAttribute('role') === 'menuitemradio' ? 'aria-checked' : 'aria-pressed', checked);
    });
    updateLangNames(lang);

    localizeStaticRoutes();
    docEl.classList.remove('lang-wait');
    if (previous !== lang) {
      listeners.forEach(function (listener) { listener(lang); });
      if (typeof window.__supportBotRefresh === 'function') window.__supportBotRefresh();
    }
  }

  function closeLangMenu(returnFocus) {
    if (!langMenu || langMenu.hidden) return;
    langMenu.hidden = true;
    langToggle.setAttribute('aria-expanded', 'false');
    if (returnFocus) langToggle.focus({ preventScroll: true });
  }

  langButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      const lang = button.dataset.setLang;
      if (!supportedLangs.includes(lang)) return;
      requestLang(lang);
      savePreference(langKey, lang);
      if (drawerPanel && drawerPanel.contains(button)) {
        showDrawerLangs(false);
      } else {
        closeLangMenu(true);
      }
    });
  });

  if (langToggle && langMenu) {
    const items = langButtons.filter(function (button) { return langMenu.contains(button); });
    const openLangMenu = function (item) {
      langMenu.hidden = false;
      langToggle.setAttribute('aria-expanded', 'true');
      item.focus({ preventScroll: true });
    };

    langToggle.addEventListener('click', function () {
      if (langMenu.hidden) {
        const current = items.find(function (item) { return item.dataset.setLang === activeLang; });
        openLangMenu(current || items[0]);
      } else {
        closeLangMenu(true);
      }
    });
    langToggle.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      openLangMenu(event.key === 'ArrowDown' ? items[0] : items[items.length - 1]);
    });
    langMenu.addEventListener('keydown', function (event) {
      const index = items.indexOf(document.activeElement);
      let next;
      switch (event.key) {
        case 'ArrowDown': next = (index + 1) % items.length; break;
        case 'ArrowUp': next = (index - 1 + items.length) % items.length; break;
        // Menü iki sütundur; sağ ve sol ok yandaki dile geçer.
        case 'ArrowRight':
        case 'ArrowLeft': next = (index + items.length / 2) % items.length; break;
        case 'Home': next = 0; break;
        case 'End': next = items.length - 1; break;
        case 'Escape':
          event.preventDefault();
          closeLangMenu(true);
          return;
        case 'Tab':
          closeLangMenu(true);
          return;
        default: return;
      }
      event.preventDefault();
      items[next].focus({ preventScroll: true });
    });
    document.addEventListener('click', function (event) {
      if (!langSwitch.contains(event.target)) closeLangMenu(langMenu.contains(document.activeElement));
    });
    document.addEventListener('focusin', function (event) {
      if (!langSwitch.contains(event.target)) closeLangMenu(false);
    });
  }

  // ── Ortak dialog yönetimi ──
  function unlockOverlay(dialog) {
    openDialogs.delete(dialog);
    document.body.classList.toggle('overlay-open', openDialogs.size > 0);
  }

  function openOverlay(dialog, initialFocus) {
    if (dialog.open) return;
    dialog.showModal();
    openDialogs.add(dialog);
    document.body.classList.add('overlay-open');
    if (initialFocus) initialFocus.focus({ preventScroll: true });
  }

  function closeOverlay(dialog, returnFocus) {
    if (!dialog.open) return;
    dialog.close();
    unlockOverlay(dialog);
    if (returnFocus) returnFocus.focus({ preventScroll: true });
  }

  document.addEventListener('close', function (event) {
    const dialog = event.target;
    if (openDialogs.has(dialog) && !dialog.open) unlockOverlay(dialog);
  }, true);

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Tab' || !openDialogs.size) return;
    const dialog = event.target.closest('dialog');
    if (!openDialogs.has(dialog)) return;
    const items = Array.from(dialog.querySelectorAll('a[href], button, input, select, textarea, [tabindex]'))
      .filter(function (item) { return item.tabIndex >= 0 && !item.matches(':disabled') && item.getClientRects().length; });
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || document.activeElement !== (event.shiftKey ? first : last)) return;
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  });

  if (drawer && drawerToggle && typeof drawer.showModal === 'function') {
    const drawerClose = drawer.querySelector('.drawer-close');
    const mobile = window.matchMedia('(max-width: 900px)');
    const closeDrawer = function (returnFocus) {
      drawerToggle.setAttribute('aria-expanded', 'false');
      closeOverlay(drawer, returnFocus || drawerToggle);
    };

    docEl.classList.add('drawer-ready');
    drawerToggle.addEventListener('click', function () {
      openOverlay(drawer, drawerClose);
      drawerToggle.setAttribute('aria-expanded', 'true');
    });
    drawerClose.addEventListener('click', function () { closeDrawer(); });
    drawer.addEventListener('cancel', function (event) {
      event.preventDefault();
      closeDrawer();
    });
    drawer.addEventListener('close', function () {
      if (drawer.open) return;
      drawerToggle.setAttribute('aria-expanded', 'false');
      showDrawerLangs(false);
    });
    drawer.addEventListener('click', function (event) {
      if (event.target === drawer && event.clientX < drawer.getBoundingClientRect().left) {
        closeDrawer();
        return;
      }
      const link = event.target.closest('a[href]');
      if (!link || event.defaultPrevented) return;
      const target = link.getAttribute('href').startsWith('#') ? document.getElementById(link.hash.slice(1)) : null;
      closeDrawer(target);
    });
    mobile.addEventListener('change', function (event) {
      if (!event.matches && drawer.open) closeDrawer(nav.querySelector('.main-nav a'));
    });
  }

  // ── Sabit gezinme ve kaydırma ilerlemesi ──
  if (nav) {
    let scrollFrame = null;
    const syncNav = function () {
      scrollFrame = null;
      const scroll = window.scrollY;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      nav.style.setProperty('--progress', Math.max(0, Math.min(1, scroll / maxScroll)));
      nav.classList.toggle('scrolled', scroll > 12);
    };
    const queueNav = function () {
      if (scrollFrame === null) scrollFrame = requestAnimationFrame(syncNav);
    };
    window.addEventListener('scroll', queueNav, { passive: true });
    window.addEventListener('resize', queueNav, { passive: true });
    window.addEventListener('load', queueNav, { once: true });
    listeners.add(queueNav);
    if ('ResizeObserver' in window) new ResizeObserver(queueNav).observe(document.body);
    queueNav();
  }

  window.ELSite = {
    lang: function () { return activeLang; },
    // Etkin dilin sözlüğü; Türkçe ve İngilizcede yoktur.
    pack: function () { return packs[activeLang]; },
    // Türkçe ve İngilizcesi verilen metnin etkin dildeki karşılığı.
    text: function (turkish, english) { return localizedValue(turkish, english); },
    onLangChange: function (listener) {
      listeners.add(listener);
      return function () { listeners.delete(listener); };
    },
    openOverlay,
    closeOverlay,
    usePhysicalHtmlLinks,
    localizeStaticRoutes
  };

  let savedLang;
  try {
    savedLang = localStorage.getItem(langKey) || localStorage.getItem('el-finans-privacy-language');
  } catch (error) { /* Depolama kapalı olabilir. */ }
  const available = !langButtons.length ? supportedLangs : langButtons.map(function (button) { return button.dataset.setLang; });
  const preferredLang = docEl.dataset.embedLang || savedLang || browserLang();
  const initialLang = available.includes(preferredLang) ? preferredLang : docEl.lang;
  requestLang(supportedLangs.includes(initialLang) ? initialLang : 'tr');
  applyTheme(docEl.dataset.theme === 'dark' ? 'dark' : 'light');
})();
