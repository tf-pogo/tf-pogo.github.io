/* =========================================
   全站成绩数据库 + 学科轨迹弹窗（含迷你 SVG 折线图）
   注意：主题由 <head> 里的内联脚本与 scripts/theme.js 负责。
   ========================================= */
const scoreDB = {
    '语文': { '绵阳二诊': 91, '成都三诊': 80, '德阳三诊': 82, '五月模考': 86, '高考': 96 },
    '数学': { '绵阳二诊': 108, '成都三诊': 96, '德阳三诊': 99, '五月模考': 87, '高考': 107 },
    '英语': { '绵阳二诊': 117, '成都三诊': 116.5, '德阳三诊': 113, '五月模考': 112, '高考': 119 },
    '物理': { '绵阳二诊': 54, '成都三诊': 44, '德阳三诊': 72, '五月模考': 62, '高考': 57 },
    '化学': { '绵阳二诊': 34, '成都三诊': 49, '德阳三诊': 49, '五月模考': 40, '高考': 76 },
    '生物': { '绵阳二诊': 56, '成都三诊': 50, '德阳三诊': 60, '五月模考': 41, '高考': 55 }
};

var lastFocused = null;

function buildSparkline (data) {
    var names = Object.keys(data);
    if (names.length < 2) return '';
    var vals = names.map(function (k) { return data[k]; });
    var min = Math.min.apply(null, vals);
    var max = Math.max.apply(null, vals);
    var span = Math.max(max - min, 1);

    var w = 320;
    var h = 92;
    var padX = 26;
    var padTop = 22;
    var padBottom = 24;
    var plotH = h - padTop - padBottom;

    var pts = names.map(function (name, i) {
        var x = padX + (i / (names.length - 1)) * (w - padX * 2);
        var y = padTop + plotH - ((data[name] - min) / span) * plotH;
        return {
            x: Math.round(x * 10) / 10,
            y: Math.round(y * 10) / 10,
            score: data[name],
            shortLabel: name.length > 2 ? name.slice(0, 2) : name
        };
    });

    var poly = pts.map(function (p) { return p.x + ',' + p.y; }).join(' ');
    var baseY = padTop + plotH;
    var area = pts[0].x + ',' + baseY + ' ' + poly + ' ' + pts[pts.length - 1].x + ',' + baseY;

    var dots = pts.map(function (p, i) {
        var isLast = i === pts.length - 1;
        var fill = isLast ? 'var(--trend-up)' : 'var(--color-primary)';
        return '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (isLast ? 4.2 : 3.2) + '" fill="' + fill + '" stroke="var(--glass-bg-elevated)" stroke-width="1.5"/>' +
            '<text x="' + p.x + '" y="' + (p.y - 8) + '" text-anchor="middle" font-size="12" font-weight="600" fill="var(--text-primary)">' + p.score + '</text>' +
            '<text x="' + p.x + '" y="' + (h - 4) + '" text-anchor="middle" font-size="12" fill="var(--text-tertiary)">' + p.shortLabel + '</text>';
    }).join('');

    return '<div class="score-sparkline-box">' +
        '<svg class="score-sparkline" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="历次成绩变化折线图">' +
        '<defs><linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="var(--color-primary)" stop-opacity="0.26"/>' +
        '<stop offset="100%" stop-color="var(--color-primary)" stop-opacity="0.02"/>' +
        '</linearGradient></defs>' +
        '<polygon points="' + area + '" fill="url(#scoreAreaGrad)"/>' +
        '<polyline points="' + poly + '" fill="none" stroke="var(--color-primary)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        dots +
        '</svg></div>';
}

function openModal (subject) {
    var data = scoreDB[subject];
    if (!data) return;
    var modal = document.getElementById('historyModal');
    if (!modal) return;

    document.getElementById('modalTitle').textContent = subject + ' · 历次成绩全记录';

    var htmlStr = buildSparkline(data);
    var prevScore = null;

    Object.keys(data).forEach(function (examName) {
        var score = data[examName];
        var trend = '';
        if (prevScore !== null) {
            var diff = Math.round((score - prevScore) * 10) / 10;
            if (diff > 0) {
                trend = '<span class="trend-up">↑ +' + diff + ' 分 🔥</span>';
            } else if (diff < 0) {
                trend = '<span class="trend-down">↓ ' + diff + ' 分 ⚠️</span>';
            } else {
                trend = '<span class="trend-flat">持平 🛡️</span>';
            }
        }
        htmlStr += '<div class="score-row">' +
            '<span style="color: var(--text-secondary);">' + examName + '</span>' +
            '<div><strong style="font-size: 1.12em; color: var(--color-primary);">' + score + ' 分</strong>' + trend + '</div>' +
            '</div>';
        prevScore = score;
    });

    if (Object.keys(data).length >= 5) {
        htmlStr += '<div style="text-align: center; margin-top: 14px; color: var(--color-primary); font-weight: 600;">高中三年，到此杀青。🎬</div>';
    }

    document.getElementById('modalData').innerHTML = htmlStr;

    lastFocused = document.activeElement;
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    // 等 .active 的 visibility 从 hidden 切成 visible 再聚焦，否则 focus() 会被浏览器忽略
    var closeBtn = modal.querySelector('.close-btn');
    if (closeBtn) setTimeout(function () { closeBtn.focus(); }, 60);
}

function closeModal () {
    var modal = document.getElementById('historyModal');
    if (!modal || !modal.classList.contains('active')) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocused && lastFocused.focus) lastFocused.focus();
    lastFocused = null;
}

/* 点遮罩关闭 */
document.addEventListener('click', function (event) {
    var modal = document.getElementById('historyModal');
    if (modal && event.target === modal) closeModal();
});

/* Esc 关闭 + Tab 焦点循环 */
document.addEventListener('keydown', function (event) {
    var modal = document.getElementById('historyModal');
    if (!modal || !modal.classList.contains('active')) return;

    if (event.key === 'Escape') {
        closeModal();
        return;
    }
    if (event.key !== 'Tab') return;

    var focusables = modal.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])');
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
});
