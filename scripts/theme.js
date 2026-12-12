/* 主题切换：html.dark 是唯一真源（head 里的内联脚本在首屏前就已设好） */
(function () {
    var root = document.documentElement;
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');

    function sync() {
        var dark = root.classList.contains('dark');
        btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
        var label = dark ? '切换到浅色模式' : '切换到深色模式';
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);
    }

    function apply(dark) {
        root.classList.toggle('dark', dark);
        try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
        sync();
    }

    var transitionSeq = 0;

    function toggle(e) {
        var dark = !root.classList.contains('dark');

        // 不支持 View Transitions 或用户要求减少动效时，直接切换
        if (!document.startViewTransition || (reduce && reduce.matches)) {
            apply(dark);
            return;
        }

        // 优先从实际点击坐标向外铺开；键盘触发（clientX/Y 为 0）时回退到头像中心
        var hasPointer = e && typeof e.clientX === 'number' && (e.clientX !== 0 || e.clientY !== 0);
        var rect = btn.getBoundingClientRect();
        var x = hasPointer ? e.clientX : rect.left + rect.width / 2;
        var y = hasPointer ? e.clientY : rect.top + rect.height / 2;
        var endRadius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

        var seq = ++transitionSeq;
        root.classList.add('theme-transitioning');

        var transition = document.startViewTransition(function () { apply(dark); });
        transition.ready.then(function () {
            root.animate(
                { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + endRadius + 'px at ' + x + 'px ' + y + 'px)'] },
                { duration: 500, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
            );
        }).catch(function () {});

        transition.finished.finally(function () {
            if (seq === transitionSeq) root.classList.remove('theme-transitioning');
        });
    }

    sync();
    btn.addEventListener('click', toggle);
})();
