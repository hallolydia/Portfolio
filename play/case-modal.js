/* Case-study modal: a card marked data-case-modal opens its page in a dialog over a dim backdrop.
   Without JS, or with a modified click (new tab), the link still opens the full page. */
(function () {
  var links = document.querySelectorAll('[data-case-modal]');
  if (!links.length) return;

  var modal, panel, frame, closeBtn, lastFocus, inerted = [], savedPad = '';

  function build() {
    modal = document.createElement('div');
    modal.className = 'case-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML =
      '<div class="case-modal__dim"></div>' +
      '<div class="case-modal__panel">' +
        '<button type="button" class="case-modal__close" aria-label="Close">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>' +
        '</button>' +
        '<iframe class="case-modal__frame" title=""></iframe>' +
      '</div>';
    document.body.appendChild(modal);
    panel = modal.querySelector('.case-modal__panel');
    frame = modal.querySelector('.case-modal__frame');
    closeBtn = modal.querySelector('.case-modal__close');
    modal.querySelector('.case-modal__dim').addEventListener('click', close);
    closeBtn.addEventListener('click', close);
    // This page's cursor hides only while the pointer is over the page inside the dialog (that page draws its own)
    frame.addEventListener('mouseenter', function () { document.documentElement.classList.add('case-modal-in-frame'); });
    frame.addEventListener('mouseleave', function () { document.documentElement.classList.remove('case-modal-in-frame'); });
  }

  function open(link) {
    if (!modal) build();
    lastFocus = document.activeElement;
    var label = link.getAttribute('data-case-modal') || 'Case study';
    modal.setAttribute('aria-label', label);
    frame.setAttribute('title', label);
    var url = new URL(link.href, location.href);
    url.searchParams.set('modal', '1');
    frame.src = url.href;

    // Lock the page behind the dim and keep keyboard focus inside the dialog
    var scrollbar = window.innerWidth - document.documentElement.clientWidth;
    savedPad = document.body.style.paddingRight;
    if (scrollbar > 0) document.body.style.paddingRight = scrollbar + 'px';
    document.documentElement.style.overflow = 'hidden';
    inerted = [];
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el !== modal && el.tagName !== 'SCRIPT' && !el.inert) { el.inert = true; inerted.push(el); }
    });

    modal.classList.add('is-open');
    document.documentElement.classList.add('case-modal-open'); // the page inside the dialog draws its own cursor
    closeBtn.focus();
  }

  function close() {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    document.documentElement.classList.remove('case-modal-open');
    document.documentElement.classList.remove('case-modal-in-frame');
    inerted.forEach(function (el) { el.inert = false; });
    inerted = [];
    document.documentElement.style.overflow = '';
    document.body.style.paddingRight = savedPad;
    // Drop the page after the fade so the next open starts at the top
    setTimeout(function () { if (!modal.classList.contains('is-open')) frame.removeAttribute('src'); }, 250);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  links.forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(link);
    });
  });

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  // Escape pressed while focus is inside the page in the dialog
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin) return;
    if (e.data && e.data.type === 'case-modal-close') close();
  });
})();
