(function () {
    'use strict';

    var $ = function (s, r) { return (r || document).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

    /* Language helpers (see i18n.js) */
    var I18N = window.OykotanI18n || { t: function (x) { return x; }, lang: function () { return 'bn'; }, locale: function () { return 'bn-BD'; } };
    var isEn = function () { return I18N.lang() === 'en'; };
    var num = function (n) { return n.toLocaleString(I18N.locale()); };

    /* ---------- Mobile menu ---------- */
    var toggle = $('.nav-toggle');
    var nav = $('#main-nav');
    if (toggle && nav) {
        var setMenu = function (open) {
            nav.classList.toggle('open', open);
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন');
        };
        toggle.addEventListener('click', function () {
            setMenu(!nav.classList.contains('open'));
        });
        $$('a', nav).forEach(function (a) {
            a.addEventListener('click', function () { setMenu(false); });
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && nav.classList.contains('open')) {
                setMenu(false);
                toggle.focus();
            }
        });
    }


    /* ---------- Hero photo slideshow ---------- */
    var hero = document.querySelector('.hero');
    var slides = hero ? $$('.hero-slides .slide', hero) : [];
    if (hero && slides.length > 1) {
        var dotsBox = $('.hero-dots', hero);
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var DELAY = 6000, idx = 0, timer = null, dots = [];
        hero.style.setProperty('--slide-ms', DELAY + 'ms');
        var dotLabel = function (n) { return isEn() ? 'Photo ' + n : 'ছবি ' + num(n); };
        var go = function (n, restart) {
            idx = (n + slides.length) % slides.length;
            slides.forEach(function (s, i) { s.classList.toggle('is-active', i === idx); });
            dots.forEach(function (d, i) {
                d.classList.remove('is-active');
                if (i === idx) { void d.offsetWidth; d.classList.add('is-active'); }
                d.setAttribute('aria-current', i === idx ? 'true' : 'false');
            });
            if (restart) play();
        };
        var play = function () {
            clearTimeout(timer);
            if (reduce) return;
            timer = setTimeout(function () { go(idx + 1, true); }, DELAY);
        };
        slides.forEach(function (s, i) {
            var b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-label', dotLabel(i + 1));
            b.addEventListener('click', function () { go(i, true); });
            dotsBox.appendChild(b); dots.push(b);
        });
        document.addEventListener('oykotan:lang', function () {
            dots.forEach(function (d, i) { d.setAttribute('aria-label', dotLabel(i + 1)); });
        });
        /* pause while the tab is hidden */
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) clearTimeout(timer); else go(idx, true);
        });
        /* swipe on touch screens */
        var sx = null;
        hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
        hero.addEventListener('touchend', function (e) {
            if (sx === null) return;
            var dx = e.changedTouches[0].clientX - sx; sx = null;
            if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1), true);
        }, { passive: true });
        go(0, true);
    }

    /* ---------- Scroll reveal ---------- */
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
        $$('.section-head, .statement-grid > *, .program, .post, .leader, .feed-item, .facts li, .key-facts div, .prose, .split-media, .motto-block p, .cta .wrap > *, .info-list > li, .panel, .g-item').forEach(function (el) {
            el.classList.add('rv'); io.observe(el);
        });
    }

    /* ---------- Header background on scroll ---------- */
    var header = $('.site-header');
    if (header) {
        var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    /* ---------- Copy bKash number ---------- */
    $$('[data-copy]').forEach(function (btn) {
        var original = btn.textContent;
        btn.addEventListener('click', function () {
            var text = btn.getAttribute('data-copy');
            var done = function () {
                btn.textContent = 'কপি হয়েছে';
                setTimeout(function () { btn.textContent = original; }, 2000);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(done, function () { window.prompt(I18N.t('নম্বরটি কপি করুন:'), text); });
            } else {
                window.prompt(I18N.t('নম্বরটি কপি করুন:'), text);
            }
        });
    });

    /* ---------- Contact form (saved in this browser's localStorage) ---------- */
    var contactForm = $('#contactForm');
    var formMessage = $('#formMessage');
    if (contactForm && formMessage) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            var name = $('#name').value.trim();
            var email = $('#email').value.trim();
            var message = $('#message').value.trim();
            if (!name || !email || !message) {
                formMessage.textContent = 'অনুগ্রহ করে সবগুলো ঘর পূরণ করুন।';
                formMessage.className = 'form-message error';
                return;
            }
            var messages = [];
            try { messages = JSON.parse(localStorage.getItem('oykotanMessages') || '[]'); } catch (err) { messages = []; }
            messages.push({ name: name, email: email, message: message, date: new Date().toLocaleString(I18N.locale()) });
            try { localStorage.setItem('oykotanMessages', JSON.stringify(messages)); } catch (err) { /* storage unavailable */ }

            formMessage.textContent = 'ধন্যবাদ! আপনার বার্তা পাঠানো হয়েছে।';
            formMessage.className = 'form-message success';
            contactForm.reset();
            setTimeout(function () { formMessage.textContent = ''; formMessage.className = 'form-message'; }, 6000);
        });
    }

    /* ---------- Dynamic posts on the activities page ---------- */
    var dynamic = $('#dynamicPosts');
    if (dynamic) {
        var esc = function (s) {
            return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
                return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
            });
        };
        var posts = [];
        try { posts = JSON.parse(localStorage.getItem('oykotanPosts') || '[]'); } catch (err) { posts = []; }
        if (posts.length) {
            dynamic.innerHTML = posts.slice().reverse().map(function (p) {
                return '<article class="feed-item text-only"><div class="body">' +
                    '<div class="post-date"><span class="badge">নতুন</span>' + esc(p.date) + '</div>' +
                    '<h3>' + esc(p.title) + '</h3><p>' + esc(p.content) + '</p></div></article>';
            }).join('');
        }
    }

    /* ---------- Gallery: filters + lightbox ---------- */
    var grid = $('.g-grid');
    if (grid) {
        var items = $$('.g-item', grid);
        var chips = $$('.chip');
        var countEl = $('#gCount');

        var activeCat = 'all';
        var photoCount = function (n) { return isEn() ? num(n) + (n === 1 ? ' photo' : ' photos') : num(n) + 'টি ছবি'; };
        var applyFilter = function (cat) {
            activeCat = cat;
            var shown = 0;
            items.forEach(function (it) {
                var match = cat === 'all' || it.getAttribute('data-cat') === cat;
                it.hidden = !match;
                if (match) shown++;
            });
            chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-filter') === cat)); });
            if (countEl) countEl.textContent = photoCount(shown);
        };
        chips.forEach(function (c) {
            c.addEventListener('click', function () { applyFilter(c.getAttribute('data-filter')); });
        });
        applyFilter('all');

        var lb = $('#lightbox');
        var lbImg = $('#lbImg');
        var lbCap = $('#lbCap');
        var lbCount = $('#lbCount');
        var current = 0;
        var opener = null;
        var visible = function () { return items.filter(function (i) { return !i.hidden; }); };

        var show = function (idx) {
            var list = visible();
            if (!list.length) return;
            current = (idx + list.length) % list.length;
            var it = list[current];
            lbImg.src = it.getAttribute('data-full');
            lbImg.alt = it.getAttribute('data-alt') || '';
            lbCap.textContent = it.getAttribute('data-caption') || '';
            lbCount.textContent = num(current + 1) + ' / ' + num(list.length);
        };
        var open = function (item) {
            opener = item;
            show(visible().indexOf(item));
            lb.classList.add('open');
            document.body.classList.add('lb-open');
            $('.lb-close', lb).focus();
        };
        var close = function () {
            lb.classList.remove('open');
            document.body.classList.remove('lb-open');
            lbImg.removeAttribute('src');
            if (opener) opener.focus();
        };

        items.forEach(function (it) { it.addEventListener('click', function () { open(it); }); });
        $('.lb-close', lb).addEventListener('click', close);
        $('.lb-prev', lb).addEventListener('click', function () { show(current - 1); });
        $('.lb-next', lb).addEventListener('click', function () { show(current + 1); });
        lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
        document.addEventListener('oykotan:lang', function () {
            applyFilter(activeCat);
            if (lb.classList.contains('open')) show(current);
        });
        document.addEventListener('keydown', function (e) {
            if (!lb.classList.contains('open')) return;
            if (e.key === 'Escape') close();
            else if (e.key === 'ArrowLeft') show(current - 1);
            else if (e.key === 'ArrowRight') show(current + 1);
        });
    }
})();
