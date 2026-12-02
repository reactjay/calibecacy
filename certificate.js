/* =========================================================
   The Single Files — certificate renderer
   Draws the certificate straight onto a <canvas> so exports
   are crisp at Story (1080x1920) and Post (1080x1350) sizes.
   ========================================================= */
(function () {
    'use strict';

    const F = {
        display: (w, s) => `${w} ${s}px "Bricolage Grotesque", system-ui, sans-serif`,
        serif: (s, italic = true) => `${italic ? 'italic ' : ''}400 ${s}px "Instrument Serif", Georgia, serif`,
        mono: (w, s) => `${w} ${s}px "JetBrains Mono", ui-monospace, monospace`
    };

    const FORMATS = {
        story: { w: 1080, h: 1920 },
        post: { w: 1080, h: 1350 }
    };

    /* ---------- small drawing helpers ---------- */
    function rr(ctx, x, y, w, h, r) {
        r = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    function spacing(ctx, px) {
        if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`;
    }

    function fitFont(ctx, text, maxW, start, min, fontFn) {
        let size = start;
        ctx.font = fontFn(size);
        while (size > min && ctx.measureText(text).width > maxW) {
            size -= 2;
            ctx.font = fontFn(size);
        }
        return size;
    }

    function wrap(ctx, text, maxW) {
        const words = text.split(/\s+/);
        const lines = [];
        let line = '';
        words.forEach(w => {
            const test = line ? `${line} ${w}` : w;
            if (ctx.measureText(test).width > maxW && line) {
                lines.push(line);
                line = w;
            } else {
                line = test;
            }
        });
        if (line) lines.push(line);
        return lines;
    }

    function hash(str) {
        let h = 2166136261;
        for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    }

    function rng(seed) {
        let s = seed || 1;
        return () => {
            s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) | 0;
            return ((s >>> 0) % 10000) / 10000;
        };
    }

    function glow(ctx, x, y, r, color) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    function heart(ctx, x, y, s) {
        ctx.beginPath();
        ctx.moveTo(x, y + s * 0.3);
        ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
        ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
        ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
        ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
        ctx.closePath();
    }

    /* ---------- themes ---------- */
    const THEMES = {
        holo: {
            label: 'Holo',
            swatch: 'linear-gradient(135deg,#ff4fd8,#7c5cff 50%,#33e1ff)',
            ink: '#ffffff',
            muted: 'rgba(255,255,255,0.62)',
            line: 'rgba(255,255,255,0.16)',
            accent: ['#ff4fd8', '#9b6bff', '#33e1ff'],
            track: 'rgba(255,255,255,0.10)',
            pillBg: '#ffffff', pillInk: '#140a26',
            badgeBg: 'rgba(255,255,255,0.08)', badgeInk: '#ffffff', badgeLine: 'rgba(255,255,255,0.22)',
            seal: '#ff4fd8', sealInk: '#ffffff',
            bg(ctx, W, H) {
                ctx.fillStyle = '#0b0820';
                ctx.fillRect(0, 0, W, H);
                glow(ctx, W * 0.1, H * 0.12, W * 0.75, 'rgba(255,79,216,0.55)');
                glow(ctx, W * 0.95, H * 0.45, W * 0.7, 'rgba(124,92,255,0.55)');
                glow(ctx, W * 0.2, H * 0.92, W * 0.7, 'rgba(51,225,255,0.40)');
                // grid
                ctx.strokeStyle = 'rgba(255,255,255,0.045)';
                ctx.lineWidth = 1;
                for (let x = 0; x < W; x += 54) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
                for (let y = 0; y < H; y += 54) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
                // glass card
                const m = 40;
                rr(ctx, m, m, W - m * 2, H - m * 2, 48);
                ctx.fillStyle = 'rgba(255,255,255,0.06)';
                ctx.fill();
                const g = ctx.createLinearGradient(0, 0, W, H);
                g.addColorStop(0, 'rgba(255,79,216,0.9)');
                g.addColorStop(0.5, 'rgba(255,255,255,0.25)');
                g.addColorStop(1, 'rgba(51,225,255,0.9)');
                ctx.strokeStyle = g;
                ctx.lineWidth = 3;
                ctx.stroke();
            }
        },

        luxe: {
            label: 'Luxe',
            swatch: 'linear-gradient(135deg,#1a150c,#e7c26b 55%,#1a150c)',
            ink: '#f6efe0',
            muted: 'rgba(246,239,224,0.6)',
            line: 'rgba(231,194,107,0.35)',
            accent: ['#fff1b8', '#e7c26b', '#a87a26'],
            track: 'rgba(231,194,107,0.14)',
            pillBg: 'gold', pillInk: '#140f05',
            badgeBg: 'rgba(231,194,107,0.08)', badgeInk: '#f3dc98', badgeLine: 'rgba(231,194,107,0.45)',
            seal: '#b8892f', sealInk: '#fff4d1',
            serifName: true,
            bg(ctx, W, H) {
                const g = ctx.createLinearGradient(0, 0, W, H);
                g.addColorStop(0, '#17130b');
                g.addColorStop(0.55, '#0a0907');
                g.addColorStop(1, '#16120a');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, W, H);
                glow(ctx, W / 2, H * 0.42, W * 0.7, 'rgba(231,194,107,0.16)');
                // guilloche-style rings
                ctx.strokeStyle = 'rgba(231,194,107,0.06)';
                ctx.lineWidth = 1.5;
                for (let r = 120; r < H; r += 26) {
                    ctx.beginPath(); ctx.arc(W / 2, H * 0.42, r, 0, Math.PI * 2); ctx.stroke();
                }
                // double frame
                const gold = ctx.createLinearGradient(0, 0, W, H);
                gold.addColorStop(0, '#f6e3a1'); gold.addColorStop(0.5, '#b8892f'); gold.addColorStop(1, '#f6e3a1');
                ctx.strokeStyle = gold;
                ctx.lineWidth = 4;
                ctx.strokeRect(36, 36, W - 72, H - 72);
                ctx.lineWidth = 1.5;
                ctx.strokeRect(54, 54, W - 108, H - 108);
                // corner diamonds
                ctx.fillStyle = gold;
                [[54, 54], [W - 54, 54], [54, H - 54], [W - 54, H - 54]].forEach(([x, y]) => {
                    ctx.beginPath();
                    ctx.moveTo(x, y - 14); ctx.lineTo(x + 14, y); ctx.lineTo(x, y + 14); ctx.lineTo(x - 14, y);
                    ctx.closePath(); ctx.fill();
                });
            }
        },

        bubble: {
            label: 'Bubblegum',
            swatch: 'linear-gradient(135deg,#ffd1ea,#ff7ac4 55%,#b79bff)',
            ink: '#2a0a2c',
            muted: 'rgba(42,10,44,0.62)',
            line: 'rgba(42,10,44,0.18)',
            accent: ['#ff3d9a', '#ff6fb8', '#8a5cff'],
            track: 'rgba(255,61,154,0.15)',
            pillBg: '#2a0a2c', pillInk: '#ffffff',
            badgeBg: '#ffffff', badgeInk: '#2a0a2c', badgeLine: 'rgba(42,10,44,0.9)',
            seal: '#8a5cff', sealInk: '#ffffff',
            bg(ctx, W, H, seed) {
                const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
                g.addColorStop(0, '#ffe0f0');
                g.addColorStop(0.5, '#ffd0e8');
                g.addColorStop(1, '#e7dcff');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, W, H);
                glow(ctx, W, 0, W * 0.6, 'rgba(255,255,255,0.8)');
                // scattered hearts
                const r = rng(seed || 7);
                for (let i = 0; i < 26; i++) {
                    const x = r() * W, y = r() * H, s = 20 + r() * 50;
                    ctx.save();
                    ctx.translate(x, y); ctx.rotate((r() - 0.5) * 0.9);
                    heart(ctx, 0, -s / 2, s);
                    ctx.fillStyle = i % 3 === 0 ? 'rgba(138,92,255,0.16)' : 'rgba(255,61,154,0.16)';
                    ctx.fill();
                    ctx.restore();
                }
                // sticker card
                rr(ctx, 44, 44, W - 88, H - 88, 56);
                ctx.fillStyle = 'rgba(255,255,255,0.55)';
                ctx.fill();
                ctx.lineWidth = 5;
                ctx.strokeStyle = '#2a0a2c';
                ctx.stroke();
            }
        },

        acid: {
            label: 'Acid',
            swatch: 'linear-gradient(135deg,#d7ff3a,#d7ff3a 55%,#0a0a0a 55%)',
            ink: '#0a0a0a',
            muted: 'rgba(10,10,10,0.62)',
            line: 'rgba(10,10,10,0.9)',
            accent: ['#0a0a0a', '#0a0a0a', '#0a0a0a'],
            track: 'rgba(10,10,10,0.12)',
            pillBg: '#0a0a0a', pillInk: '#d7ff3a',
            badgeBg: '#0a0a0a', badgeInk: '#d7ff3a', badgeLine: '#0a0a0a',
            seal: '#ff3d00', sealInk: '#ffffff',
            caps: true,
            bg(ctx, W, H, seed) {
                ctx.fillStyle = '#d7ff3a';
                ctx.fillRect(0, 0, W, H);
                // halftone dots
                ctx.fillStyle = 'rgba(10,10,10,0.07)';
                for (let y = 0; y < H; y += 22) {
                    for (let x = (y / 22) % 2 ? 11 : 0; x < W; x += 22) {
                        ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
                    }
                }
                // brutal frame
                ctx.lineWidth = 10;
                ctx.strokeStyle = '#0a0a0a';
                ctx.strokeRect(30, 30, W - 60, H - 60);
                // marquee strip
                ctx.fillStyle = '#0a0a0a';
                ctx.fillRect(30, 30, W - 60, 62);
                ctx.fillStyle = '#d7ff3a';
                ctx.font = F.mono(700, 24);
                spacing(ctx, 4);
                ctx.textBaseline = 'middle';
                ctx.textAlign = 'left';
                ctx.fillText('NO BAE FOUND ✦ NO BAE FOUND ✦ NO BAE FOUND ✦ NO BAE FOUND ✦ NO BAE FOUND', 44, 62);
                spacing(ctx, 0);
            }
        }
    };

    /* ---------- composite pieces ---------- */
    function drawSeal(ctx, cx, cy, r, t, year, angle) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.globalAlpha = 0.92;

        // scalloped edge
        ctx.beginPath();
        const bumps = 28;
        for (let i = 0; i <= bumps * 2; i++) {
            const a = (i / (bumps * 2)) * Math.PI * 2;
            const rad = i % 2 ? r : r * 0.93;
            ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fillStyle = t.seal;
        ctx.fill();

        ctx.strokeStyle = t.sealInk;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([3, 5]);
        ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);

        // ring text
        const ringText = 'CERTIFIED SINGLE • GLOBAL BUREAU OF CELIBACY • ';
        ctx.fillStyle = t.sealInk;
        ctx.font = F.mono(700, Math.round(r * 0.14));
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const step = (Math.PI * 2) / ringText.length;
        for (let i = 0; i < ringText.length; i++) {
            ctx.save();
            ctx.rotate(i * step - Math.PI / 2);
            ctx.translate(0, -r * 0.66);
            ctx.fillText(ringText[i], 0, 0);
            ctx.restore();
        }

        ctx.font = F.display(800, Math.round(r * 0.34));
        ctx.fillText('GBC', 0, -r * 0.04);
        ctx.font = F.mono(700, Math.round(r * 0.12));
        ctx.fillText(`★ ${year} ★`, 0, r * 0.28);
        ctx.restore();
    }

    function drawBarcode(ctx, x, y, w, h, seed, color) {
        const r = rng(seed);
        ctx.fillStyle = color;
        let cx = x;
        while (cx < x + w) {
            const bw = 2 + Math.floor(r() * 5);
            if (r() > 0.35) ctx.fillRect(cx, y, bw, h);
            cx += bw + 2 + Math.floor(r() * 3);
        }
    }

    function accentFill(ctx, t, x0, y0, x1, y1) {
        if (t.pillBg === 'gold' || t.accent[0] !== t.accent[2]) {
            const g = ctx.createLinearGradient(x0, y0, x1, y1);
            g.addColorStop(0, t.accent[0]);
            g.addColorStop(0.5, t.accent[1]);
            g.addColorStop(1, t.accent[2]);
            return g;
        }
        return t.accent[0];
    }

    /* ---------- main draw ---------- */
    function draw(canvas, data, themeKey, formatKey) {
        const t = THEMES[themeKey] || THEMES.holo;
        const fmt = FORMATS[formatKey] || FORMATS.story;
        canvas.width = fmt.w;
        canvas.height = fmt.h;
        const ctx = canvas.getContext('2d');
        const W = fmt.w, H = fmt.h;
        const seed = hash(`${data.name}|${data.certNo}`);

        ctx.save();
        t.bg(ctx, W, H, seed);
        ctx.restore();

        // Lay the content out on a virtual 1920-tall board, scaled to fit.
        const s = H / 1920;
        const VW = W / s;
        const cx = VW / 2;
        const M = 104;
        ctx.save();
        ctx.scale(s, s);
        ctx.textBaseline = 'alphabetic';

        const up = str => (t.caps ? str.toUpperCase() : str);

        // header
        const topY = t === THEMES.acid ? 188 : 150;
        ctx.fillStyle = t.muted;
        ctx.font = F.mono(700, 24);
        spacing(ctx, 3);
        ctx.textAlign = 'left';
        ctx.fillText('GLOBAL BUREAU OF CELIBACY', M, topY);
        ctx.textAlign = 'right';
        ctx.fillText(`№ ${data.certNo}`, VW - M, topY);
        spacing(ctx, 0);
        ctx.strokeStyle = t.line;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(M, topY + 28); ctx.lineTo(VW - M, topY + 28); ctx.stroke();

        // title block
        ctx.textAlign = 'center';
        ctx.fillStyle = t.ink;
        ctx.font = F.serif(72);
        ctx.fillText(up('Certificate of'), cx, topY + 150);

        const heading = data.score >= 50 ? 'SINGLEHOOD' : 'TAKEN-NESS';
        const hs = fitFont(ctx, heading, VW - M * 2, 150, 80, sz => F.display(800, sz));
        ctx.font = F.display(800, hs);
        spacing(ctx, -2);
        ctx.fillStyle = accentFill(ctx, t, M, 0, VW - M, 0);
        ctx.fillText(heading, cx, topY + 150 + hs * 0.95);
        spacing(ctx, 0);

        let y = topY + 150 + hs * 0.95 + 80;
        ctx.fillStyle = t.muted;
        ctx.font = F.mono(500, 26);
        spacing(ctx, 2);
        ctx.fillText(data.mode === 'friend' ? 'AFTER FULL INVESTIGATION, THE BUREAU DECLARES' : 'THIS IS TO OFFICIALLY CERTIFY THAT', cx, y);
        spacing(ctx, 0);

        // name
        const name = t.caps ? data.name.toUpperCase() : data.name;
        y += 30;
        const nameFont = t.serifName ? sz => F.serif(sz, false) : sz => F.display(800, sz);
        const ns = fitFont(ctx, name, VW - M * 2, t.serifName ? 150 : 124, 56, nameFont);
        ctx.font = nameFont(ns);
        ctx.fillStyle = t.ink;
        y += ns * 0.9;
        ctx.fillText(name, cx, y);

        // ring
        const ringR = 220;
        const ringY = y + 90 + ringR;
        ctx.lineCap = 'round';
        ctx.lineWidth = 40;
        ctx.strokeStyle = t.track;
        ctx.beginPath(); ctx.arc(cx, ringY, ringR, 0, Math.PI * 2); ctx.stroke();
        const start = -Math.PI / 2;
        const end = start + (Math.PI * 2 * Math.max(2, data.score)) / 100;
        ctx.strokeStyle = accentFill(ctx, t, cx - ringR, ringY - ringR, cx + ringR, ringY + ringR);
        ctx.beginPath(); ctx.arc(cx, ringY, ringR, start, end); ctx.stroke();
        ctx.lineCap = 'butt';

        ctx.fillStyle = t.ink;
        ctx.font = F.display(800, 168);
        spacing(ctx, -6);
        const pctTxt = `${data.score}`;
        const pw = ctx.measureText(pctTxt).width;
        ctx.font = F.display(800, 80);
        const sw = ctx.measureText('%').width;
        const startX = cx - (pw + sw + 6) / 2;
        ctx.textAlign = 'left';
        ctx.font = F.display(800, 168);
        ctx.fillText(pctTxt, startX, ringY + 40);
        ctx.font = F.display(800, 80);
        ctx.fillText('%', startX + pw + 6, ringY - 26);
        spacing(ctx, 6);
        ctx.textAlign = 'center';
        ctx.fillStyle = t.muted;
        ctx.font = F.mono(700, 28);
        ctx.fillText('SINGLE', cx, ringY + 100);
        spacing(ctx, 0);

        // seal
        drawSeal(ctx, cx + ringR + 120, ringY + ringR - 30, 112, t, data.year, -0.22);

        // title pill
        y = ringY + ringR + 110;
        const pillTxt = `${data.titleEmoji}  ${data.title.toUpperCase()}`;
        const ps = fitFont(ctx, pillTxt, VW - M * 2 - 80, 46, 28, sz => F.display(800, sz));
        ctx.font = F.display(800, ps);
        const pillW = ctx.measureText(pillTxt).width + 80;
        const pillH = ps + 50;
        rr(ctx, cx - pillW / 2, y - pillH / 2, pillW, pillH, pillH / 2);
        ctx.fillStyle = t.pillBg === 'gold' ? accentFill(ctx, t, cx - pillW / 2, 0, cx + pillW / 2, 0) : t.pillBg;
        ctx.fill();
        ctx.fillStyle = t.pillInk;
        ctx.textBaseline = 'middle';
        ctx.fillText(pillTxt, cx, y + 3);
        ctx.textBaseline = 'alphabetic';

        // roast
        y += pillH / 2 + 80;
        ctx.font = F.serif(48);
        ctx.fillStyle = t.ink;
        const lines = wrap(ctx, `“${data.roast}”`, VW - M * 2 - 40).slice(0, 3);
        lines.forEach((ln, i) => ctx.fillText(ln, cx, y + i * 58));
        y += (lines.length - 1) * 58 + 90;

        // badges
        // Shrink to fit everything on one row; wrap only as a last resort.
        const gap = 14;
        const maxRow = VW - M * 2;
        const badgeTexts = data.badges.slice(0, 3);
        let bs = 30;
        const measure = sz => {
            ctx.font = F.display(600, sz);
            const pads = sz;
            return badgeTexts.map(b => ({ txt: b, w: ctx.measureText(b).width + pads * 2 }));
        };
        let items = measure(bs);
        const rowTotal = arr => arr.reduce((a, b) => a + b.w, 0) + gap * (arr.length - 1);
        while (bs > 24 && rowTotal(items) > maxRow) items = measure(bs -= 1);
        // still too wide: drop the weakest badge(s) rather than wrap
        while (items.length > 1 && rowTotal(items) > maxRow) {
            badgeTexts.pop();
            items = measure(bs = 30);
            while (bs > 24 && rowTotal(items) > maxRow) items = measure(bs -= 1);
        }
        const bh = Math.round(bs * 2.2);
        const step = bh + 14;
        const rows = [[]];
        let rowW = 0;
        items.forEach(it => {
            if (rowW + it.w > maxRow && rows[rows.length - 1].length) { rows.push([]); rowW = 0; }
            rows[rows.length - 1].push(it);
            rowW += it.w + gap;
        });
        // keep clear of the meta row
        const metaTop = 1920 - 250 - 60;
        y = Math.min(y, metaTop - 40 - bh / 2 - (rows.length - 1) * step);
        rows.forEach(row => {
            const total = rowTotal(row);
            let bx = cx - total / 2;
            row.forEach(it => {
                rr(ctx, bx, y - bh / 2, it.w, bh, bh / 2);
                ctx.fillStyle = t.badgeBg;
                ctx.fill();
                ctx.lineWidth = 2;
                ctx.strokeStyle = t.badgeLine;
                ctx.stroke();
                ctx.fillStyle = t.badgeInk;
                ctx.textBaseline = 'middle';
                ctx.fillText(it.txt, bx + it.w / 2, y + 2);
                ctx.textBaseline = 'alphabetic';
                bx += it.w + gap;
            });
            y += step;
        });

        // meta row (pinned near the bottom)
        const metaY = 1920 - 250;
        ctx.strokeStyle = t.line;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(M, metaY - 60); ctx.lineTo(VW - M, metaY - 60); ctx.stroke();
        const cols = [
            ['ISSUED', data.date],
            [data.mode === 'friend' ? 'EXPOSED BY' : 'VERIFIED BY', data.mode === 'friend' ? (data.by || 'Anonymous') : 'The Bureau'],
            ['STATUS', data.score >= 50 ? 'SEALED ✓' : 'APPEAL DENIED']
        ];
        const colW = (VW - M * 2) / 3;
        cols.forEach(([label, val], i) => {
            const x = M + colW * i + colW / 2;
            ctx.textAlign = 'center';
            ctx.fillStyle = t.muted;
            ctx.font = F.mono(700, 20);
            spacing(ctx, 3);
            ctx.fillText(label, x, metaY);
            spacing(ctx, 0);
            ctx.fillStyle = t.ink;
            fitFont(ctx, val, colW - 20, 32, 20, sz => F.display(600, sz));
            ctx.fillText(val, x, metaY + 46);
        });

        // footer
        const footY = 1920 - 110;
        drawBarcode(ctx, M, footY - 34, 220, 48, seed, t.ink);
        ctx.textAlign = 'right';
        ctx.fillStyle = t.ink;
        ctx.font = F.mono(700, 24);
        ctx.fillText(`get yours → ${data.url}`, VW - M, footY);

        ctx.restore();
        return canvas;
    }

    let fontsReady = null;
    function ensureFonts() {
        if (fontsReady) return fontsReady;
        if (!document.fonts || !document.fonts.load) return (fontsReady = Promise.resolve());
        fontsReady = Promise.all([
            document.fonts.load(F.display(800, 40)),
            document.fonts.load(F.display(600, 40)),
            document.fonts.load(F.serif(40)),
            document.fonts.load(F.serif(40, false)),
            document.fonts.load(F.mono(700, 20)),
            document.fonts.load(F.mono(500, 20))
        ]).catch(() => {});
        return fontsReady;
    }

    window.Cert = { THEMES, FORMATS, draw, ensureFonts, hash };
})();
