/* =========================================================
   The Single Files — app flow
   home → setup → quiz → reveal → result (certificate + share)
   ========================================================= */
(function () {
    'use strict';

    const $ = sel => document.querySelector(sel);
    const $$ = sel => Array.from(document.querySelectorAll(sel));

    /* ---------- content ---------- */
    // Each option: t = text, p = singleness points, b = badge it earns.
    // The score is normalised against the max, so questions can be added/removed freely.
    const QUESTIONS = [
        {
            e: '🌹',
            self: 'Valentine’s Day reach. Wetin be your plan?',
            friend: 'Valentine’s Day reach. Wetin {name} dey do?',
            o: [
                { t: '😴 Sleep for house, phone off', p: 14, b: 'Valentine Hibernator 😴' },
                { t: '🍿 Roast couples online', p: 12, b: 'Valentine Critic 🍿' },
                { t: '🎁 Buy gift for self', p: 9, b: 'Self-Love CEO 💅🏾' },
                { t: '🥂 Dinner date with bae', p: 0 }
            ]
        },
        {
            e: '💌',
            self: 'When last person text you “Good morning dear”?',
            friend: 'When last person text {name} “Good morning dear”?',
            o: [
                { t: '🦖 Since 1902', p: 14, b: 'Fossil Inbox 🦖' },
                { t: '🏦 Na only bank alert dey greet me', p: 12, b: 'Bank Alert Romantic 🏦' },
                { t: '🍳 Last year, before breakfast land', p: 7, b: 'Breakfast Veteran 🍳' },
                { t: '☀️ This morning, as usual', p: 0 }
            ]
        },
        {
            e: '⏳',
            self: 'How fast you dey reply chats?',
            friend: 'How fast {name} dey reply chats?',
            o: [
                { t: '📆 3–5 business days', p: 13, b: 'Professional Ghost 👻' },
                { t: '👀 Open, read, forget', p: 11, b: 'Left-on-Read Specialist 👀' },
                { t: '🐢 After I don form busy small', p: 6, b: 'Strategic Delay 🐢' },
                { t: '⚡ Immediately, I dey online', p: 0 }
            ]
        },
        {
            e: '🌀',
            self: 'Your last relationship status?',
            friend: '{name} last relationship status?',
            o: [
                { t: '🤷🏾 Wetin be relationship?', p: 13, b: 'Lifetime Member 🏅' },
                { t: '🌀 Situationship. E no get name', p: 9, b: 'Situationship Survivor 🌀' },
                { t: '💔 E end. Healing era', p: 7, b: 'Healing Era 🩹' },
                { t: '💍 Still going strong', p: 0 }
            ]
        },
        {
            e: '🍲',
            self: 'Be honest. Wetin be your real bae?',
            friend: 'Be honest. Wetin be {name} real bae?',
            o: [
                { t: '🍛 Jollof. Food na love', p: 11, b: 'Married to Jollof 🍛' },
                { t: '💼 Money & peace of mind', p: 10, b: 'Peace & Profit 💼' },
                { t: '🦄 Standards wey high pass Burj', p: 8, b: 'Standards: Burj Khalifa 🏙️' },
                { t: '🫵🏾 The person wey I dey with', p: 0 }
            ]
        }
    ];

    // Titles by score band, with light gender variants (m / f / n).
    const TIERS = [
        { min: 96, e: '👑', m: 'Odogwu of Singlehood', f: 'Queen of Unbothered', n: 'Untouchable Legend' },
        { min: 88, e: '🏆', m: 'Chief Bachelor', f: 'Baddie, Zero Bae', n: 'Chronically Single' },
        { min: 75, e: '🗣️', m: 'Talking-Stage Champion', f: 'Talking-Stage Champion', n: 'Talking-Stage Champion' },
        { min: 55, e: '🌀', m: 'Situationship Senator', f: 'Situationship Senator', n: 'Situationship Senator' },
        { min: 30, e: '👀', m: 'Almost Taken', f: 'Almost Taken', n: 'Almost Taken' },
        { min: 0, e: '💍', m: 'Somebody’s Man', f: 'Somebody’s Babe', n: 'Officially Off The Market' }
    ];

    const ROASTS = {
        96: [
            'Cupid see {name} file, come resign. The Bureau never see this level of single before.',
            '{name} single so tey, even Truecaller no fit find any bae.',
            'If singleness na sport, {name} don collect gold medal three times.'
        ],
        88: [
            '{name} dey reply love messages with “lol ok”. Na why the file clean like this.',
            'Relationship history: 404 Not Found. {name} get PhD for dodging toasters.',
            '{name} heart get password, and {name} don forget am.'
        ],
        75: [
            '{name} don dey talking stage since 2019. The stage never end, the talk never stop.',
            '{name} get plenty “hey stranger” for DM, but zero plans for Saturday.',
            'Na talking stage {name} dey do, no be relationship. Bureau don confirm.'
        ],
        55: [
            '{name} no single, no taken. Na “we dey see how e go” since last year.',
            'Bureau no fit write {name} status well. Even {name} no sabi.',
            '{name} dey run situationship like small business. Plenty customers, no contract.'
        ],
        30: [
            'Somebody dey hold {name} heart small small. Bureau dey watch.',
            '{name} talk say “I’m single”, but phone dey smile at night. 👀',
            'Bureau smell love for {name} file. Appeal fit fail.'
        ],
        0: [
            '{name} don cast. Bureau don close this file — Cupid win this round.',
            'Official notice: {name} na somebody property now. Hands off. 💍',
            '{name} came for singleness test, but love don already collect the certificate.'
        ]
    };

    const FILLER_BADGES = ['Unbothered ✨', 'Lowkey Lover 🤫', 'Peace Protector 🕊️'];

    const REVEAL_LINES = [
        'Bureau dey check your DMs…',
        'Scanning “last seen” records…',
        'Counting how many times you type “God when”…',
        'Asking your ex for statement…',
        'Printing your certificate…'
    ];

    /* ---------- state ---------- */
    const state = {
        mode: 'self', // 'self' | 'friend'
        name: '',
        by: '',
        gender: 'n',
        answers: [],
        order: [],
        qIndex: 0,
        result: null,
        theme: 'acid',
        format: 'post'
    };

    /* ---------- utils ---------- */
    function hash(str) { return window.Cert.hash(str); }

    function cleanName(s) {
        return (s || '').replace(/\s+/g, ' ').trim().slice(0, 28);
    }

    function fill(tpl, name) { return tpl.replace(/\{name\}/g, name); }

    function siteUrl() {
        if (location.protocol === 'file:') return 'thesinglefiles';
        return (location.host + location.pathname).replace(/\/index\.html$/, '').replace(/\/$/, '');
    }

    function baseHref() {
        return location.href.split(/[?#]/)[0];
    }

    function toast(msg) {
        const el = $('#toast');
        el.textContent = msg;
        el.classList.remove('hidden');
        el.classList.add('show');
        clearTimeout(toast._t);
        toast._t = setTimeout(() => {
            el.classList.remove('show');
            setTimeout(() => el.classList.add('hidden'), 250);
        }, 2200);
    }

    function encodeDare(obj) {
        try {
            return btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
                .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        } catch (e) { return ''; }
    }
    function decodeDare(str) {
        try {
            const b64 = str.replace(/ /g, '+').replace(/-/g, '+').replace(/_/g, '/');
            return JSON.parse(decodeURIComponent(escape(atob(b64))));
        }
        catch (e) { return null; }
    }

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- navigation ---------- */
    function show(id) {
        $$('.screen').forEach(s => s.classList.toggle('active', s.id === `screen-${id}`));
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        document.body.dataset.screen = id;
    }

    /* ---------- setup ---------- */
    function startFlow(mode) {
        state.mode = mode;
        const friend = mode === 'friend';
        $('#setup-chip').textContent = friend ? 'Expose mode 👀' : 'Your file';
        $('#setup-title').textContent = friend ? 'Who we dey expose today?' : 'Wetin be your name?';
        $('#setup-sub').textContent = friend
            ? 'Answer the questions for them. Then send them the certificate make dem appeal 😂'
            : 'Na this name go enter the certificate, so write am well.';
        $('#name-label').textContent = friend ? 'Their name or nickname' : 'Name or nickname';
        $('#gender-label').textContent = friend ? 'Dem be…' : 'You be…';
        $('#field-yourname').classList.toggle('hidden', !friend);
        $('#setup-error').classList.add('hidden');
        if (friend) $('#input-name').value = '';
        show('setup');
        setTimeout(() => $('#input-name').focus(), 250);
    }

    function setGender(g) {
        state.gender = g;
        $$('[data-gender]').forEach(b => {
            const on = b.dataset.gender === g;
            b.classList.toggle('active', on);
            b.setAttribute('aria-checked', on ? 'true' : 'false');
        });
    }

    function begin() {
        const name = cleanName($('#input-name').value);
        if (!name) {
            $('#setup-error').classList.remove('hidden');
            $('#input-name').focus();
            return;
        }
        state.name = name;
        state.by = cleanName($('#input-yourname').value).slice(0, 24);
        state.answers = [];
        state.order = [];
        state.qIndex = 0;
        renderQuestion();
        show('quiz');
    }

    /* ---------- quiz ---------- */
    function renderQuestion() {
        const q = QUESTIONS[state.qIndex];
        const total = QUESTIONS.length;
        $('#quiz-count').textContent = `${state.qIndex + 1} / ${total}`;
        $('#progress-fill').style.width = `${(state.qIndex / total) * 100}%`;

        const body = $('#quiz-body');
        body.classList.remove('enter');
        void body.offsetWidth;
        body.classList.add('enter');

        $('#q-emoji').textContent = q.e;
        const firstName = state.name.split(' ')[0];
        $('#q-text').textContent = state.mode === 'friend' ? fill(q.friend, firstName) : q.self;

        const wrap = $('#q-options');
        wrap.innerHTML = '';
        // Shuffle the display order per quiz, so "most single" isn't always option 1.
        if (!state.order[state.qIndex]) {
            const idx = q.o.map((_, i) => i);
            for (let k = idx.length - 1; k > 0; k--) {
                const j = Math.floor(Math.random() * (k + 1));
                [idx[k], idx[j]] = [idx[j], idx[k]];
            }
            state.order[state.qIndex] = idx;
        }
        state.order[state.qIndex].forEach(i => {
            const opt = q.o[i];
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'q-opt';
            if (state.answers[state.qIndex] === i) b.classList.add('picked');
            b.textContent = opt.t;
            b.addEventListener('click', () => pick(i, b));
            wrap.appendChild(b);
        });
    }

    function pick(i, btn) {
        state.answers[state.qIndex] = i;
        $$('.q-opt').forEach(b => b.classList.remove('picked'));
        btn.classList.add('picked');
        if (navigator.vibrate) navigator.vibrate(12);
        setTimeout(() => {
            if (state.qIndex < QUESTIONS.length - 1) {
                state.qIndex++;
                renderQuestion();
            } else {
                $('#progress-fill').style.width = '100%';
                finish();
            }
        }, reduceMotion ? 60 : 260);
    }

    function quizBack() {
        if (state.qIndex === 0) { show('setup'); return; }
        state.qIndex--;
        renderQuestion();
    }

    /* ---------- scoring ---------- */
    function compute() {
        let raw = 0;
        const badges = [];
        state.answers.forEach((ai, qi) => {
            const opt = QUESTIONS[qi].o[ai];
            raw += opt.p;
            if (opt.b) badges.push({ b: opt.b, p: opt.p });
        });
        const seed = hash(state.name.toLowerCase());
        // Answers give up to 88%; the last 0-11 points come from a "Bureau
        // luck" roll seeded by name + answers. So all-top answers land
        // anywhere from 88 to 99, and 99 is rare (about 1 in 12). Same name
        // + same answers always gives the same score.
        const maxRaw = QUESTIONS.reduce((a, q) => a + Math.max(...q.o.map(o => o.p)), 0);
        const ratio = raw / maxRaw;
        const luck = hash(`${state.name.toLowerCase()}|${state.answers.join('')}`) % 12; // 0..11
        const score = Math.max(3, Math.min(99, Math.round(ratio * 84 + 4 + luck)));

        const tier = TIERS.find(t => score >= t.min);
        const title = tier[state.gender] || tier.n;
        const roastPool = ROASTS[tier.min];
        const firstName = state.name.split(' ')[0];
        const roast = fill(roastPool[seed % roastPool.length], firstName);

        // strongest badges first, then fillers
        badges.sort((a, b) => b.p - a.p);
        const picked = badges.map(x => x.b).slice(0, 3);
        let f = seed;
        while (picked.length < 3) {
            const cand = FILLER_BADGES[f++ % FILLER_BADGES.length];
            if (!picked.includes(cand)) picked.push(cand);
        }

        const year = new Date().getFullYear();
        const certNo = `GBC-${year}-${(hash(state.name + raw + state.answers.join('')) % 0xfffff).toString(16).toUpperCase().padStart(5, '0')}`;

        return {
            name: state.name,
            score,
            title,
            titleEmoji: tier.e,
            roast,
            badges: picked,
            certNo,
            year,
            date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
            mode: state.mode,
            by: state.by,
            gender: state.gender,
            url: siteUrl()
        };
    }

    /* ---------- reveal ---------- */
    function finish() {
        state.result = compute();
        saveToBoard(state.result);
        show('reveal');
        window.Cert.ensureFonts();

        const lineEl = $('#reveal-line');
        const pctEl = $('#reveal-pct');
        const dur = reduceMotion ? 300 : 2600;
        let li = 0;
        lineEl.textContent = REVEAL_LINES[0];
        const lineTimer = setInterval(() => {
            li = Math.min(li + 1, REVEAL_LINES.length - 1);
            lineEl.textContent = REVEAL_LINES[li];
        }, dur / REVEAL_LINES.length);

        const t0 = performance.now();
        const target = state.result.score;
        (function tick(now) {
            const t = Math.min(1, (now - t0) / dur);
            // wobble a bit before settling, for suspense
            const eased = 1 - Math.pow(1 - t, 3);
            const wobble = t < 0.85 ? Math.round(Math.random() * 99) : Math.round(eased * target);
            pctEl.textContent = `${wobble}%`;
            if (t < 1) requestAnimationFrame(tick);
            else {
                pctEl.textContent = `${target}%`;
                clearInterval(lineTimer);
                setTimeout(showResult, reduceMotion ? 0 : 450);
            }
        })(t0);
    }

    /* ---------- result ---------- */
    async function renderCert() {
        await window.Cert.ensureFonts();
        const canvas = $('#cert-canvas');
        window.Cert.draw(canvas, state.result, state.theme, state.format);
        $('#cert-frame').dataset.format = state.format;
    }

    function showResult() {
        const r = state.result;
        const friend = r.mode === 'friend';
        const first = r.name.split(' ')[0];
        $('#result-chip').textContent = friend ? 'Exposed 💀' : 'Verdict is in';
        $('#result-title').textContent = friend ? `${first} na ${r.score}% single` : `You be ${r.score}% single`;
        $('#result-sub').textContent = `Official title: ${r.title} ${r.titleEmoji}`;
        $('#btn-share-image').textContent = friend ? `Send to ${first} 🚀` : 'Share certificate 🚀';
        $('#share-tip').textContent = friend
            ? `Send am give ${first} with the dare link — make dem take the test and appeal the verdict 😂`
            : 'Tip: post am for IG, X or WhatsApp. Switch to Story 9:16 for Status & TikTok. Tag who you think single pass you 😏';
        show('result');
        renderCert().then(() => { if (!reduceMotion && r.score >= 88) confetti(); });
    }

    function buildThemeRow() {
        const row = $('#theme-row');
        Object.entries(window.Cert.THEMES).forEach(([key, t]) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'theme-btn' + (key === state.theme ? ' active' : '');
            b.dataset.theme = key;
            b.innerHTML = `<span class="swatch" style="background:${t.swatch}"></span><span>${t.label}</span>`;
            b.addEventListener('click', () => {
                state.theme = key;
                $$('.theme-btn').forEach(x => x.classList.toggle('active', x === b));
                renderCert();
            });
            row.appendChild(b);
        });
    }

    /* ---------- sharing ---------- */
    function dareLink() {
        const r = state.result;
        const payload = { n: r.name, s: r.score, t: r.title, e: r.titleEmoji, m: r.mode === 'friend' ? 1 : 0 };
        if (r.mode === 'friend' && r.by) payload.b = r.by;
        return `${baseHref()}?d=${encodeDare(payload)}`;
    }

    function shareText() {
        const r = state.result;
        const first = r.name.split(' ')[0];
        if (r.mode === 'friend') {
            return `🚨 The Global Bureau of Celibacy don expose ${first}: ${r.score}% SINGLE 💀\nTitle: ${r.title} ${r.titleEmoji}\n\n${first}, you fit appeal am here 👉`;
        }
        return `I don collect my certificate 😭 The Bureau say I be ${r.score}% single.\nTitle: ${r.title} ${r.titleEmoji}\n\nYou think say you single pass me? Prove am 👉`;
    }

    function canvasBlob() {
        return new Promise(res => $('#cert-canvas').toBlob(res, 'image/png'));
    }

    function fileName() {
        const slug = state.result.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'certificate';
        return `single-files-${slug}-${state.format}.png`;
    }

    async function download() {
        const blob = await canvasBlob();
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName();
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        toast('Saved! Post am for Status 🔥');
    }

    async function shareImage() {
        const blob = await canvasBlob();
        const link = dareLink();
        if (blob && navigator.canShare) {
            const file = new File([blob], fileName(), { type: 'image/png' });
            const data = { files: [file], text: `${shareText()} ${link}` };
            if (navigator.canShare(data)) {
                try { await navigator.share(data); return; }
                catch (e) { if (e && e.name === 'AbortError') return; }
            }
        }
        // Desktop / unsupported: save the image and copy the caption.
        await download();
        copy(`${shareText()} ${link}`, 'Image saved + caption copied. Paste am with the picture 📋');
    }

    function copy(text, msg) {
        const done = () => toast(msg || 'Copied!');
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
        } else {
            fallbackCopy(text, done);
        }
    }
    function fallbackCopy(text, done) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { toast('Copy no work. Long-press to copy.'); }
        ta.remove();
    }

    /* ---------- dare banner (incoming links) ---------- */
    function readDare() {
        const q = new URLSearchParams(location.search);
        const d = q.get('d');
        if (!d) return;
        const p = decodeDare(d);
        if (!p || typeof p.s !== 'number' || !p.n) return;
        const name = cleanName(String(p.n));
        const score = Math.max(0, Math.min(99, Math.round(p.s)));
        const title = cleanName(String(p.t || ''));
        const banner = $('#challenge-banner');

        const strong = document.createElement('strong');
        const text = document.createElement('p');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-primary';
        btn.dataset.start = 'self';

        if (p.m) {
            const by = p.b ? cleanName(String(p.b)) : 'Somebody';
            strong.textContent = `🚨 ${by} don expose you, ${name.split(' ')[0]}!`;
            text.textContent = `The Bureau say you be ${score}% single${title ? ` — “${title}”` : ''}. You gree? Take the test yourself and appeal am.`;
            btn.textContent = 'Appeal the verdict ⚖️';
            $('#input-name').value = name;
        } else {
            strong.textContent = `${name} na ${score}% single${title ? ` · ${title}` : ''} ${p.e ? String(p.e).slice(0, 4) : ''}`;
            text.textContent = 'Dem dey dare you. You think say you single pass them?';
            btn.textContent = 'Accept the dare 😤';
        }
        banner.append(strong, text, btn);
        banner.classList.remove('hidden');
        btn.addEventListener('click', () => startFlow('self'));
    }

    /* ---------- squad leaderboard (this device) ---------- */
    const BOARD_KEY = 'tsf_board_v2';
    function readBoard() {
        try { return JSON.parse(localStorage.getItem(BOARD_KEY)) || []; } catch (e) { return []; }
    }
    function saveToBoard(r) {
        const list = readBoard().filter(x => x.n.toLowerCase() !== r.name.toLowerCase());
        list.push({ n: r.name, s: r.score, t: r.title, e: r.titleEmoji });
        list.sort((a, b) => b.s - a.s);
        try { localStorage.setItem(BOARD_KEY, JSON.stringify(list.slice(0, 10))); } catch (e) { /* storage full / private mode */ }
        renderBoard();
    }
    function renderBoard() {
        const list = readBoard();
        const wrap = $('#squad-board');
        const ol = $('#board-list');
        wrap.classList.toggle('hidden', !list.length);
        ol.innerHTML = '';
        list.forEach((x, i) => {
            const li = document.createElement('li');
            const medal = ['🥇', '🥈', '🥉'][i] || `${i + 1}.`;
            const left = document.createElement('span');
            left.className = 'bl-name';
            left.textContent = `${medal} ${x.n}`;
            const mid = document.createElement('span');
            mid.className = 'bl-title';
            mid.textContent = `${x.e} ${x.t}`;
            const right = document.createElement('span');
            right.className = 'bl-score';
            right.textContent = `${x.s}%`;
            li.append(left, mid, right);
            ol.appendChild(li);
        });
    }

    /* ---------- hero fan of sample certificates ---------- */
    async function buildFan() {
        const fan = $('#cert-fan');
        if (!fan) return;
        await window.Cert.ensureFonts();
        const samples = [
            { name: 'Tobi “Ghost” Bello', score: 97, title: 'Odogwu of Singlehood', titleEmoji: '👑', theme: 'luxe', badges: ['Professional Ghost 👻', 'Married to Jollof 🍛', 'Lifetime Member 🏅'], roast: 'Cupid see Tobi file, come resign. The Bureau never see this level of single before.' },
            { name: 'Chioma A.', score: 91, title: 'Baddie, Zero Bae', titleEmoji: '🏆', theme: 'holo', badges: ['Self-Love CEO 💅🏾', 'Format Detector 🧐', 'Unbothered Icon 🙄'], roast: 'Chioma heart get password, and Chioma don forget am.' },
            { name: 'Big Steph', score: 64, title: 'Situationship Senator', titleEmoji: '🌀', theme: 'bubble', badges: ['Situationship Survivor 🌀', 'Ex Hotline 📞', 'Healing Era 🩹'], roast: 'Big no single, no taken. Na “we dey see how e go” since last year.' }
        ];
        const year = new Date().getFullYear();
        samples.forEach((s, i) => {
            const c = document.createElement('canvas');
            window.Cert.draw(c, {
                ...s, certNo: `GBC-${year}-0${i + 1}A7F`, year,
                date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
                mode: 'self', url: siteUrl()
            }, s.theme, 'story');
            const img = document.createElement('img');
            img.alt = '';
            img.className = `fan-card fan-${i}`;
            img.src = c.toDataURL('image/jpeg', 0.82);
            fan.appendChild(img);
        });
    }

    /* ---------- confetti ---------- */
    function confetti() {
        const c = document.createElement('canvas');
        c.className = 'confetti';
        document.body.appendChild(c);
        const ctx = c.getContext('2d');
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        c.width = innerWidth * dpr; c.height = innerHeight * dpr;
        ctx.scale(dpr, dpr);
        const colors = ['#ff4fd8', '#7c5cff', '#33e1ff', '#d7ff3a', '#ffffff', '#e7c26b'];
        const bits = Array.from({ length: 140 }, () => ({
            x: innerWidth / 2 + (Math.random() - 0.5) * 200,
            y: innerHeight * 0.35,
            vx: (Math.random() - 0.5) * 14,
            vy: -Math.random() * 14 - 4,
            s: 5 + Math.random() * 7,
            r: Math.random() * Math.PI,
            vr: (Math.random() - 0.5) * 0.3,
            c: colors[(Math.random() * colors.length) | 0]
        }));
        const t0 = performance.now();
        (function frame(now) {
            ctx.clearRect(0, 0, innerWidth, innerHeight);
            bits.forEach(b => {
                b.vy += 0.35; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.r += b.vr;
                ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
                ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
                ctx.restore();
            });
            if (now - t0 < 3200) requestAnimationFrame(frame); else c.remove();
        })(t0);
    }

    /* ---------- wire up ---------- */
    document.addEventListener('click', e => {
        const start = e.target.closest('[data-start]');
        if (start) { startFlow(start.dataset.start); return; }
        const go = e.target.closest('[data-go]');
        if (go) { show(go.dataset.go); return; }
        const g = e.target.closest('[data-gender]');
        if (g) { setGender(g.dataset.gender); return; }
        const f = e.target.closest('[data-format]');
        if (f) {
            state.format = f.dataset.format;
            $$('[data-format]').forEach(x => x.classList.toggle('active', x === f));
            renderCert();
        }
    });

    $('#brand-home').addEventListener('click', () => show('home'));
    $('#btn-begin').addEventListener('click', begin);
    $('#input-name').addEventListener('keydown', e => { if (e.key === 'Enter') begin(); });
    $('#input-yourname').addEventListener('keydown', e => { if (e.key === 'Enter') begin(); });
    $('#quiz-back').addEventListener('click', quizBack);
    $('#btn-retake').addEventListener('click', () => startFlow(state.mode));
    $('#btn-download').addEventListener('click', download);
    $('#btn-share-image').addEventListener('click', shareImage);
    $('#btn-copy').addEventListener('click', () => copy(`${shareText()} ${dareLink()}`, 'Dare link copied 🔗 Paste am anywhere'));
    $('#btn-wa').addEventListener('click', () => {
        window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText()} ${dareLink()}`)}`, '_blank', 'noopener');
    });
    $('#btn-x').addEventListener('click', () => {
        const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText())}&url=${encodeURIComponent(dareLink())}`;
        window.open(url, '_blank', 'noopener');
    });
    $('#btn-clear-board').addEventListener('click', () => {
        try { localStorage.removeItem(BOARD_KEY); } catch (e) { /* ignore */ }
        renderBoard();
    });

    document.addEventListener('keydown', e => {
        if (document.body.dataset.screen !== 'quiz') return;
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= 4) {
            const btn = $$('.q-opt')[n - 1];
            if (btn) btn.click();
        }
    });

    document.body.dataset.screen = 'home';
    buildThemeRow();
    renderBoard();
    readDare();
    buildFan();
})();
