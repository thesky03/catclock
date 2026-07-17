// Wrestling Seat Finder — client app
// Router + ROI scoring + rendering. Zero dependencies.

(function () {
    'use strict';

    const { SNAPSHOT_DATE, promotions, venueTemplates, venues, events } = window.WSF;
    const app = document.getElementById('app');
    const snap = document.getElementById('snapshot-date');
    if (snap) snap.textContent = SNAPSHOT_DATE;

    const SVG_NS = 'http://www.w3.org/2000/svg';

    // -------- ROI scoring --------
    // View quality is a 0-100 score derived from ring distance and view features.
    // Expected view is the view quality a section *should* deliver for its price tier.
    // ROI = actual view quality - expected view quality.
    function scoreSection(s) {
        let view = 100;
        view -= 60 * s.rd;          // ring distance penalty
        if (s.hc) view += 12;        // on TV every wide shot
        if (s.cs) view += 8;         // camera-side close-ups
        if (s.ev) view += 8;         // clean entrance view
        if (s.sv) view += 6;         // titantron / screen view
        if (s.ob) view -= 25;        // obstruction penalty
        view = Math.max(0, Math.min(100, Math.round(view)));

        const expected = 25 + 15 * s.tier;  // tier 1 -> 40, tier 5 -> 100
        const roi = view - expected;
        return { view, expected, roi };
    }

    function rationale(s) {
        const bits = [];
        if (s.hc) bits.push('hard-cam side (on TV all night)');
        if (s.cs) bits.push('camera-side close-ups');
        if (s.ev && !s.ob) bits.push('clean entrance-ramp view');
        if (s.sv && !s.hc) bits.push('good angle on the video screen');
        if (s.rd < 0.15) bits.push('near ringside');
        if (s.ob) bits.push('partially obstructed by stage/rigging');
        if (!bits.length) bits.push('solid general view of the ring');
        const tierWord = s.tier <= 2 ? 'nosebleed price' : s.tier === 3 ? 'mid-tier price' : 'premium price';
        return capitalize(bits.join(', ')) + ' at ' + tierWord + '.';
    }
    function capitalize(str) { return str.charAt(0).toUpperCase() + str.slice(1); }

    function computeSections(templateId) {
        return venueTemplates[templateId].sections.map(s => ({ ...s, ...scoreSection(s) }));
    }

    // -------- DOM helper --------
    function h(tag, attrs, ...kids) {
        const el = document.createElement(tag);
        if (attrs) {
            for (const [k, v] of Object.entries(attrs)) {
                if (k === 'class') el.className = v;
                else if (k === 'html') el.innerHTML = v;
                else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
                else if (v === true) el.setAttribute(k, '');
                else if (v === false || v == null) { /* skip */ }
                else el.setAttribute(k, v);
            }
        }
        appendChildren(el, kids);
        return el;
    }

    function appendChildren(el, kids) {
        for (const kid of kids) {
            if (kid == null || kid === false) continue;
            if (Array.isArray(kid)) { appendChildren(el, kid); continue; }
            el.appendChild(typeof kid === 'string' || typeof kid === 'number'
                ? document.createTextNode(String(kid))
                : kid);
        }
    }

    function fmtDate(iso) {
        const d = new Date(iso + 'T12:00:00Z');
        return d.toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
        });
    }

    function eventsFor(promoId) {
        return events
            .filter(e => e.promotion === promoId && e.date >= SNAPSHOT_DATE)
            .sort((a, b) => a.date.localeCompare(b.date));
    }

    // -------- Views --------
    function viewFactions() {
        document.body.setAttribute('data-faction', 'all');
        document.body.setAttribute('data-view', 'factions');
        clearNav();

        app.replaceChildren(
            h('div', { class: 'hero' },
                h('h1', {},
                    'Find the ',
                    h('span', { class: 'highlight' }, 'best seats'),
                    ' in the house.'
                ),
                h('p', {},
                    'ROI-ranked sleeper picks for every WWE, AEW, and TNA event through the end of 2026. ',
                    'Pick a faction to see the map.'
                )
            ),
            h('div', { class: 'faction-grid' },
                Object.values(promotions).map(p => {
                    const count = eventsFor(p.id).length;
                    return h('a', { class: 'faction-card faction-card--' + p.id, href: '#/' + p.id },
                        h('div', { class: 'faction-card__logo' }, p.name),
                        h('div', { class: 'faction-card__fullname' }, p.fullName),
                        h('div', { class: 'faction-card__tagline' }, '"' + p.tagline + '"'),
                        h('div', { class: 'faction-card__cta' }, count + ' upcoming events →')
                    );
                })
            )
        );
    }

    function viewEventList(promoId, filter) {
        if (!promotions[promoId]) { viewFactions(); return; }
        document.body.setAttribute('data-faction', promoId);
        document.body.setAttribute('data-view', 'events');
        setActiveNav(promoId);

        const promo = promotions[promoId];
        const activeFilter = filter || 'all';
        let list = eventsFor(promoId);
        if (activeFilter === 'ple') list = list.filter(e => e.type === 'PLE' || e.type === 'PPV');
        else if (activeFilter === 'tv') list = list.filter(e => e.type === 'TV');

        const mkFilter = (id, label) => h('button', {
            class: 'filter-btn' + (activeFilter === id ? ' active' : ''),
            onclick: () => { location.hash = '#/' + promoId + (id === 'all' ? '' : '/filter/' + id); },
        }, label);

        app.replaceChildren(
            h('div', { class: 'section-title' },
                h('h1', {},
                    h('span', { class: 'accent-word' }, promo.name),
                    ' — Rest of 2026',
                    h('span', { class: 'sub' }, promo.fullName + ' · ' + promo.palette)
                ),
                h('div', { class: 'filter-bar' },
                    mkFilter('all', 'All'),
                    mkFilter('ple', 'PLEs & PPVs'),
                    mkFilter('tv', 'TV Tapings')
                )
            ),
            list.length === 0
                ? h('div', { class: 'empty-state' }, 'No ' + activeFilter + ' events match.')
                : h('div', { class: 'event-grid' },
                    list.map(e => {
                        const v = venues[e.venueId];
                        const typeClass = e.type === 'TV' ? ' event-card__type--tv' : '';
                        return h('a', { class: 'event-card', href: '#/' + promoId + '/event/' + e.id },
                            h('span', { class: 'event-card__type' + typeClass }, e.type),
                            h('h3', { class: 'event-card__name' }, e.name),
                            h('div', { class: 'event-card__meta' },
                                h('div', {}, h('strong', {}, fmtDate(e.date))),
                                h('div', {}, v.name),
                                h('div', {}, v.city),
                                e.tentative ? h('div', { class: 'tentative-tag' }, '⚠ Date/venue tentative') : null
                            )
                        );
                    })
                )
        );
    }

    function viewEventDetail(promoId, eventId) {
        if (!promotions[promoId]) { viewFactions(); return; }
        const ev = events.find(e => e.id === eventId);
        if (!ev) { location.hash = '#/' + promoId; return; }

        document.body.setAttribute('data-faction', promoId);
        document.body.setAttribute('data-view', 'detail');
        setActiveNav(promoId);

        const venue = venues[ev.venueId];
        const tpl = venueTemplates[venue.template];
        const scored = computeSections(venue.template);
        const byRoi = [...scored].sort((a, b) => b.roi - a.roi);
        const topPicks = byRoi.slice(0, 3);
        const topIds = new Set(topPicks.map(s => s.id));

        app.replaceChildren(
            h('div', { class: 'crumbs' },
                h('a', { href: '#/' + promoId }, promotions[promoId].name),
                h('span', { class: 'sep' }, '›'),
                h('span', {}, ev.name)
            ),
            h('div', { class: 'event-header' },
                h('span', { class: 'event-card__type' + (ev.type === 'TV' ? ' event-card__type--tv' : '') }, ev.type),
                h('h1', {}, ev.name),
                h('div', { class: 'event-header__meta' },
                    h('div', {}, h('strong', {}, fmtDate(ev.date))),
                    h('div', {}, h('strong', {}, venue.name), ' · ', venue.city),
                    h('div', {}, 'Capacity ', h('strong', {}, tpl.capacity)),
                    ev.tentative ? h('div', { class: 'tentative-tag' }, '⚠ Tentative') : null
                )
            ),
            h('div', { class: 'detail-grid' },
                h('div', { class: 'panel' },
                    h('h2', {}, 'Arena Map — ROI Heatmap'),
                    renderArena(tpl, scored, topIds),
                    h('div', { class: 'arena-legend' },
                        h('span', {}, h('span', { class: 'legend-swatch', style: 'background:#166534' }), 'Great value'),
                        h('span', {}, h('span', { class: 'legend-swatch', style: 'background:#22c55e' }), 'Good value'),
                        h('span', {}, h('span', { class: 'legend-swatch', style: 'background:#525252' }), 'Fair'),
                        h('span', {}, h('span', { class: 'legend-swatch', style: 'background:#b91c1c' }), 'Overpriced view'),
                        h('span', {}, h('span', { style: 'color:#22c55e;font-weight:900' }, '★'), ' Top-3 sleeper')
                    )
                ),
                h('div', { class: 'panel' },
                    h('h2', {}, 'Top Sleeper Picks'),
                    h('div', { class: 'picks-list' },
                        topPicks.map((s, i) =>
                            h('div', { class: 'pick' },
                                h('div', { class: 'pick__rank' }, '#' + (i + 1)),
                                h('div', { class: 'pick__body' },
                                    h('div', { class: 'pick__title' }, s.label),
                                    h('p', { class: 'pick__rationale' }, rationale(s)),
                                    h('div', { class: 'pick__score' },
                                        'ROI ' + (s.roi >= 0 ? '+' : '') + s.roi +
                                        ' · view ' + s.view + '/100 · tier ' + s.tier
                                    )
                                )
                            )
                        )
                    )
                )
            ),
            renderSectionTable(scored, topIds),
            h('div', { class: 'method-panel' },
                h('strong', {}, 'How ROI is calculated:'),
                ' Each section gets a ',
                h('code', {}, 'view quality'),
                ' score (0-100) from ring distance, hard-cam side, camera-side, entrance visibility, screen visibility, and obstructions. That is compared to the ',
                h('code', {}, 'expected view'),
                ' for its price tier (T1 ≈ 40, T5 ≈ 100). Positive ',
                h('code', {}, 'ROI = view − expected'),
                ' means the section punches above its price. Section layouts here are illustrative templates, not exact venue maps — cross-check with the ticket vendor.'
            )
        );
    }

    // -------- SVG arena rendering --------
    function svgEl(tag, attrs) {
        const el = document.createElementNS(SVG_NS, tag);
        if (attrs) for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
        return el;
    }

    function renderArena(tpl, sections, topIds) {
        const svg = svgEl('svg', {
            viewBox: '0 0 800 620',
            class: 'arena-svg',
            role: 'img',
            'aria-label': 'Arena seating map colored by ROI',
        });

        // Outer arena outline
        svg.appendChild(svgEl('rect', {
            x: 20, y: 20, width: 760, height: 580,
            rx: 100, ry: 60,
            fill: 'none', stroke: '#2a2a2a', 'stroke-width': 2,
        }));

        // Stage
        svg.appendChild(svgEl('rect', {
            x: tpl.stage.x, y: tpl.stage.y,
            width: tpl.stage.w, height: tpl.stage.h,
            rx: 8,
            fill: '#1a1a1a',
            style: 'stroke: var(--accent); stroke-width: 2;',
        }));
        const stageLabel = svgEl('text', {
            x: tpl.stage.x + tpl.stage.w / 2,
            y: tpl.stage.y + tpl.stage.h / 2 + 5,
            'text-anchor': 'middle',
            fill: '#a3a3a3',
            'font-size': 13,
            'font-weight': 700,
            'font-family': 'monospace',
        });
        stageLabel.textContent = 'STAGE / ENTRANCE';
        svg.appendChild(stageLabel);

        // Ring
        const rr = tpl.ring;
        svg.appendChild(svgEl('rect', {
            x: rr.cx - rr.r, y: rr.cy - rr.r,
            width: rr.r * 2, height: rr.r * 2,
            fill: '#0a0a0a', stroke: '#f5f5f5', 'stroke-width': 3,
        }));
        // Ring apron diagonals
        const diag1 = svgEl('line', {
            x1: rr.cx - rr.r, y1: rr.cy - rr.r,
            x2: rr.cx + rr.r, y2: rr.cy + rr.r,
            stroke: '#f5f5f5', 'stroke-width': 1, opacity: 0.3,
        });
        const diag2 = svgEl('line', {
            x1: rr.cx + rr.r, y1: rr.cy - rr.r,
            x2: rr.cx - rr.r, y2: rr.cy + rr.r,
            stroke: '#f5f5f5', 'stroke-width': 1, opacity: 0.3,
        });
        svg.appendChild(diag1);
        svg.appendChild(diag2);
        const ringLabel = svgEl('text', {
            x: rr.cx, y: rr.cy + 4,
            'text-anchor': 'middle',
            fill: '#f5f5f5',
            'font-size': 10,
            'font-weight': 800,
            'font-family': 'monospace',
            opacity: 0.7,
        });
        ringLabel.textContent = 'RING';
        svg.appendChild(ringLabel);

        // Hard-cam label at bottom
        const hcLabel = svgEl('text', {
            x: 400, y: 615,
            'text-anchor': 'middle',
            fill: '#f5f5f5',
            'font-size': 11,
            'font-weight': 800,
            'font-family': 'monospace',
            opacity: 0.6,
        });
        hcLabel.textContent = '↑ HARD CAM ↑';
        svg.appendChild(hcLabel);

        // Sections
        for (const s of sections) {
            const isTop = topIds.has(s.id);
            const g = svgEl('g', {});
            const rect = svgEl('rect', {
                x: s.x - 32, y: s.y - 18,
                width: 64, height: 36,
                rx: 6,
                fill: roiColor(s.roi),
                stroke: isTop ? '#22c55e' : 'rgba(0,0,0,0.4)',
                'stroke-width': isTop ? 3 : 1,
                opacity: 0.92,
            });
            const label = svgEl('text', {
                x: s.x, y: s.y + 4,
                'text-anchor': 'middle',
                fill: '#ffffff',
                'font-size': 11,
                'font-weight': 800,
                'font-family': 'monospace',
                'pointer-events': 'none',
            });
            label.textContent = (isTop ? '★ ' : '') + s.id;
            const title = svgEl('title', {});
            title.textContent = s.label + ' — view ' + s.view + '/100, tier ' + s.tier +
                ', ROI ' + (s.roi >= 0 ? '+' : '') + s.roi;
            g.appendChild(rect);
            g.appendChild(label);
            g.appendChild(title);
            svg.appendChild(g);
        }
        return svg;
    }

    function roiColor(roi) {
        if (roi >= 10) return '#166534';   // dark green
        if (roi >= 4)  return '#22c55e';   // green
        if (roi >= -3) return '#525252';   // neutral gray
        if (roi >= -10) return '#b91c1c';  // red
        return '#7f1d1d';                  // dark red
    }

    // -------- Section table --------
    function renderSectionTable(sections, topIds) {
        const state = { sortBy: 'roi', dir: -1 };
        const panel = h('div', { class: 'panel' }, h('h2', {}, 'All Sections'));
        const wrap = h('div', { class: 'section-table-wrap' });
        panel.appendChild(wrap);

        function render() {
            const sorted = [...sections].sort((a, b) => {
                const av = a[state.sortBy], bv = b[state.sortBy];
                if (typeof av === 'string') return state.dir * av.localeCompare(bv);
                return state.dir * (av - bv);
            });
            const th = (key, label, opts) => h('th', {
                class: (state.sortBy === key ? 'sorted' : '') + (opts && opts.num ? ' num' : ''),
                style: opts && opts.num ? 'text-align:right' : null,
                onclick: () => {
                    if (state.sortBy === key) state.dir *= -1;
                    else { state.sortBy = key; state.dir = key === 'label' ? 1 : -1; }
                    render();
                },
            }, label + (state.sortBy === key ? (state.dir === 1 ? ' ↑' : ' ↓') : ''));

            const roiCell = r => {
                const cls = r >= 4 ? 'roi-good' : r <= -4 ? 'roi-bad' : 'roi-mid';
                return h('span', { class: 'roi-value ' + cls }, (r > 0 ? '+' : '') + r);
            };

            const table = h('table', { class: 'section-table' },
                h('thead', {},
                    h('tr', {},
                        th('label', 'Section'),
                        th('tier', 'Tier'),
                        th('view', 'View', { num: true }),
                        th('roi', 'ROI', { num: true }),
                        h('th', {}, 'Signals')
                    )
                ),
                h('tbody', {},
                    sorted.map(s =>
                        h('tr', { class: topIds.has(s.id) ? 'top-pick' : '' },
                            h('td', {},
                                topIds.has(s.id) ? h('span', { class: 'star' }, '★') : null,
                                s.label
                            ),
                            h('td', {}, h('span', { class: 'tier-pill tier-pill--' + s.tier }, 'T' + s.tier)),
                            h('td', { class: 'num' }, s.view + '/100'),
                            h('td', { class: 'num' }, roiCell(s.roi)),
                            h('td', {},
                                s.hc ? h('span', { class: 'hover-tag hover-tag--hc' }, 'Hard cam') : null,
                                s.cs ? h('span', { class: 'hover-tag hover-tag--hc' }, 'Camera') : null,
                                s.ev ? h('span', { class: 'hover-tag hover-tag--entrance' }, 'Entrance') : null,
                                s.sv ? h('span', { class: 'hover-tag hover-tag--screen' }, 'Screen') : null,
                                s.ob ? h('span', { class: 'hover-tag hover-tag--obstructed' }, 'Obstructed') : null
                            )
                        )
                    )
                )
            );
            wrap.replaceChildren(table);
        }

        render();
        return panel;
    }

    // -------- Nav / routing --------
    function clearNav() {
        document.querySelectorAll('.factions-nav a').forEach(a => a.classList.remove('active'));
    }
    function setActiveNav(promoId) {
        clearNav();
        const link = document.querySelector('.factions-nav a[data-nav="' + promoId + '"]');
        if (link) link.classList.add('active');
    }

    function route() {
        const hash = location.hash.replace(/^#/, '');
        const parts = hash.split('/').filter(Boolean);
        // #/                    -> factions
        // #/wwe                 -> event list
        // #/wwe/filter/ple      -> filtered event list
        // #/wwe/event/<id>      -> detail
        window.scrollTo(0, 0);
        if (parts.length === 0) return viewFactions();
        if (parts.length === 1) return viewEventList(parts[0]);
        if (parts.length === 3 && parts[1] === 'filter') return viewEventList(parts[0], parts[2]);
        if (parts.length === 3 && parts[1] === 'event') return viewEventDetail(parts[0], parts[2]);
        viewFactions();
    }

    window.addEventListener('hashchange', route);
    route();
})();
