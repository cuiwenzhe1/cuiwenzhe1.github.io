(function () {
  'use strict';

  function initTimeline() {
    var root = document.querySelector('.timeline-page');
    if (!root || root.getAttribute('data-tl-ready') === '1') return;

    var path = root.querySelector('.timeline-road-line');
    var nodes = Array.prototype.slice.call(root.querySelectorAll('.timeline-node'));
    var details = Array.prototype.slice.call(root.querySelectorAll('.timeline-detail'));
    if (!path || !nodes.length) return;

    var length = path.getTotalLength();
    var viewBox = path.ownerSVGElement.viewBox.baseVal;
    var hint = root.querySelector('.timeline-hint');
    var defaultHint = hint.textContent;

    function preview(node) {
      hint.textContent = node ? node.getAttribute('aria-label') : defaultHint;
      hint.classList.toggle('is-preview', !!node);
    }

    function show(index) {
      nodes.forEach(function (node, i) {
        var active = i === index;
        node.classList.toggle('is-active', active);
        node.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      details.forEach(function (panel) {
        var active = Number(panel.getAttribute('data-index')) === index;
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
      });
      root.setAttribute('data-current', String(index));
    }

    nodes.forEach(function (node, i) {
      var t = nodes.length === 1 ? 0.5 : (i + 0.5) / nodes.length;
      var point = path.getPointAtLength(t * length);
      node.style.left = (point.x / viewBox.width * 100) + '%';
      node.style.top = (point.y / viewBox.height * 100) + '%';
      node.addEventListener('mouseenter', function () { preview(node); });
      node.addEventListener('mouseleave', function () { preview(null); });
      node.addEventListener('focus', function () { preview(node); });
      node.addEventListener('blur', function () { preview(null); });
      node.addEventListener('click', function () { show(i); });
      node.addEventListener('keydown', function (event) {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        var next;
        switch (event.key) {
          case 'ArrowLeft': next = Math.max(0, i - 1); break;
          case 'ArrowRight': next = Math.min(nodes.length - 1, i + 1); break;
          case 'Home': next = 0; break;
          case 'End': next = nodes.length - 1; break;
          default: return;
        }
        event.preventDefault();
        nodes[next].focus();
        show(next);
      });
    });

    show(nodes.length - 1);
    root.setAttribute('data-tl-ready', '1');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTimeline);
  } else {
    initTimeline();
  }
  if (!window.__timelinePjaxBound) {
    document.addEventListener('pjax:complete', initTimeline);
    window.__timelinePjaxBound = true;
  }
})();
