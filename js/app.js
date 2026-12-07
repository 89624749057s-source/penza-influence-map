/* Карта влияния. Пензенская область — статическое приложение */
(function () {
  'use strict';

  var DATA = null;
  var state = {
    view: 'home',
    sector: 'all',
    cat: 'all',
    q: '',
    minPrio: 0,
    onlyVerifiedPhoto: false,
    sort: 'priority',
    favs: {},
    openPerson: null,
    pbCards: false,
    hist: []
  };

  var el = {
    search: document.getElementById('search'),
    panel: document.getElementById('panelBody'),
    inner: document.getElementById('workspaceInner'),
    chips: document.getElementById('sectorChips'),
    catSelect: document.getElementById('catSelect'),
    sortSelect: document.getElementById('sortSelect'),
    foot: document.getElementById('stageFoot'),
    submeta: document.getElementById('submeta'),
    drawer: document.getElementById('drawer'),
    drawerInner: document.getElementById('drawerInner'),
    modal: document.getElementById('modal'),
    modalCard: document.getElementById('modalCard'),
    updated: document.getElementById('updated'),
    favCount: document.getElementById('favCount'),
    backBtn: document.getElementById('backBtn')
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var SECTOR_ORDER = ['Власть', 'Парламент', 'Муниципалитет', 'Бизнес', 'Общество', 'Образование'];

  function sectorColor(s) {
    return (DATA.sector_colors && DATA.sector_colors[s]) || '#8597a8';
  }

  function personById(id) {
    for (var i = 0; i < DATA.people.length; i++) if (DATA.people[i].id === id) return DATA.people[i];
    return null;
  }
  function orgById(id) {
    for (var i = 0; i < DATA.orgs.length; i++) if (DATA.orgs[i].id === id) return DATA.orgs[i];
    return null;
  }

  /* ---------- фильтры ---------- */
  function filteredPeople() {
    var q = state.q.trim().toLowerCase();
    var out = DATA.people.filter(function (p) {
      if (state.sector !== 'all' && p.sector !== state.sector) return false;
      if (state.cat !== 'all' && p.cats.indexOf(state.cat) < 0) return false;
      if (p.priority.score < state.minPrio) return false;
      if (state.onlyVerifiedPhoto && (!p.photo || p.photo_state === 'нет')) return false;
      if (state.onlyFav) { if (!state.favs[p.id]) return false; }
      if (q) {
        var hay = [p.name, p.position, p.business, p.party, p.group_titles.join(' '), p.facts, p.city,
          p.revenue, p.contacts, p.tenure_years, p.voters, p.committee, p.faction].join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    out.sort(function (a, b) {
      if (state.sort === 'name') return a.name.localeCompare(b.name, 'ru');
      if (state.sort === 'power') return (a.power_rank || 999) - (b.power_rank || 999) || a.name.localeCompare(b.name, 'ru');
      if (state.sort === 'sector') return a.sector.localeCompare(b.sector, 'ru') || b.priority.score - a.priority.score;
      if (state.sort === 'post') return (a.position || '').localeCompare(b.position || '', 'ru') || a.name.localeCompare(b.name, 'ru');
      if (state.sort === 'okrug') {
        var ao = (a.parl && a.parl.okrug) || '';
        var bo = (b.parl && b.parl.okrug) || '';
        return ao.localeCompare(bo, 'ru') || a.name.localeCompare(b.name, 'ru');
      }
      return b.priority.score - a.priority.score || a.name.localeCompare(b.name, 'ru');
    });
    return out;
  }

  function filteredCompanies() {
    var q = state.q.trim().toLowerCase();
    return DATA.companies.filter(function (c) {
      if (state.cat !== 'all' && c.cat !== state.cat) return false;
      if (state.q && (c.name + ' ' + c.profile + ' ' + c.inn).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }

  /* ---------- история навигации (кнопка «Назад») ---------- */
  function snapshot() {
    return {
      view: state.view, cat: state.cat, sector: state.sector, q: state.q,
      minPrio: state.minPrio, sort: state.sort, person: state.openPerson || ''
    };
  }
  function pushHistory() {
    state.hist.push(snapshot());
    if (state.hist.length > 40) state.hist.shift();
    updateBackBtn();
  }
  function goBack() {
    if (!state.hist.length) { updateBackBtn(); return; }
    var s = state.hist.pop();
    state.view = s.view || 'home';
    state.cat = s.cat || 'all';
    state.sector = s.sector || 'all';
    state.q = s.q || '';
    state.minPrio = s.minPrio || 0;
    state.sort = s.sort || 'priority';
    if (el.search) el.search.value = state.q;
    if (el.sortSelect) el.sortSelect.value = state.sort;
    closeDrawer();
    renderPanel(); renderChips(); renderStage();
    if (s.person) { var p = personById(s.person); if (p) openPerson(s.person); }
    updateBackBtn();
  }
  function updateBackBtn() {
    if (!el.backBtn) return;
    if (state.hist.length) {
      el.backBtn.classList.add('on');
      el.backBtn.setAttribute('aria-label', 'Назад: ' + (state.hist[state.hist.length - 1].view || 'предыдущая страница'));
    } else {
      el.backBtn.classList.remove('on');
    }
  }

  /* ---------- карточка человека ---------- */
  function plural(n, one, few, many) {
    n = Math.abs(n) % 100;
    var n1 = n % 10;
    if (n > 10 && n < 20) return many;
    if (n1 > 1 && n1 < 5) return few;
    if (n1 === 1) return one;
    return many;
  }
  function fmtNum(n) {
    if (n === null || n === undefined || n === '') return '';
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function photoHtml(p) {
    if (p.photo && p.photo_state !== 'нет') {
      return '<div class="avatar"><img src="' + esc(p.photo) + '" data-photo="' + esc(p.photo) + '" alt="' + esc(p.name) + '" loading="lazy"></div>';
    }
    return '<div class="avatar">' + esc(p.initials) + '</div>';
  }

  function linkList(sources) {
    if (!sources || !sources.length) return '';
    return '<div class="linklist">' + sources.map(function (s) {
      var u = s.url || '';
      if (/^https?:\/\//i.test(u)) {
        return '<a href="' + esc(u) + '" target="_blank" rel="noopener">↗ ' + esc(s.title || u) + '</a>';
      }
      return '<span class="src">• ' + esc(s.title || 'источник') + '</span>';
    }).join('') + '</div>';
  }

  function srcList(items) {
    return (items || []).map(function (it) {
      var s = (it && it.sources) || [];
      var main = it.what || it.company || it.person || it.topic || it.name || '';
      var rest = it.area || it.note || it.role || it.relation || it.fact || '';
      var extra = [];
      if (it.inn) extra.push('ИНН ' + it.inn);
      if (it.revenue) extra.push('оборот ' + it.revenue);
      var h = '<li><b>' + esc(main) + '</b>';
      if (rest) h += ' — ' + esc(rest);
      if (extra.length) h += ' (' + esc(extra.join(', ')) + ')';
      h += '</li>';
      return h;
    }).join('');
  }

  /* ---------- досье «Власть» ---------- */
  function powerDossierHtml(p) {
    var w = p.power || {};
    var h = '';
    var kv = [];
    if (p.power_rank_title) kv.push(['Уровень', p.power_rank_title]);
    if (w.tenure_start) kv.push(['В должности с', w.tenure_start]);
    if (w.tenure_note) kv.push(['Срок и предыдущая должность', w.tenure_note]);
    if (kv.length) {
      h += '<div class="block"><h5>Должность и биография</h5>' +
        kv.map(function (x) { return '<div class="kv"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') +
        (w.bio ? '<p style="margin-top:8px">' + esc(w.bio) + '</p>' : '') +
        (w.career_path ? '<p><b>Как добился должности:</b> ' + esc(w.career_path) + '</p>' : '') +
        '</div>';
    } else if (w.bio || w.career_path) {
      h += '<div class="block"><h5>Должность и биография</h5>' +
        (w.bio ? '<p>' + esc(w.bio) + '</p>' : '') +
        (w.career_path ? '<p><b>Как добился должности:</b> ' + esc(w.career_path) + '</p>' : '') + '</div>';
    }

    if (w.relatives && w.relatives.length) {
      h += '<div class="block"><h5>Родственники и близкий круг</h5><ul>' + srcList(w.relatives) + '</ul></div>';
    }
    if (w.property && w.property.length) {
      h += '<div class="block"><h5>Имущество</h5><ul>' + srcList(w.property) + '</ul></div>';
    }
    if (w.relatives_business && w.relatives_business.length) {
      h += '<div class="block"><h5>Бизнес близких родственников</h5><ul>' + srcList(w.relatives_business) + '</ul></div>';
    }
    if (w.sensitive && w.sensitive.length) {
      h += '<div class="block"><h5>Чувствительные данные</h5><ul>' + srcList(w.sensitive) + '</ul></div>';
    }
    var cn = w.contacts_nl || {};
    if (cn.status || cn.note) {
      h += '<div class="block"><h5>Контакт с «Новыми людьми»</h5>' +
        '<div class="kv"><b>Статус</b><span>' + esc(cn.status || 'не подтверждено') + '</span></div>' +
        (cn.note ? '<p>' + esc(cn.note) + '</p>' : '') + linkList(cn.sources) + '</div>';
    }
    if (w.education) {
      h += '<div class="block"><h5>Образование</h5><p>' + esc(w.education) + '</p></div>';
    }
    if (w.career_before) {
      h += '<div class="block"><h5>Где работал раньше</h5><p>' + esc(w.career_before) + '</p></div>';
    }
    if (w.hobbies) {
      h += '<div class="block"><h5>Увлечения и хобби</h5><p>' + esc(w.hobbies) + '</p></div>';
    }
    if (w.social && w.social.length) {
      h += '<div class="block"><h5>Соцсети и активность</h5><ul>' + w.social.map(function (s) {
        var t = s.type ? esc(s.type) : '';
        var u = s.url || '';
        var n = s.note ? esc(s.note) : '';
        var head = (t + (s.url ? ' ' : '')).trim();
        return '<li>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + head + '</a>' : head) +
          (n ? ' — ' + n : '') + '</li>';
      }).join('') + '</ul></div>';
    }
    if (w.talk_topics) {
      h += '<div class="block"><h5>О чём говорить</h5><p>' + esc(w.talk_topics) + '</p></div>';
    }
    if (w.public_statements) {
      h += '<div class="block"><h5>Публичные заявления</h5><p>' + esc(w.public_statements) + '</p></div>';
    }
    if (w.style) {
      h += '<div class="block"><h5>Стиль и публичный образ</h5><p>' + esc(w.style) + '</p></div>';
    }
    if (w.family_social) {
      h += '<div class="block"><h5>Семья и дети</h5><p>' + esc(w.family_social) + '</p></div>';
    }
    var pc = w.public_contacts || {};
    var pcv = [];
    if (pc.phone) pcv.push(['Телефон', pc.phone]);
    if (pc.email) pcv.push(['Email', pc.email]);
    if (pc.tg) pcv.push(['Telegram', pc.tg]);
    if (pc.vk) pcv.push(['ВК', pc.vk]);
    if (pc.site) pcv.push(['Сайт/приёмная', pc.site]);
    if (pcv.length || pc.comment) {
      h += '<div class="block"><h5>Контакты</h5>' +
        pcv.map(function (x) { return '<div class="kv"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') +
        (pc.comment ? '<p>' + esc(pc.comment) + '</p>' : '') + '</div>';
    }
    if (w.sources && w.sources.length) {
      h += '<div class="block"><h5>Источники по персоне</h5><div class="linklist">' +
        w.sources.map(function (s) {
          var u = s.url || '';
          return '<div>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(s.title || u) + '</a>' : esc(s.title || '')) + '</div>';
        }).join('') + '</div></div>';
    }
    if (w.note) {
      h += '<div class="block"><h5>Что не подтверждено</h5><p>' + esc(w.note) + '</p></div>';
    }
    return h;
  }

  /* ---------- единое досье по образцу категории «Власть» ---------- */
  function dossierGeneralHtml(d) {
    if (!d) return '';
    var h = '';
    var kv = [];
    if (d.post) kv.push(['Должность', d.post]);
    if (d.tenure_start) kv.push(['В должности с', d.tenure_start]);
    if (d.tenure_note) kv.push(['Срок и предыдущая должность', d.tenure_note]);
    if (d.birth) kv.push(['Дата рождения', d.birth]);
    if (kv.length) {
      h += '<div class="block"><h5>Должность и биография</h5>' +
        kv.map(function (x) { return '<div class="kv"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') +
        (d.bio ? '<p style="margin-top:8px">' + esc(d.bio) + '</p>' : '') +
        (d.career_path ? '<p><b>Как добился должности:</b> ' + esc(d.career_path) + '</p>' : '') +
        '</div>';
    } else if (d.bio || d.career_path) {
      h += '<div class="block"><h5>Должность и биография</h5>' +
        (d.bio ? '<p>' + esc(d.bio) + '</p>' : '') +
        (d.career_path ? '<p><b>Как добился должности:</b> ' + esc(d.career_path) + '</p>' : '') + '</div>';
    }
    if (d.education) h += '<div class="block"><h5>Образование</h5><p>' + esc(d.education) + '</p></div>';
    if (d.career_before) h += '<div class="block"><h5>Где работал раньше</h5><p>' + esc(d.career_before) + '</p></div>';
    if (d.relatives && d.relatives.length) {
      h += '<div class="block"><h5>Родственники и близкий круг</h5><ul>' + srcList(d.relatives) + '</ul></div>';
    }
    if (d.property && d.property.length) {
      h += '<div class="block"><h5>Имущество</h5><ul>' + srcList(d.property) + '</ul></div>';
    }
    if (d.relatives_business) h += '<div class="block"><h5>Бизнес близких родственников</h5><p>' + esc(d.relatives_business) + '</p></div>';
    if (d.sensitive && d.sensitive.length) {
      h += '<div class="block"><h5>Чувствительные данные</h5><ul>' + srcList(d.sensitive) + '</ul></div>';
    }
    var cn = d.contacts_nl || {};
    if (cn.status || cn.note) {
      h += '<div class="block"><h5>Контакт с «Новыми людьми»</h5>' +
        '<div class="kv"><b>Статус</b><span>' + esc(cn.status || 'не подтверждено') + '</span></div>' +
        (cn.note ? '<p>' + esc(cn.note) + '</p>' : '') + linkList(cn.sources) + '</div>';
    }
    if (d.hobbies) h += '<div class="block"><h5>Увлечения и хобби</h5><p>' + esc(d.hobbies) + '</p></div>';
    if (d.social && d.social.length) {
      h += '<div class="block"><h5>Соцсети и активность</h5><ul>' + d.social.map(function (s) {
        var t = s.type ? esc(s.type) : '';
        var u = s.url || '';
        var n = s.note ? esc(s.note) : '';
        var head = (t + (s.url ? ' ' : '')).trim();
        return '<li>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + head + '</a>' : head) +
          (n ? ' — ' + n : '') + '</li>';
      }).join('') + '</ul></div>';
    }
    if (d.talk_topics) h += '<div class="block"><h5>О чём говорить</h5><p>' + esc(d.talk_topics) + '</p></div>';
    if (d.public_statements) h += '<div class="block"><h5>Публичные заявления</h5><p>' + esc(d.public_statements) + '</p></div>';
    if (d.style) h += '<div class="block"><h5>Стиль и публичный образ</h5><p>' + esc(d.style) + '</p></div>';
    if (d.family_social) h += '<div class="block"><h5>Семья и дети</h5><p>' + esc(d.family_social) + '</p></div>';
    var pc = d.public_contacts || {};
    var pcv = [];
    if (pc.phone) pcv.push(['Телефон', pc.phone]);
    if (pc.email) pcv.push(['Email', pc.email]);
    if (pc.tg) pcv.push(['Telegram', pc.tg]);
    if (pc.vk) pcv.push(['ВК', pc.vk]);
    if (pc.site) pcv.push(['Сайт/приёмная', pc.site]);
    if (pc.other) pcv.push(['Прочее', pc.other]);
    if (pcv.length || pc.comment) {
      h += '<div class="block"><h5>Контакты</h5>' +
        pcv.map(function (x) { return '<div class="kv"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') +
        (pc.comment ? '<p>' + esc(pc.comment) + '</p>' : '') + '</div>';
    }
    if (d.sources && d.sources.length) {
      h += '<div class="block"><h5>Источники по персоне</h5><div class="linklist">' +
        d.sources.map(function (s) {
          var u = s.url || '';
          return '<div>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(s.title || u) + '</a>' : esc(s.title || '')) + '</div>';
        }).join('') + '</div></div>';
    }
    if (d.note) h += '<div class="block"><h5>Что не подтверждено</h5><p>' + esc(d.note) + '</p></div>';
    return h;
  }

  /* универсальное досье: депутат ЗС или федеральный уровень */
  function dossierHtml(rec, opts) {
    opts = opts || {};
    var h = '';
    var kv = [];
    if (rec.post) kv.push(['Должность', rec.post]);
    if (rec.okrug) kv.push(['Округ / рег. группа', rec.okrug]);
    if (rec.committees) kv.push(['Комитеты', rec.committees]);
    if (rec.elected) kv.push(['Избран', rec.elected]);
    if (rec.basis) kv.push(['Основание', rec.basis]);
    if (rec.mandate_status) kv.push(['Статус мандата', rec.mandate_status]);
    if (rec.agency) kv.push(['Ведомство', rec.agency]);
    if (rec.appointed) kv.push(['Назначен / избран', rec.appointed]);
    if (rec.link_to_region) kv.push(['Связь с регионом', rec.link_to_region]);
    if (rec.region_kind) kv.push(['Тип связи', rec.region_kind === 'born_in_penza' ? 'родом из Пензенской области' : 'работал в Пензенской области']);
    if (kv.length) {
      h += '<div class="block"><h5>Должность и статус</h5>' +
        kv.map(function (x) { return '<div class="kv"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') +
        '</div>';
    }
    if (rec.bio) h += '<div class="block"><h5>Краткая биография</h5><p>' + esc(rec.bio) + '</p></div>';
    if (rec.career) h += '<div class="block"><h5>Путь к должности</h5><p>' + esc(rec.career) + '</p></div>';
    if (rec.education) h += '<div class="block"><h5>Образование</h5><p>' + esc(rec.education) + '</p></div>';
    if (rec.family) h += '<div class="block"><h5>Семья, дети, родственники</h5><p>' + esc(rec.family) + '</p></div>';
    if (rec.property) h += '<div class="block"><h5>Имущество</h5><p>' + esc(rec.property) + '</p></div>';
    if (rec.business) h += '<div class="block"><h5>Бизнес</h5><p>' + esc(rec.business) + '</p></div>';
    if (rec.relatives) h += '<div class="block"><h5>Родственные связи</h5><p>' + esc(rec.relatives) + '</p></div>';
    if (rec.sensitive && rec.sensitive.length) {
      h += '<div class="block"><h5>Чувствительные данные</h5><ul>' + rec.sensitive.map(function (s) {
        var v = typeof s === 'string' ? s : ((s.fact || '') + (s.topic ? ' (' + s.topic + ')' : ''));
        return '<li>' + esc(v) + '</li>';
      }).join('') + '</ul></div>';
    }
    if (rec.hobbies) h += '<div class="block"><h5>Увлечения и хобби</h5><p>' + esc(rec.hobbies) + '</p></div>';
    if (rec.social && rec.social.length) {
      h += '<div class="block"><h5>Соцсети и активность</h5><ul>' + rec.social.map(function (s) {
        var t = s.type ? esc(s.type) : '';
        var u = s.url || '';
        var n = s.note ? esc(s.note) : '';
        var head = (t + (u ? ' ' : '')).trim();
        return '<li>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + head + '</a>' : head) + (n ? ' — ' + n : '') + '</li>';
      }).join('') + '</ul></div>';
    }
    if (rec.talk_topics) h += '<div class="block"><h5>О чём говорить</h5><p>' + esc(rec.talk_topics) + '</p></div>';
    if (rec.style) h += '<div class="block"><h5>Стиль и публичный образ</h5><p>' + esc(rec.style) + '</p></div>';
    var c = rec.contacts;
    if (c && (typeof c === 'string' ? c : Object.keys(c).length)) {
      h += '<div class="block"><h5>Контакты</h5>';
      if (typeof c === 'string') h += '<p>' + esc(c) + '</p>';
      else {
        h += Object.keys(c).map(function (k) {
          return '<div class="kv"><b>' + esc(k) + '</b><span>' + esc(c[k]) + '</span></div>';
        }).join('');
      }
      h += '</div>';
    }
    if (rec.sources && rec.sources.length) {
      h += '<div class="block"><h5>Источники по персоне</h5><div class="linklist">' +
        rec.sources.map(function (s) {
          var u = s.url || '';
          return '<div>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(s.title || u) + '</a>' : esc(s.title || '')) + '</div>';
        }).join('') + '</div></div>';
    }
    if (rec.note) h += '<div class="block"><h5>Что не подтверждено</h5><p>' + esc(rec.note) + '</p></div>';
    return h;
  }

  function personCard(p) {
    var tags = [];
    if (p.cats.length) {
      p.cats.forEach(function (c) {
        var cat = DATA.categories.filter(function (x) { return x.id === c; })[0];
        if (cat) tags.push('<span class="tag solid" style="background:' + sectorColor(cat.sector) + '">' + esc(cat.title) + '</span>');
      });
    }
    if (p.party) tags.push('<span class="tag">' + esc(p.party) + '</span>');
    var meta = [];
    if (p.pb_zone) meta.push(p.pb_zone);
    if (p.age) meta.push(p.age + ' лет');
    if (p.city) meta.push(p.city);
    if (p.tenure_years) meta.push('на посту ' + p.tenure_years + ' ' + plural(p.tenure_years, 'год', 'года', 'лет'));
    if (p.voters) meta.push('избирателей: ' + fmtNum(p.voters) + (p.voters_basis === 'население' ? ' (население)' : ''));
    if (p.revenue) meta.push('оборот ' + p.revenue);
    if (p.employees) meta.push(p.employees + ' работн.');
    if (p.contact_status) meta.push(p.contact_status);
    var pr = p.priority.score;
    var isContact = p.role === 'contact';
    return '<article class="card" data-person="' + p.id + '" tabindex="0">' +
      '<div class="card-top">' + photoHtml(p) +
      '<div style="min-width:0"><h4>' + esc(p.name) + '</h4>' +
      '<div class="role">' + esc(p.pb_position || p.position || '—') + '</div></div></div>' +
      '<div class="tags">' + tags.join('') + '</div>' +
      (meta.length ? '<div class="meta">' + esc(meta.join(' · ')) + '</div>' : '') +
      '<div class="reason">' + esc(p.priority.reason) + '</div>' +
      (isContact ? '<div class="prio zero">КОНТАКТ</div>'
        : '<div class="prio' + (pr === 0 ? ' zero' : '') + '">' + pr + '<small>/100</small></div>') +
      '</article>';
  }

  function companyCard(c) {
    var p = personById(c.person);
    var meta = [];
    if (c.inn) meta.push('ИНН ' + c.inn);
    if (c.revenue) meta.push('оборот ' + c.revenue);
    if (c.employees) meta.push(c.employees + ' работн.');
    if (c.profile) meta.push(c.profile);
    return '<article class="card" data-company="' + esc(c.id) + '" data-person="' + esc(c.person) + '" tabindex="0">' +
      '<div class="card-top">' +
      '<div class="avatar" style="width:46px;height:46px;border-radius:10px;background:#eef3f4">' + (c.name.replace(/[^А-Яа-яA-Za-z0-9Ёё]/g, '').slice(0, 2) || 'КО') + '</div>' +
      '<div style="min-width:0"><h4>' + esc(c.name) + '</h4>' +
      '<div class="role">' + esc(p ? p.name + ' — ' + p.position : 'владелец/руководитель не указан') + '</div></div></div>' +
      (meta.length ? '<div class="meta">' + esc(meta.join(' · ')) + '</div>' : '') +
      '<div class="reason">' + esc(c.priority.reason) + '</div>' +
      '<div class="prio' + (c.priority.score === 0 ? ' zero' : '') + '">' + c.priority.score + '<small>/100</small></div>' +
      '</article>';
  }

  /* ---------- панель фильтров ---------- */
  function renderPanel() {
    var sectorCounts = {};
    DATA.people.forEach(function (p) { sectorCounts[p.sector] = (sectorCounts[p.sector] || 0) + 1; });
    var h = '';
    h += '<h3>Фильтры</h3>';
    h += '<div class="filt"><label>Поиск</label><input type="text" id="fq" value="' + esc(state.q) + '" placeholder="ФИО, должность, компания"></div>';
    h += '<div class="filt"><label>Категория</label><select id="fcat"><option value="all">Все категории</option>';
    DATA.categories.forEach(function (c) {
      var n = DATA.people.filter(function (p) { return p.cats.indexOf(c.id) >= 0; }).length;
      h += '<option value="' + c.id + '"' + (state.cat === c.id ? ' selected' : '') + '>' + esc(c.title) + ' (' + n + ')</option>';
    });
    h += '</select></div>';
    h += '<div class="filt"><label>Приоритет как кандидат — от</label><div class="range-row">' +
      '<input type="range" id="fprio" min="0" max="100" step="5" value="' + state.minPrio + '">' +
      '<span class="range-val" id="fprioval">' + state.minPrio + '</span></div></div>';
    h += '<label class="check"><input type="checkbox" id="fphoto"' + (state.onlyVerifiedPhoto ? ' checked' : '') + '> только с подтверждённым фото</label>';
    h += '<label class="check"><input type="checkbox" id="ffav"' + (state.onlyFav ? ' checked' : '') + '> только избранные</label>';

    h += '<h3>Сферы</h3>';
    SECTOR_ORDER.forEach(function (s) {
      if (!sectorCounts[s]) return;
      h += '<div class="legend-line"><span class="dot" style="background:' + sectorColor(s) + '"></span>' + esc(s) + ' — ' + sectorCounts[s] + '</div>';
    });

    h += '<h3>Категории</h3>';
    DATA.categories.forEach(function (c) {
      var n = DATA.people.filter(function (p) { return p.cats.indexOf(c.id) >= 0; }).length;
      h += '<button class="chip' + (state.cat === c.id ? ' on' : '') + '" data-cat="' + c.id + '" style="margin:3px 4px 3px 0">' +
        '<span class="dot" style="background:' + sectorColor(c.sector) + '"></span>' + esc(c.title) + ' <span class="n">' + n + '</span></button>';
    });

    h += '<h3>Как читать приоритет</h3>';
    h += '<div class="legend-line"><span class="dot" style="background:#0ba8a2"></span> 100 — партийная фигура «Новых людей»</div>';
    h += '<div class="legend-line"><span class="dot" style="background:#8fd8d4"></span> 40–70 — возможный кандидат, нужны проверки</div>';
    h += '<div class="legend-line"><span class="dot" style="background:#b0b0b0"></span> 0–20 — исключён по правилам USER.md</div>';
    h += '<div class="legend-line" style="margin-top:8px">Членство в ТПП, «Деловой России» и «Опоре России» исключением не является — при отсутствии членства в другой партии это потенциальные кандидаты. Приоритет повышают благотворительность, общественная деятельность, участие в прошлых выборах и активные личные и рабочие соцсети.</div>';

    el.panel.innerHTML = h;

    var fq = $('#fq'), fcat = $('#fcat'), fprio = $('#fprio'), fphoto = $('#fphoto'), ffav = $('#ffav');
    if (fq) fq.addEventListener('input', function () { state.q = fq.value; renderStage(); });
    if (fcat) fcat.addEventListener('change', function () { pushHistory(); state.cat = fcat.value; syncControls(); renderStage(); });
    if (fprio) fprio.addEventListener('input', function () {
      state.minPrio = +fprio.value; $('#fprioval').textContent = fprio.value; renderStage();
    });
    if (fphoto) fphoto.addEventListener('change', function () { state.onlyVerifiedPhoto = fphoto.checked; renderStage(); });
    if (ffav) ffav.addEventListener('change', function () { state.onlyFav = ffav.checked; renderStage(); });
    $$('#panelBody .chip[data-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        var c = b.getAttribute('data-cat');
        pushHistory();
        state.cat = (state.cat === c) ? 'all' : c;
        state.sector = 'all';
        syncControls(); renderStage();
      });
    });
  }

  function syncControls() {
    $$('#panelBody .chip[data-cat]').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-cat') === state.cat);
    });
    if (el.catSelect.value !== state.cat) el.catSelect.value = state.cat;
  }

  /* ---------- чипы секторов ---------- */
  function renderChips() {
    var counts = { all: DATA.people.length };
    DATA.people.forEach(function (p) { counts[p.sector] = (counts[p.sector] || 0) + 1; });
    var h = '<button class="chip' + (state.sector === 'all' ? ' on' : '') + '" data-sector="all">Весь регион <span class="n">' + counts.all + '</span></button>';
    SECTOR_ORDER.forEach(function (s) {
      if (!counts[s]) return;
      h += '<button class="chip' + (state.sector === s ? ' on' : '') + '" data-sector="' + esc(s) + '">' +
        '<span class="dot" style="background:' + sectorColor(s) + '"></span>' + esc(s) + ' <span class="n">' + counts[s] + '</span></button>';
    });
    el.chips.innerHTML = h;
    $$('#sectorChips .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        pushHistory();
        state.sector = b.getAttribute('data-sector');
        renderChips(); renderStage();
      });
    });
  }

  /* ---------- виды ---------- */
  function renderHome() {
    var c = DATA.meta.counts;
    var h = '<section class="hero"><h1>' + esc(DATA.meta.title) + '</h1><p>' + esc(DATA.meta.subtitle) +
      '. Рабочий инструмент переговоров: персоны, организации, связи и оценка пригодности каждого участника как кандидата партии «Новые люди».</p></section>';

    h += '<div class="stats">' +
      '<div class="stat"><b>' + c.people + '</b><span>персон</span></div>' +
      '<div class="stat"><b>' + c.companies + '</b><span>компаний и связок</span></div>' +
      '<div class="stat"><b>' + c.orgs + '</b><span>организаций и институтов</span></div>' +
      '<div class="stat"><b>' + c.links + '</b><span>документированных связей</span></div>' +
      '<div class="stat"><b>' + DATA.categories.length + '</b><span>категорий</span></div>' +
      '</div>';

    h += '<div class="note">' + esc(DATA.meta.disclaimer) + '</div>';

    h += '<div class="sec-title">Категории</div><div class="catgrid">';
    DATA.categories.forEach(function (cat) {
      var n = DATA.people.filter(function (p) { return p.cats.indexOf(cat.id) >= 0; }).length;
      h += '<div class="catcard" data-go="' + cat.id + '" style="border-top-color:' + sectorColor(cat.sector) + '">' +
        '<b>' + esc(cat.title) + '</b><p>' + esc(cat.desc) + '</p><div class="n">' + n + ' персон</div></div>';
    });
    h += '</div>';

    var candN = DATA.people.filter(function (p) { return p.cats.indexOf('cand') >= 0; }).length;
    h += '<div class="sec-title">Потенциальные кандидаты «Новых людей»</div>' +
      '<div class="note">Персоны с приоритетом 55 и выше вынесены в отдельную категорию — она стоит последней в списке категорий. ' +
      'Откройте её, чтобы увидеть весь список карточек с оценкой и обоснованием. ' +
      '<a href="#" data-go-cand="1">Показать ' + candN + ' потенциальных кандидатов →</a></div>';

    h += '<div class="sec-title">Как считается приоритет</div>' +
      '<table class="tbl"><tr><th>Диапазон</th><th>Значение</th></tr>' +
      '<tr><td>100</td><td>партийная фигура «Новых людей» или прошёл строгий фильтр проверки 29.10.2026 — контакт можно делать сейчас</td></tr>' +
      '<tr><td>55–70</td><td>реальный кандидат: нет партийной и государственной истории, есть публичный контакт, требуется юридическая проверка</td></tr>' +
      '<tr><td>30–50</td><td>полезный контакт или ресурс, но не кандидат (возраст, публичный статус)</td></tr>' +
      '<tr><td>0</td><td>исключён: депутат, член другой партии, госструктура и муниципальные органы, судимость, иноагент, возраст 60+, список исключений 30.10.2026</td></tr>' +
      '<tr><td>бонусы</td><td>+15 благотворительность, +15 общественная деятельность, +10 участие в прошлых выборах, +10 активные личные и рабочие соцсети; членство в ТПП, «Деловой России», «Опоре России» — +5 и не является исключением</td></tr>' +
      '</table>';
    el.inner.innerHTML = h;
    $$('.catcard[data-go]').forEach(function (cc) {
      cc.addEventListener('click', function () {
        pushHistory();
        state.cat = cc.getAttribute('data-go'); state.sector = 'all';
        setView('people'); renderPanel(); renderChips(); renderStage();
      });
    });
    var cl = el.inner.querySelector('[data-go-cand]');
    if (cl) cl.addEventListener('click', function (e) {
      e.preventDefault();
      pushHistory();
      state.cat = 'cand'; state.sector = 'all';
      setView('people'); renderPanel(); renderChips(); renderStage();
    });
  }

  /* группировка по уровню должности внутри любой категории */
  function lvlOf(p, cat) {
    var l = (p.lvl || {})[cat];
    if (l) return l;
    return { title: 'Прочие', rank: 50, unit: '', parent: '' };
  }

  /* ---------- Политбюро-PNZ: слайды презентации ---------- */
  var PB_SLIDES = [
    { file: 'slides/slide1_team.png', title: 'Команда губернатора Пензенской области и команда «Наследия»' },
    { file: 'slides/slide2_newteam.png', title: 'Новая команда: министерский блок, юридически-силовой, административный, федеральный уровень' },
    { file: 'slides/slide3_oldteam.png', title: 'Старая команда: министерский блок, идеологический блок и СМИ, блок бизнеса' }
  ];

  function renderPolitburo() {
    var h = '<div class="sec-title">Политбюро-PNZ — презентация</div>';
    h += '<div class="note">Три слайда презентации «Команда губернатора / Новая команда / Старая команда». ' +
      'Щёлкните по слайду, чтобы открыть его целиком.</div>';
    h += '<div class="slides">';
    PB_SLIDES.forEach(function (s, i) {
      h += '<figure class="slide"><figcaption>' + (i + 1) + '. ' + esc(s.title) + '</figcaption>' +
        '<img src="' + esc(s.file) + '" alt="' + esc(s.title) + '" loading="lazy" data-slide="' + i + '"></figure>';
    });
    h += '</div>';
    h += '<div class="note" style="margin-top:14px">' +
      'Слайды собраны из карточек 89 персон категории. ' +
      '<a href="#" data-pb-cards="1">Показать карточки персон</a> — поиск, фильтры и досье работают по ним.</div>';
    el.inner.innerHTML = h;
    var link = el.inner.querySelector('[data-pb-cards]');
    if (link) link.addEventListener('click', function (e) {
      e.preventDefault();
      state.pbCards = true;
      renderPeople();
    });
    $$('.slide img').forEach(function (img) {
      img.addEventListener('click', function () {
        var s = PB_SLIDES[Number(img.getAttribute('data-slide'))];
        el.modalCard.innerHTML = '<div style="font-weight:700;margin-bottom:10px">' + esc(s.title) + '</div>' +
          '<img src="' + esc(s.file) + '" alt="' + esc(s.title) + '" style="width:100%;border-radius:8px">';
        el.modal.classList.add('open');
      });
    });
  }

  function renderPeople() {
    if (state.cat === 'politburo' && !state.pbCards) { renderPolitburo(); return; }
    if (state.cat === 'politburo' && state.pbCards) {
      var back = '<div class="note"><a href="#" data-pb-slides="1">← К слайдам презентации</a></div>';
      var list = filteredPeople();
      el.inner.innerHTML = back + '<div class="grid">' + list.map(personCard).join('') + '</div>';
      var bl = el.inner.querySelector('[data-pb-slides]');
      if (bl) bl.addEventListener('click', function (e) { e.preventDefault(); state.pbCards = false; renderPeople(); });
      return;
    }
    var list = filteredPeople();
    if (!list.length) {
      el.inner.innerHTML = '<div class="empty">Ничего не найдено. Измените фильтры или поисковый запрос.</div>';
      return;
    }
    var cat = state.cat;
    if (cat === 'power') { renderPowerList(list); return; }
    if (cat === 'districts') { renderDistricts(list); return; }
    if (cat === 'big' || cat === 'sme') { renderBusiness(list, cat); return; }
    if (cat === 'cand') { renderCandidates(list); return; }
    if (cat !== 'all' && list.some(function (p) { return (p.lvl || {})[cat]; })) {
      var byLevel = {};
      list.forEach(function (p) {
        var l = lvlOf(p, cat);
        if (!byLevel[l.title]) byLevel[l.title] = { rank: l.rank, units: {} };
        var u = l.unit || '';
        if (!byLevel[l.title].units[u]) byLevel[l.title].units[u] = [];
        byLevel[l.title].units[u].push(p);
      });
      var titles = Object.keys(byLevel).sort(function (a, b) {
        return byLevel[a].rank - byLevel[b].rank;
      });
      var catTitle = '';
      DATA.categories.forEach(function (c) { if (c.id === cat) catTitle = c.title; });
      var hh = '<div class="sec-title">' + esc(catTitle) + ' — по уровню должности</div>';
      titles.forEach(function (t) {
        var units = byLevel[t].units;
        var uks = Object.keys(units).sort();
        hh += '<div class="sec-title" style="font-size:13px;margin-top:16px">' + esc(t) +
          ' <span class="n">' + uks.reduce(function (a, u) { return a + units[u].length; }, 0) + '</span></div>';
        uks.forEach(function (u) {
          var arr = units[u].slice().sort(function (a, b) {
            var la = lvlOf(a, cat), lb = lvlOf(b, cat);
            return la.rank - lb.rank || a.name.localeCompare(b.name, 'ru');
          });
          if (u && uks.length > 1) {
            hh += '<div class="sec-title" style="font-size:12px;margin:10px 0 6px;opacity:.85">' + esc(u) + '</div>';
          }
          hh += '<div class="grid">' + arr.map(personCard).join('') + '</div>';
        });
      });
      el.inner.innerHTML = hh;
      return;
    }
    el.inner.innerHTML = '<div class="grid">' + list.map(personCard).join('') + '</div>';
  }

  /* ---------- Районные центры: по числу избирателей в районном центре ---------- */
  function renderDistricts(list) {
    var units = {};
    list.forEach(function (p) {
      var u = (p.lvl && p.lvl.districts && p.lvl.districts.unit) || '';
      if (!units[u]) units[u] = [];
      units[u].push(p);
    });
    var uk = Object.keys(units);
    uk.sort(function (a, b) {
      var va = unitVoters(units[a]), vb = unitVoters(units[b]);
      if (vb !== va) return vb - va;
      return a.localeCompare(b, 'ru');
    });
    var hh = '<div class="sec-title">Районные центры — по числу избирателей, от большего к меньшему</div>';
    hh += '<div class="note">Внутри каждого района: глава администрации, затем его заместители и руководители аппарата. ' +
      'На карточках глав указаны число избирателей в районе и стаж на посту.</div>';
    uk.forEach(function (u) {
      var arr = units[u].slice().sort(function (a, b) {
        var la = lvlOf(a, 'districts'), lb = lvlOf(b, 'districts');
        return la.rank - lb.rank || b.priority.score - a.priority.score ||
          a.name.localeCompare(b.name, 'ru');
      });
      var v = unitVoters(units[u]);
      var head = arr.filter(function (p) { return lvlOf(p, 'districts').rank === 10; })[0];
      hh += '<div class="sec-title" style="font-size:14px;margin-top:18px">' + esc(u) +
        (v ? ' <span class="n">' + fmtNum(v) + ' избирателей' + (head && head.voters_basis === 'население' ? ' (по населению)' : '') + '</span>' : '') +
        ' <span class="n">' + arr.length + '</span></div>';
      hh += '<div class="grid">' + arr.map(personCard).join('') + '</div>';
    });
    el.inner.innerHTML = hh;
  }
  function unitVoters(arr) {
    var v = 0;
    arr.forEach(function (p) { if (p.voters && p.voters > v) v = p.voters; });
    return v;
  }

  /* ---------- Бизнес: уровни приоритета для партии ---------- */
  function renderBusiness(list, cat) {
    var tiers = {};
    list.forEach(function (p) {
      var l = lvlOf(p, cat);
      if (!tiers[l.title]) tiers[l.title] = { rank: l.rank, arr: [] };
      tiers[l.title].arr.push(p);
    });
    var titles = Object.keys(tiers).sort(function (a, b) { return tiers[a].rank - tiers[b].rank; });
    var catTitle = cat === 'big' ? 'Крупный бизнес' : 'МСП';
    var hh = '<div class="sec-title">' + esc(catTitle) + ' — иерархия приоритета для партии «Новые люди»</div>';
    hh += '<div class="note">Уровень A — реальные кандидаты, B — сильные кандидаты, C — рабочий пул, ' +
      'D — низкий потенциал, «Не кандидаты» — ресурс, партнёр или исключение по правилам отбора.</div>';
    titles.forEach(function (t) {
      var arr = tiers[t].arr.slice().sort(function (a, b) {
        return b.priority.score - a.priority.score || a.name.localeCompare(b.name, 'ru');
      });
      hh += '<div class="sec-title" style="font-size:13px;margin-top:16px">' + esc(t) +
        ' <span class="n">' + arr.length + '</span></div>';
      hh += '<div class="grid">' + arr.map(personCard).join('') + '</div>';
    });
    el.inner.innerHTML = hh;
  }

  /* ---------- Потенциальные кандидаты партии ---------- */
  var CAND_TIERS = [
    [76, 1000, 'Уровень A — реальные кандидаты первого выбора, контакт можно делать сейчас'],
    [60, 75, 'Уровень B — сильный кандидат, прошёл строгий фильтр 29.10.2026'],
    [55, 59, 'Уровень C — рабочий пул, требуется юридическая проверка']
  ];
  function renderCandidates(list) {
    var hh = '<div class="sec-title">Потенциальные кандидаты партии «Новые люди»</div>';
    hh += '<div class="note">Все персоны с приоритетом 55 и выше, собранные со всех категорий карты. ' +
      'Уровень A — партийная фигура, B — реальный кандидат, C — сильный кандидат с публичным контактом. ' +
      'Все они требуют юридической проверки перед любым контактом.</div>';
    CAND_TIERS.forEach(function (t) {
      var arr = list.filter(function (p) {
        var s = p.priority.score;
        return s >= t[0] && s <= t[1];
      }).sort(function (a, b) {
        return b.priority.score - a.priority.score || a.name.localeCompare(b.name, 'ru');
      });
      if (!arr.length) return;
      hh += '<div class="sec-title" style="font-size:13px;margin-top:16px">' + esc(t[2]) +
        ' <span class="n">' + arr.length + '</span></div>';
      hh += '<div class="grid">' + arr.map(personCard).join('') + '</div>';
    });
    var low = list.filter(function (p) { return p.priority.score < 55; })
      .sort(function (a, b) { return b.priority.score - a.priority.score; });
    if (low.length) {
      hh += '<div class="sec-title" style="font-size:13px;margin-top:16px">Ниже порога категории (55) — ' +
        'не кандидаты <span class="n">' + low.length + '</span></div>';
      hh += '<div class="grid">' + low.map(personCard).join('') + '</div>';
    }
    el.inner.innerHTML = hh;
  }

  function renderPowerList(list) {
    if (state.cat === 'power' && state.sort === 'priority') {
      list = list.slice().sort(function (a, b) {
        return (a.power_order || 9999) - (b.power_order || 9999);
      });
      var SEC = [
        [10, 'Губернатор'],
        [15, 'Заместители губернатора'],
        [20, 'Председатель правительства'],
        [25, 'Заместители председателя правительства'],
        [30, 'Министры и их заместители'],
        [40, 'Уполномоченные и полномочные представители'],
        [50, 'Прочие лица']
      ];
      var html = '<div class="sec-title">Власть Пензенской области — по уровню должности</div>';
      SEC.forEach(function (s) {
        var block = list.filter(function (p) { return p.power_rank === s[0]; });
        if (!block.length) return;
        html += '<div class="sec-title" style="font-size:13px;margin-top:16px">' + esc(s[1]) +
          ' <span class="n">' + block.length + '</span></div>';
        if (s[0] === 30) {
          // каждый министр — со своими заместителями сразу под ним
          var mins = block.filter(function (p) { return p.power_rank === 30; });
          var deps = block.filter(function (p) { return p.power_rank === 31; });
          mins.forEach(function (m) {
            var own = deps.filter(function (d) { return d.power_parent === m.id; });
            html += '<div class="grid">' + personCard(m) + '</div>';
            if (own.length) {
              html += '<div class="sec-title" style="font-size:12px;margin:8px 0 6px;opacity:.8">заместители: ' +
                esc(m.name) + ' <span class="n">' + own.length + '</span></div>' +
                '<div class="grid">' + own.map(personCard).join('') + '</div>';
            }
          });
          var orphan = deps.filter(function (d) {
            return !mins.some(function (m) { return m.id === d.power_parent; });
          });
          if (orphan.length) {
            html += '<div class="grid">' + orphan.map(personCard).join('') + '</div>';
          }
        } else {
          html += '<div class="grid">' + block.map(personCard).join('') + '</div>';
        }
      });
      el.inner.innerHTML = html;
      return;
    }
    if (state.cat === 'parl') {
      var groups = [
        ['Руководство Законодательного Собрания', function (p) {
          return /Председател(ь|я) Законодательного|заместител[ья] председател[ья] З/i.test(p.position || '');
        }],
        ['Председатели комитетов', function (p) {
          return /Председател[ья] комитета/i.test(p.position || '');
        }],
        ['Заместители председателей комитетов', function (p) {
          return /Заместител[ья] председател[ья] комитета/i.test(p.position || '');
        }],
        ['Депутаты', function (p) { return true; }]
      ];
      var used = [];
      var ph = '<div class="sec-title">Законодательное Собрание Пензенской области — действующие депутаты</div>';
      groups.forEach(function (g) {
        var block = list.filter(function (p) {
          if (used.indexOf(p.id) >= 0) return false;
          if (!g[1](p)) return false;
          used.push(p.id);
          return true;
        });
        if (!block.length) return;
        ph += '<div class="sec-title" style="font-size:13px;margin-top:16px">' + esc(g[0]) +
          ' <span class="n">' + block.length + '</span></div><div class="grid">' +
          block.map(personCard).join('') + '</div>';
      });
      el.inner.innerHTML = ph;
      return;
    }
    if (state.cat === 'federal') {
      var fg = [
        ['Депутаты Государственной Думы', function (p) { return /Государственной Думы|депутат Госдумы/i.test(p.position || ''); }],
        ['Сенаторы Российской Федерации', function (p) { return /сенатор/i.test(p.position || ''); }],
        ['Руководители федеральных управлений и служб', function (p) { return true; }]
      ];
      var fused = [];
      var fh = '<div class="sec-title">Федеральный контур Пензенской области</div>';
      fg.forEach(function (g) {
        var block = list.filter(function (p) {
          if (fused.indexOf(p.id) >= 0) return false;
          if (!g[1](p)) return false;
          fused.push(p.id);
          return true;
        });
        if (!block.length) return;
        fh += '<div class="sec-title" style="font-size:13px;margin-top:16px">' + esc(g[0]) +
          ' <span class="n">' + block.length + '</span></div><div class="grid">' +
          block.map(personCard).join('') + '</div>';
      });
      el.inner.innerHTML = fh;
      return;
    }
    el.inner.innerHTML = '<div class="grid">' + list.map(personCard).join('') + '</div>';
  }

  function renderCompanies() {
    var list = filteredCompanies();
    var q = state.q.trim().toLowerCase();
    var orgs = DATA.orgs.filter(function (o) {
      if (!q) return true;
      return (o.name + ' ' + (o.sub || '')).toLowerCase().indexOf(q) >= 0;
    });
    var h = '';
    if (list.length) {
      h += '<div class="sec-title">Компании и бизнес персон (' + list.length + ')</div><div class="grid">' +
        list.map(companyCard).join('') + '</div>';
    }
    if (orgs.length) {
      h += '<div class="sec-title">Организации и институты (' + orgs.length + ')</div><div class="grid">' +
        orgs.map(function (o) {
          return '<article class="card" data-org="' + esc(o.id) + '">' +
            '<div class="card-top"><div class="avatar" style="width:46px;height:46px;border-radius:10px">' +
            esc((o.name || '').replace(/[^А-Яа-яA-Za-z0-9Ёё]/g, '').slice(0, 2) || 'ОР') + '</div>' +
            '<div style="min-width:0"><h4>' + esc(o.name) + '</h4>' +
            '<div class="role">' + esc(o.sub || 'институт, орган или структура') + '</div></div></div>' +
            '<div class="reason">' + esc(o.note || 'Документированный участник схемы влияния') + '</div>' +
            '</article>';
        }).join('') + '</div>';
    }
    if (!h) h = '<div class="empty">По этим условиям ничего не найдено.</div>';
    el.inner.innerHTML = h;
    $$('[data-org]').forEach(function (cd) {
      cd.addEventListener('click', function () {
        var o = orgById(cd.getAttribute('data-org'));
        if (!o) return;
        var rel = DATA.links.filter(function (l) { return l.a === o.id || l.b === o.id; });
        var h2 = '<button class="close" id="drawerClose">×</button>' +
          '<div class="drawer-head"><div class="avatar" style="width:46px;height:46px;border-radius:10px">' +
          esc((o.name || '').replace(/[^А-Яа-яA-Za-z0-9Ёё]/g, '').slice(0, 2) || 'ОР') + '</div>' +
          '<div><h3>' + esc(o.name) + '</h3><div class="role" style="font-size:12.5px;color:var(--muted);margin-top:4px">' +
          esc(o.sub || '') + '</div></div></div>';
        h2 += '<div class="block"><h5>Связи (' + rel.length + ')</h5>';
        if (rel.length) {
          h2 += '<ul>' + rel.slice(0, 25).map(function (l) {
            var oid = l.a === o.id ? l.b : l.a;
            var otype = l.a === o.id ? l.b_type : l.a_type;
            var ob = otype === 'person' ? personById(oid) : orgById(oid);
            return '<li>' + esc(l.label || 'связь') + ' — ' + esc(ob ? ob.name : '') + '</li>';
          }).join('') + '</ul>';
        } else {
          h2 += '<p>Связи в схемах не зафиксированы.</p>';
        }
        h2 += '</div>';
        el.drawerInner.innerHTML = h2;
        el.drawer.classList.add('open');
        el.drawer.setAttribute('aria-hidden', 'false');
        $('#drawerClose').addEventListener('click', closeDrawer);
      });
    });
  }

  function renderMap() {
    // граф связей: SVG-раскладка по сферам + список персон со связями
    var byPerson = {};
    DATA.links.forEach(function (l) {
      if (!byPerson[l.a]) byPerson[l.a] = [];
      if (!byPerson[l.b]) byPerson[l.b] = [];
      byPerson[l.a].push(l);
      byPerson[l.b].push(l);
    });
    var people = filteredPeople().filter(function (p) { return byPerson[p.id] && byPerson[p.id].length; });

    if (!people.length) {
      el.inner.innerHTML = '<div class="empty">Связей по текущему фильтру не найдено.</div>';
      return;
    }

    // --- SVG-граф: колонки по сферам, связи — линии
    var COLS = SECTOR_ORDER.filter(function (s) {
      return people.some(function (p) { return p.sector === s; });
    });
    var CW = 230, CH = 74, PAD = 26;
    var colPos = {}, pos = {};
    var maxRows = 0;
    COLS.forEach(function (s, ci) {
      var list = people.filter(function (p) { return p.sector === s; });
      maxRows = Math.max(maxRows, list.length);
      list.forEach(function (p, ri) {
        pos[p.id] = { x: PAD + ci * CW, y: PAD + 40 + ri * CH, p: p };
      });
      colPos[s] = ci;
    });
    var W = PAD * 2 + COLS.length * CW;
    var H = PAD * 2 + 40 + maxRows * CH;
    var edges = '';
    DATA.links.forEach(function (l) {
      if (!pos[l.a] || !pos[l.b]) return;
      var A = pos[l.a], B = pos[l.b];
      edges += '<line x1="' + (A.x + 100) + '" y1="' + (A.y + 16) + '" x2="' + (B.x + 100) + '" y2="' + (B.y + 16) +
        '" stroke="' + relColor(l.label) + '" stroke-width="1.4" opacity=".55"><title>' + esc(l.label || 'связь') + '</title></line>';
    });
    var nodes = '';
    Object.keys(pos).forEach(function (id) {
      var q = pos[id], p = q.p;
      nodes += '<g class="gnode" data-person="' + p.id + '" style="cursor:pointer">' +
        '<rect x="' + q.x + '" y="' + q.y + '" rx="8" width="200" height="46" fill="#fff" stroke="' + sectorColor(p.sector) + '"/>' +
        '<text x="' + (q.x + 10) + '" y="' + (q.y + 19) + '" font-size="11.5" fill="#202b35">' + esc(p.name.length > 24 ? p.name.slice(0, 23) + '…' : p.name) + '</text>' +
        '<text x="' + (q.x + 10) + '" y="' + (q.y + 34) + '" font-size="10" fill="#71858c">приоритет ' + p.priority.score + '/100</text>' +
        '<circle cx="' + (q.x + 186) + '" cy="' + (q.y + 23) + '" r="8" fill="#0ba8a2"/>' +
        '<text x="' + (q.x + 186) + '" y="' + (q.y + 27) + '" font-size="10" fill="#fff" text-anchor="middle">' + p.priority.score + '</text>' +
        '</g>';
    });
    var heads = '';
    COLS.forEach(function (s, ci) {
      heads += '<text x="' + (PAD + ci * CW) + '" y="' + (PAD + 14) + '" font-size="12" font-weight="600" fill="' + sectorColor(s) + '">' + esc(s) + '</text>';
    });

    var h = '<div class="mapwrap"><div class="graphscroll"><svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">' +
      heads + edges + nodes + '</svg></div>' +
      '<div class="note" style="margin:12px 0 0">Показаны документированные связи между персонами и институтами. Линии идут от связи к связи (один и тот же человек может быть связан с несколькими); нажмите на карточку, чтобы открыть полное досье.</div>' +
      '</div>';

    h += '<div class="sec-title">Персоны со связями</div><div class="grid">';
    people.slice(0, 60).forEach(function (p) { h += personCard(p); });
    h += '</div>';
    el.inner.innerHTML = h;
    $$('.gnode').forEach(function (g) {
      g.addEventListener('click', function () { openPerson(g.getAttribute('data-person')); });
    });
  }

  function renderLegend() {
    var h = '<div class="sec-title">Легенда</div>';
    h += '<table class="tbl"><tr><th>Элемент</th><th>Значение</th></tr>';
    SECTOR_ORDER.forEach(function (s) {
      if (!DATA.people.some(function (p) { return p.sector === s; })) return;
      h += '<tr><td><span class="dot" style="display:inline-block;background:' + sectorColor(s) + '"></span> ' + esc(s) + '</td><td>' +
        esc({ 'Власть': 'областное правительство, министры, замглавы', 'Парламент': 'депутаты ЗС 7-го созыва', 'Муниципалитет': 'гордума и администрация города Пензы', 'Бизнес': 'крупный бизнес, МСП и их руководители', 'Общество': 'партийные структуры, ТПП, ассоциации, общественные деятели', 'Образование': 'вузы, школы, учреждения культуры' }[s] || '') + '</td></tr>';
    });
    h += '<tr><td>Бирюзовые цифры 0–100</td><td>приоритет как кандидат партии «Новые люди»: 100 — точно пойдёт, 0 — точно не пойдёт</td></tr>';
    REL_TYPES.forEach(function (r) {
      h += '<tr><td><span class="dot" style="display:inline-block;background:' + r.color + '"></span> ' + esc(r.title) + '</td><td>линия связи на карте связей</td></tr>';
    });
    h += '<tr><td>«не подтверждено»</td><td>в открытых источниках сведений нет — ничего не додумывается</td></tr>';
    h += '</table>';

    h += '<div class="sec-title">Категории</div><div class="catgrid">';
    DATA.categories.forEach(function (c) {
      h += '<div class="catcard" style="border-top-color:' + sectorColor(c.sector) + '"><b>' + esc(c.title) + '</b><p>' + esc(c.desc) + '</p></div>';
    });
    h += '</div>';

    h += '<div class="sec-title">Правила отбора кандидатов (USER.md, 30.10.2026)</div>';
    h += '<table class="tbl"><tr><th>Правило</th><th>Следствие для приоритета</th></tr>' +
      '<tr><td>Возраст до 60 лет</td><td>старше 60 — приоритет не выше 20</td></tr>' +
      '<tr><td>Депутат любого уровня — партийный</td><td>приоритет 0–15</td></tr>' +
      '<tr><td>Работники ТПП и «Опоры России»</td><td>приоритет 0–18</td></tr>' +
      '<tr><td>Без гос/муниципальной службы</td><td>приоритет 0–25</td></tr>' +
      '<tr><td>Судимость, иноагент, двойное гражданство</td><td>приоритет 0–8</td></tr>' +
      '<tr><td>Исключённые персоны (Нетесанов, Курума, Лютов, Долгов, Мануиловы, Аникин, Астраханцев, Харитонов, Бабаев, Григоращенко, Самко, Тузов, ТРК «Наш дом»)</td><td>приоритет 0</td></tr>' +
      '</table>';

    h += '<div class="sec-title">Источники данных</div>' +
      '<div class="note">Открытые источники: сайты Правительства Пензенской области, Законодательного собрания, Пензенской городской думы и администрации города, сайты партий, ЕГРЮЛ/ЕГРИП-агрегаторы, ФНС-отчётность за 2025 год (rusprofile, checko, zachestnyibiznes, firmoteka, audit-it), СМИ Пензы (ПензаИнформ, penza.kp.ru, ПензаСМИ, penza-news, penza-online), официальные сайты компаний и отраслевых ассоциаций. Дата сборки: ' + esc(DATA.meta.updated) + '.</div>';
    el.inner.innerHTML = h;
  }

  /* ---------- карточка персоны (drawer) ---------- */
  function blockHtml(title, b) {
    if (!b) return '';
    var has = (b.facts && b.facts.length) || b.notes;
    var h = '<div class="block"><h5>' + esc(title) + ' <span class="st' + (b.status === 'не подтверждено' ? ' no' : '') + '">' + esc(b.status) + '</span></h5>';
    if (b.facts && b.facts.length) {
      h += '<ul>' + b.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>';
    }
    if (b.notes) h += '<p>' + esc(b.notes) + '</p>';
    if (!has) h += '<p>В открытых источниках сведений не найдено.</p>';
    if (b.sources && b.sources.length) {
      h += '<div class="linklist">' + b.sources.map(function (s) {
        var u = s.url || '';
        if (/^https?:\/\//i.test(u)) {
          return '<a href="' + esc(u) + '" target="_blank" rel="noopener">↗ ' + esc(s.title || u) + '</a>';
        }
        return '<span class="src">• ' + esc(s.title || 'внутренняя проверочная записка') + '</span>';
      }).join('') + '</div>';
    }
    h += '</div>';
    return h;
  }

  function openPerson(id) {
    var p = personById(id);
    if (!p) return;
    if (state.openPerson !== id) pushHistory();
    state.openPerson = id;
    var pr = p.priority.score;
    var h = '<button class="close" id="drawerClose">×</button>';
    h += '<div class="drawer-head">' + photoHtml(p) +
      '<div style="flex:1;min-width:0"><h3>' + esc(p.name) + '</h3>' +
      '<div class="role" style="font-size:12.5px;color:var(--muted);margin-top:4px">' + esc(p.position || '') + '</div>' +
      '<div class="tags" style="margin-top:7px">' +
      (p.cats.map(function (c) {
        var cat = DATA.categories.filter(function (x) { return x.id === c; })[0];
        return cat ? '<span class="tag solid" style="background:' + sectorColor(cat.sector) + '">' + esc(cat.title) + '</span>' : '';
      }).join('')) +
      (p.party ? '<span class="tag">' + esc(p.party) + '</span>' : '') + '</div></div></div>';

    if (p.role === 'contact') {
      h += '<div class="prio-big zero"><b>КОНТАКТ</b><span>не оценивается как кандидат — оценивается как ресурс и партнёр<br>' +
        esc(p.priority.reason) + '</span></div>';
    } else {
      h += '<div class="prio-big' + (pr === 0 ? ' zero' : '') + '"><b>' + pr + '</b><span>/100 — приоритет как кандидат «Новых людей»<br>' + esc(p.priority.reason) + '</span></div>';
    }

    if (p.pb_group) {
      h += '<div class="block"><h5>Политбюро-PNZ</h5>' +
        '<div class="kv"><b>Команда</b><span>' + esc(p.pb_group) + (p.pb_block ? ' — ' + esc(p.pb_block) : '') + '</span></div>' +
        (p.pb_zone ? '<div class="kv"><b>Зона ответственности</b><span>' + esc(p.pb_zone) + '</span></div>' : '') +
        '</div>';
    }

    if (p.signals) {
      var sg = p.signals;
      var sgRows = [
        ['Благотворительность', sg.charity],
        ['Общественная деятельность', sg.civic],
        ['Участие в выборах', sg.elections],
        ['Активные соцсети', sg.social],
        ['Членство в другой партии', sg.other_party]
      ].filter(function (x) { return x[1] && x[1].status; });
      if (sgRows.length) {
        h += '<div class="block"><h5>Сигналы кандидатуры</h5>';
        sgRows.forEach(function (r) {
          var b = r[1];
          h += '<div class="kv"><b>' + esc(r[0]) + '</b><span>' + esc(b.status) +
            (b.note ? ' — ' + esc(b.note) : '') + '</span></div>';
          if (b.sources && b.sources.length) {
            h += '<div class="linklist">' + b.sources.map(function (s) {
              var u = s.url || '';
              if (/^https?:\/\//i.test(u)) {
                return '<a href="' + esc(u) + '" target="_blank" rel="noopener">↗ ' + esc(s.title || u) + '</a>';
              }
              return '<span class="src">• ' + esc(s.title || 'источник') + '</span>';
            }).join('') + '</div>';
          }
        });
        if (sg.note) h += '<p>' + esc(sg.note) + '</p>';
        h += '</div>';
      }
    }

    var kv = [];
    if (p.voters) kv.push(['Избирателей в районе', fmtNum(p.voters) + (p.voters_basis === 'население' ? ' (по численности населения)' : '') + (p.voters_year ? ', ' + p.voters_year + ' г.' : '')]);
    if (p.tenure_start) kv.push(['В должности с', p.tenure_start + (p.tenure_years ? ' — ' + p.tenure_years + ' ' + plural(p.tenure_years, 'год', 'года', 'лет') : '')]);
    if (p.tenure_note) kv.push(['Стаж: пояснение', p.tenure_note]);
    if (p.faction) kv.push(['Фракция', p.faction]);
    if (p.committee) kv.push(['Комитет / комиссия', p.committee]);
    if (p.okrug) kv.push(['Округ', p.okrug]);
    if (p.exclusion) kv.push(['Почему не кандидат', p.exclusion]);
    if (p.birth) kv.push(['Дата рождения', p.birth + (p.age ? ' (' + p.age + ' лет)' : '')]);
    if (p.city) kv.push(['География', p.city]);
    if (p.party) kv.push(['Партия', p.party]);
    if (p.group_titles.length) kv.push(['Институт', p.group_titles.join(', ')]);
    if (p.contacts) kv.push(['Контакт', p.contacts]);
    if (p.contact_status) kv.push(['Статус контакта', p.contact_status]);
    if (p.business) kv.push(['Бизнес', p.business]);
    if (p.revenue) kv.push(['Оборот 2025', p.revenue]);
    if (p.employees) kv.push(['Работники', String(p.employees)]);
    if (p.inn) kv.push(['ИНН', p.inn]);
    if (p.business_scale) kv.push(['Масштаб бизнеса', p.business_scale + '/5']);
    h += '<div class="block"><h5>Ключевые данные</h5>' +
      kv.map(function (x) { return '<div class="kv"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') +
      '</div>';

    h += dossierGeneralHtml(p.dossier || p.power);

    if (Array.isArray(p.facts) && p.facts.length) {
      h += '<div class="block"><h5>Факты и биография</h5><ul>' +
        p.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>';
    }
    if (p.region_note) {
      h += '<div class="block"><h5>Привязка к региону</h5><p>' + esc(p.region_note) + '</p></div>';
    }
    if (p.note) {
      h += '<div class="block"><h5>Актуальность и оговорки</h5><p>' + esc(p.note) + '</p></div>';
    }

    var rel = DATA.links.filter(function (l) { return l.a === p.id || l.b === p.id; });
    if (rel.length) {
      h += '<div class="block"><h5>Связи на карте (' + rel.length + ')</h5><ul>';
      rel.slice(0, 12).forEach(function (l) {
        var otherId = l.a === p.id ? l.b : l.a;
        var otherType = l.a === p.id ? l.b_type : l.a_type;
        var o = otherType === 'person' ? personById(otherId) : orgById(otherId);
        h += '<li>' + esc(l.label || 'связь') + ' — ' + esc(o ? o.name : '') + '</li>';
      });
      h += '</ul></div>';
    }

    if (p.sources && p.sources.length) {
      h += '<div class="block"><h5>Источники</h5><div class="linklist">' +
        p.sources.map(function (s) {
          var u = s.url || '';
          if (/^https?:\/\//i.test(u)) {
            return '<a href="' + esc(u) + '" target="_blank" rel="noopener">↗ ' + esc(s.title || u) + '</a>';
          }
          return '<span class="src">• ' + esc(s.title || 'внутренняя проверочная записка') + '</span>';
        }).join('') +
        '</div></div>';
    }

    h += '<div style="margin-top:18px;display:flex;gap:8px">' +
      '<button class="ghost" id="favToggle">' + (state.favs[p.id] ? '★ Убрать из избранного' : '☆ В избранное') + '</button>' +
      '</div>';

    el.drawerInner.innerHTML = h;
    el.drawer.classList.add('open');
    el.drawer.setAttribute('aria-hidden', 'false');
    $('#drawerClose').addEventListener('click', closeDrawer);
    $('#favToggle').addEventListener('click', function () {
      if (state.favs[p.id]) delete state.favs[p.id]; else state.favs[p.id] = 1;
      saveFavs(); updateFavCount(); openPerson(p.id);
    });
  }

  function closeDrawer() {
    el.drawer.classList.remove('open');
    el.drawer.setAttribute('aria-hidden', 'true');
    state.openPerson = null;
  }

  function saveFavs() {
    try { localStorage.setItem('penza_favs', JSON.stringify(state.favs)); } catch (e) { }
  }
  function loadFavs() {
    try { state.favs = JSON.parse(localStorage.getItem('penza_favs') || '{}') || {}; } catch (e) { state.favs = {}; }
  }
  function updateFavCount() {
    el.favCount.textContent = Object.keys(state.favs).length;
  }

  /* ---------- stage ---------- */
  function renderStage() {
    if (state.view === 'home') renderHome();
    else if (state.view === 'people') renderPeople();
    else if (state.view === 'companies') renderCompanies();
    else if (state.view === 'map') renderMap();
    else renderLegend();

    var c = DATA.meta.counts;
    var extra = '';
    if (state.view === 'people') {
      extra = ' показано ' + filteredPeople().length + ' из ' + c.people + ' персон';
      if (state.cat !== 'all') {
        var cc = DATA.categories.filter(function (x) { return x.id === state.cat; })[0];
        extra += ' · категория: ' + (cc ? cc.title : state.cat);
      }
      if (state.minPrio) extra += ' · приоритет ≥ ' + state.minPrio;
      if (state.q) extra += ' · поиск: «' + state.q + '»';
    } else if (state.view === 'companies') {
      extra = ' показано ' + filteredCompanies().length + ' из ' + c.companies + ' компаний';
    } else if (state.view === 'map') {
      extra = ' связи: ' + c.links;
    }
    el.foot.textContent = 'Карта влияния Пензенской области · обновлено ' + DATA.meta.updated + extra +
      ' · данные только из открытых источников; неподтверждённое помечено.';
    el.submeta.textContent = DATA.meta.region + ' · ' + c.people + ' персон · ' + c.companies + ' компаний · ' + c.links + ' связей';
  }

  var REL_TYPES = [
    { id: 'role',  title: 'Должность / руководство', color: '#087d7a' },
    { id: 'party', title: 'Партийная и выборная связь', color: '#8c72c7' },
    { id: 'biz',   title: 'Деловая / учредительская связь', color: '#d49040' },
    { id: 'assoc', title: 'Общественная, ТПП, ассоциация', color: '#bd6c8d' },
    { id: 'other', title: 'Прочая подтверждённая связь', color: '#8597a8' }
  ];
  function relColor(label) {
    var t = (label || '').toLowerCase();
    if (/секретар|депутат|выбор|парт|обком|регион/.test(t)) return REL_TYPES[1].color;
    if (/учредител|директор|генеральн|владел|акционер|компан/.test(t)) return REL_TYPES[2].color;
    if (/тпп|палат|ассоциац|союз|общероссийск|общественн/.test(t)) return REL_TYPES[3].color;
    if (/замещ|министр|руководител|начальник|глава|директор|кандидатур|представител/.test(t)) return REL_TYPES[0].color;
    return REL_TYPES[4].color;
  }
  var VIEWS = {home:1,people:1,companies:1,map:1,legend:1};
  function applyHash() {
    var h = (location.hash || '').replace('#','');
    if (VIEWS[h]) {
      state.view = h;
      $$('#navtabs .navtab').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-view') === h);
      });
      el.chips.style.display = (h === 'home' || h === 'legend') ? 'none' : 'flex';
      renderStage();
    }
  }
  function setView(v) {
    if (state.view !== v) pushHistory();
    if (location.hash !== '#' + v) { try { history.replaceState(null,'','#'+v); } catch(e){} }
    state.view = v;
    $$('#navtabs .navtab').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-view') === v);
    });
    el.chips.style.display = (v === 'home' || v === 'legend') ? 'none' : 'flex';
    renderStage();
  }

  /* ---------- события ---------- */
  function bind() {
    el.search.addEventListener('input', function () {
      state.q = el.search.value;
      var fq = $('#fq'); if (fq) fq.value = el.search.value;
      if (state.view === 'home' || state.view === 'legend') setView('people');
      else renderStage();
    });
    $$('#navtabs .navtab').forEach(function (b) {
      b.addEventListener('click', function () { setView(b.getAttribute('data-view')); });
    });
    document.getElementById('resetBtn').addEventListener('click', function () {
      state.q = ''; state.sector = 'all'; state.cat = 'all'; state.minPrio = 0;
      state.onlyVerifiedPhoto = false; state.onlyFav = false; state.sort = 'priority';
      el.search.value = ''; el.sortSelect.value = 'priority';
      renderPanel(); renderChips(); renderStage();
    });
    el.catSelect.addEventListener('change', function () {
      pushHistory();
      state.cat = el.catSelect.value; renderPanel(); renderStage();
    });
    el.sortSelect.addEventListener('change', function () {
      state.sort = el.sortSelect.value; renderStage();
    });
    document.getElementById('favBtn').addEventListener('click', function () {
      state.onlyFav = true; state.view = 'people'; setView('people'); renderPanel();
    });
    document.getElementById('menuBtn').addEventListener('click', function () {
      var p = document.getElementById('panel');
      if (window.matchMedia('(max-width:900px)').matches) {
        var open = p.classList.toggle('open');
        var fb = document.getElementById('filtersBtn');
        if (fb) { fb.setAttribute('aria-expanded', open ? 'true' : 'false'); fb.textContent = open ? 'Скрыть фильтры' : 'Фильтры'; }
      } else {
        p.scrollIntoView({ behavior: 'smooth' });
      }
    });
    if (el.backBtn) el.backBtn.addEventListener('click', function () { goBack(); });
    var filtersBtn = document.getElementById('filtersBtn');
    if (filtersBtn) filtersBtn.addEventListener('click', function () {
      var p = document.getElementById('panel');
      var open = p.classList.toggle('open');
      filtersBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      filtersBtn.textContent = open ? 'Скрыть фильтры' : 'Фильтры';
    });
    el.inner.addEventListener('click', function (e) {
      var card = e.target.closest('.card');
      if (card && card.getAttribute('data-person')) { openPerson(card.getAttribute('data-person')); return; }
      var node = e.target.closest('.mapnode');
      if (node) { openPerson(node.getAttribute('data-person')); return; }
    });
    el.inner.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var card = e.target.closest('.card');
      if (card && card.getAttribute('data-person')) { e.preventDefault(); openPerson(card.getAttribute('data-person')); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeDrawer(); el.modal.classList.remove('open'); }
    });
    el.modal.addEventListener('click', function (e) { if (e.target === el.modal) el.modal.classList.remove('open'); });
  }

  /* ---------- init ---------- */
  function init(data) {
    DATA = data;
    el.updated.textContent = 'Обновлено ' + DATA.meta.updated;
    loadFavs(); updateFavCount();
    /* Если service worker недоступен (хостинг блокирует регистрацию) —
       включаем офлайн-режим через Cache API */
    if (!(navigator.serviceWorker && navigator.serviceWorker.controller)) {
      initOfflineCache().then(function () {
        var ph = [];
        DATA.people.forEach(function (p) { if (p.photo && p.photo_state !== 'нет') ph.push(p.photo); });
        if (DATA.orgs) DATA.orgs.forEach(function (o) { if (o.photo) ph.push(o.photo); });
        ph = ph.filter(function (v, i, a) { return a.indexOf(v) === i; });
        setTimeout(function () { cachePhotos(ph); }, 1200);
      });
    }
    el.catSelect.innerHTML = '<option value="all">Все категории</option>' +
      DATA.categories.map(function (c) { return '<option value="' + c.id + '">' + esc(c.title) + '</option>'; }).join('');
    renderPanel(); renderChips(); bind(); updateBackBtn();
    var qv = (location.search.match(/[?&]view=([a-z]+)/) || [])[1];
    var fn = (location.pathname.match(/-([a-z]+)\.html$/) || [])[1];
    var pid = (location.pathname.match(/p(\d{4})\.html$/) || [])[1];
    var h0 = qv || fn || (location.hash || '').replace('#','');
    setView(VIEWS[h0] ? h0 : 'home');
    window.addEventListener('hashchange', applyHash);
    var pv = (location.search.match(/[?&]person=([a-z0-9]+)/) || [])[1];
    if (!pv && pid) pv = 'p' + pid;
    if (pv) { var pp = personById(pv); if (pp) openPerson(pv); }
  }

  // Основной источник — отдельный JSON (легко обновлять).
  // Офлайн-режим обеспечивает service worker: он отдаёт кешированную копию
  // data/penza.json (200, application/json), даже если сети нет.
  fetch('data/penza.json').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).then(init).catch(function (err) {
    // Повторная попытка: service worker мог отдать копию из кеша
    return fetch('data/penza.json', { cache: 'reload' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(init).catch(function (err2) {
      if (window.PENZA_DATA) { init(window.PENZA_DATA); return; }
      // Последний шанс: локальный кеш Cache API (офлайн без service worker)
      return (OFF.ready || initOfflineCache())
        .then(function () { return OFF.cache ? OFF.cache.match(abs('data/penza.json')) : null; })
        .then(function (r) { return r ? r.json() : Promise.reject(err2 || err); })
        .then(init)
        .catch(function () { fail(err2 || err); });
    });
  });

  function fail(err) {
    el.inner.innerHTML = '<div class="empty">Не удалось загрузить данные: ' + esc(err.message) +
      '<br><br>Откройте приложение один раз с подключением к сети — данные сохранятся для работы офлайн.</div>';
  }

  /* ================= PWA: service worker и обновления ================= */
  var SW = { reg: null, meta: null, timer: null, reloading: false, blocked: false };
  var updateBtn = document.getElementById('updateBtn');

  /* ---------- офлайн-режим без service worker ----------
     Некоторые хостинги запрещают регистрацию SW заголовком
     Content-Security-Policy: worker-src 'none'. Тогда офлайн обеспечивается
     вручную: Cache API в контексте страницы. */
  var OFF = { cache: null, ready: null, photosDone: null, blobs: {}, urls: [
    './', 'index.html', 'css/style.css', 'js/app.js', 'manifest.webmanifest',
    'data/penza.json', 'slides/slide1_team.png', 'slides/slide2_newteam.png', 'slides/slide3_oldteam.png'
  ] };

  function abs(u) { return new URL(u, location.href).href; }

  function initOfflineCache() {
    if (!('caches' in window) || !window.isSecureContext) return;
    if (OFF.ready) return OFF.ready;
    OFF.ready = (async function () {
      try {
        OFF.cache = await caches.open('penza-offline-v1');
        for (var i = 0; i < OFF.urls.length; i++) {
          var u = OFF.urls[i];
          try {
            var resp = await fetch(u, { cache: 'reload' });
            if (resp && resp.ok) await OFF.cache.put(abs(u), resp.clone());
          } catch (e) { /* офлайн — пропускаем */ }
        }
      } catch (e) { /* Cache API недоступен */ }
    })();
    return OFF.ready;
  }

  /* Фотографии кэшируются в фоне и подставляются из кеша, если сети нет */
  function cachePhotos(urls) {
    if (!OFF.cache || !urls.length) return Promise.resolve();
    var i = 0;
    function worker() {
      return (async function () {
        while (i < urls.length) {
          var u = urls[i++];
          try {
            var hit = await OFF.cache.match(abs(u));
            if (!hit) {
              var r = await fetch(u, { cache: 'reload' });
              if (!r || !r.ok) continue;
              await OFF.cache.put(abs(u), r.clone());
              hit = r;
            }
            if (!OFF.blobs[u]) {
              var blob = await hit.clone().blob();
              OFF.blobs[u] = URL.createObjectURL(blob);
            }
          } catch (e) { /* нет сети и нет в кеше */ }
        }
      })();
    }
    OFF.photosDone = Promise.all([worker(), worker(), worker(), worker()]);
    return OFF.photosDone;
  }

  function applyOfflinePhoto(img) {
    var path = img.getAttribute('data-photo') || img.getAttribute('src');
    if (!path || img.getAttribute('data-offline-done')) return;
    img.setAttribute('data-offline-done', '1');
    (OFF.photosDone || Promise.resolve()).then(function () {
      var blobUrl = OFF.blobs[path];
      if (!blobUrl) return;
      img.setAttribute('src', blobUrl);
    });
  }

  document.addEventListener('error', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG') return;
    if (navigator.serviceWorker && navigator.serviceWorker.controller) return;
    applyOfflinePhoto(t);
  }, true);


  function toast(msg, kind) {
    var t = document.getElementById('pwaToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'pwaToast';
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.className = 'toast on' + (kind ? ' ' + kind : '');
    t.textContent = msg;
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.className = 'toast' + (kind ? ' ' + kind : ''); }, 5200);
  }

  function fmtTime(ts) {
    if (!ts) return '—';
    var d = new Date(ts);
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function swReady() {
    return SW.reg && (navigator.serviceWorker.controller || SW.reg.active);
  }

  /* Запрос к service worker через MessageChannel */
  function swMessage(msg, timeout) {
    return new Promise(function (resolve) {
      if (!navigator.serviceWorker || !SW.reg) { resolve(null); return; }
      var ch = new MessageChannel();
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; resolve(null); } }, timeout || 45000);
      ch.port1.onmessage = function (ev) {
        if (done) return;
        done = true; clearTimeout(t); resolve(ev.data);
      };
      try {
        var target = navigator.serviceWorker.controller || SW.reg.active;
        if (!target) { resolve(null); return; }
        target.postMessage(msg, [ch.port2]);
      } catch (e) { clearTimeout(t); resolve(null); }
    });
  }

  function setBtn(text, busy) {
    if (!updateBtn) return;
    updateBtn.textContent = text;
    updateBtn.classList.toggle('busy', !!busy);
  }

  function applyMeta(meta) {
    SW.meta = meta || {};
    if (!updateBtn) return;
    var last = SW.meta.lastWeekly ? fmtTime(SW.meta.lastWeekly) : 'ещё не проверялось';
    updateBtn.title = 'Последняя проверка: ' + (SW.meta.lastCheck ? fmtTime(SW.meta.lastCheck) : '—') +
      '. Обновление данных — раз в неделю, в ночь с воскресенья на понедельник.';
    var badge = updateBtn.querySelector('.pill');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'pill';
      badge.id = 'updPill';
      updateBtn.appendChild(badge);
    }
    badge.textContent = last;
  }

  /* Кнопка «Обновить» */
  function doUpdate(force) {
    if (!updateBtn) return;
    if (updateBtn.classList.contains('busy')) return;
    setBtn('Обновление…', true);
    var p = swReady() ? swMessage({ type: force ? 'FORCE_UPDATE' : 'WEEKLY_CHECK' }) : Promise.resolve(null);
    p.then(function (res) {
      if (res && res.result) {
        var r = res.result;
        applyMeta(r.meta);
        if (r.status === 'offline') { toast(r.message || 'Нет сети — работает офлайн-версия', 'warn'); setBtn('Обновить', false); return; }
        if (r.status === 'updated') {
          toast(r.message || 'Обновлено', 'ok');
          setBtn('Обновить', false);
          setTimeout(function () { location.reload(); }, 900);
          return;
        }
        toast(r.message || 'Уже свежая версия', 'ok');
        setBtn('Обновить', false);
        return;
      }
      // service worker недоступен (например, file://) — прямая проверка данных
      applyMeta({ lastCheck: Date.now(), lastWeekly: (SW.meta && SW.meta.lastWeekly) || 0 });
      fetch('data/penza.json', { cache: 'reload' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (txt) {
        if (OFF.cache) { try { OFF.cache.put(abs('data/penza.json'), new Response(txt, { headers: { 'Content-Type': 'application/json' } })); } catch (e) {} }
        var upd = '';
        try { upd = (JSON.parse(txt).meta || {}).updated || ''; } catch (e) {}
        if (DATA && DATA.meta && upd && upd === DATA.meta.updated) {
          toast('Уже свежая версия — обновлений нет', 'ok');
          return;
        }
        toast('Данные обновлены', 'ok');
        setTimeout(function () { location.reload(); }, 700);
      }).catch(function () {
        toast('Нет сети — работает офлайн-версия', 'warn');
      }).then(function () { setBtn('Обновить', false); });
    });
  }

  function initPWA() {
    SW.hadController = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
    if (updateBtn) updateBtn.addEventListener('click', function () { doUpdate(true); });
    if (!('serviceWorker' in navigator)) {
      SW.blocked = true;
      initOfflineCache();
      if (updateBtn) { updateBtn.title = 'Service worker не поддерживается — работает локальный офлайн-кеш'; }
      return;
    }

    function attach(reg) {
      SW.reg = reg;
      if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      return swMessage({ type: 'STATUS' }, 8000).then(function (res) {
        if (res && res.meta) applyMeta(res.meta);
      });
    }
    if (navigator.serviceWorker.getRegistration) {
      navigator.serviceWorker.getRegistration().then(function (reg) {
        if (reg) return attach(reg);
        return navigator.serviceWorker.register('sw.js', { scope: './' }).then(attach).catch(function () {
          SW.blocked = true;
          initOfflineCache();
        });
      }).catch(function () {});
    }
    navigator.serviceWorker.ready.then(attach).catch(function () {});

    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (SW.reloading || !SW.hadController) return;
      SW.reloading = true;
      location.reload();
    });
    navigator.serviceWorker.addEventListener('message', function (ev) {
      var d = ev.data || {};
      if (d.type === 'SW_RESULT' && d.result) {
        applyMeta(d.result.meta);
        if (d.result.status === 'updated') toast(d.result.message || 'Обновлено', 'ok');
      }
    });

    /* Ленивая еженедельная проверка: раз в час */
    SW.timer = setInterval(function () { doUpdate(false); }, 60 * 60 * 1000);
    /* Первая проверка при открытии приложения */
    setTimeout(function () { doUpdate(false); }, 4000);
  }

  initPWA();
})();
