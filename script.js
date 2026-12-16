document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const $ = (selector, scope=document) => scope.querySelector(selector);
  const $$ = (selector, scope=document) => [...scope.querySelectorAll(selector)];

  // Theme: match the Stitch light/dark tokens and remember the visitor's choice.
  const themeIcon = $('#theme-icon');
  const drawerThemeIcon = $('#drawer-theme-icon');
  const drawerThemeLabel = $('#drawer-theme-label');
  function applyTheme(theme) {
    const dark = theme === 'dark';
    root.classList.toggle('dark', dark);
    if (themeIcon) themeIcon.textContent = dark ? 'light_mode' : 'dark_mode';
    if (drawerThemeIcon) drawerThemeIcon.textContent = dark ? 'light_mode' : 'dark_mode';
    if (drawerThemeLabel) drawerThemeLabel.textContent = dark ? 'Light' : 'Dark';
    try { localStorage.setItem('janith-theme', theme); } catch (_) {}
  }
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('janith-theme'); } catch (_) {}
  applyTheme(savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const toggleTheme = () => applyTheme(root.classList.contains('dark') ? 'light' : 'dark');
  $('#theme-toggle')?.addEventListener('click', toggleTheme);
  $('#drawer-theme-toggle')?.addEventListener('click', toggleTheme);

  // Mobile/tablet slide-over navigation.
  const backdrop = $('#drawer-backdrop');
  const openBtn = $('#drawer-open-btn');
  const closeBtn = $('#drawer-close-btn');
  function openDrawer() {
    if (!backdrop) return;
    backdrop.hidden = false;
    openBtn?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  }
  function closeDrawer() {
    if (!backdrop) return;
    backdrop.hidden = true;
    openBtn?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    openBtn?.focus();
  }
  openBtn?.addEventListener('click', openDrawer);
  closeBtn?.addEventListener('click', closeDrawer);
  backdrop?.addEventListener('click', event => { if (event.target === backdrop) closeDrawer(); });
  $$('.drawer-link').forEach(link => link.addEventListener('click', () => {
    backdrop.hidden = true; openBtn?.setAttribute('aria-expanded', 'false'); document.body.style.overflow = '';
  }));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && backdrop && !backdrop.hidden) closeDrawer(); });

  // CV link is handled natively by index.html with target="_blank".
  // No JavaScript click handler or forced download is used, so the portfolio
  // remains in this tab and the PDF opens once in a separate browser tab.

  // Rotating hero role.
  const roles = ['Web Developer & Designer', 'UI/UX Designer', 'Frontend Developer', 'ICT Undergraduate'];
  const role = $('#rotating-role');
  if (role && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let index = 0;
    setInterval(() => {
      role.style.opacity = '0'; role.style.transform = 'translateY(4px)';
      setTimeout(() => { index = (index + 1) % roles.length; role.textContent = roles[index]; role.style.opacity = '1'; role.style.transform = 'translateY(0)'; }, 220);
    }, 2800);
  }

  // Project carousel controls.
  $$('[data-carousel-prev]').forEach(button => button.addEventListener('click', () => {
    const track = document.getElementById(button.dataset.carouselPrev);
    track?.scrollBy({left: -Math.max(280, track.clientWidth * .8), behavior: 'smooth'});
  }));
  $$('[data-carousel-next]').forEach(button => button.addEventListener('click', () => {
    const track = document.getElementById(button.dataset.carouselNext);
    track?.scrollBy({left: Math.max(280, track.clientWidth * .8), behavior: 'smooth'});
  }));

  // Project screenshot preview dialog.
  const modal = $('#screenshot-modal');
  const modalImg = $('#screenshot-modal-img');
  const modalTitle = $('#screenshot-modal-title');
  $$('.open-screenshot-btn').forEach(button => button.addEventListener('click', () => {
    if (!modal || !modalImg) return;
    modalImg.src = button.dataset.screenshotSrc || '';
    if (modalTitle) modalTitle.textContent = button.dataset.screenshotTitle || 'Project screenshot';
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.hidden = false;
  }));
  function closeScreenshot() {
    if (!modal) return;
    if (typeof modal.close === 'function' && modal.open) modal.close(); else modal.hidden = true;
    if (modalImg) modalImg.removeAttribute('src');
  }
  $('#close-screenshot-modal')?.addEventListener('click', closeScreenshot);
  modal?.addEventListener('click', event => { if (event.target === modal) closeScreenshot(); });
  modal?.addEventListener('close', () => { if (modalImg) modalImg.removeAttribute('src'); });

  // Contact form: prepare a mailto message; no backend service is assumed.
  const form = $('#contact-form');
  const feedback = $('#contact-feedback');
  form?.addEventListener('submit', event => {
    event.preventDefault();
    const name = $('#contact-name')?.value.trim() || '';
    const email = $('#contact-email')?.value.trim() || '';
    const message = $('#contact-message')?.value.trim() || '';
    if (!name || !email || !message) {
      if (feedback) feedback.textContent = 'Please complete all fields before sending.';
      return;
    }
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);
    if (feedback) feedback.textContent = 'Opening your email app to send the message…';
    window.location.href = `mailto:janithnavod88@gmail.com?subject=${subject}&body=${body}`;
  });

  // Keep the desktop navigation's active state in sync with the visible section.
  const sections = $$('main section[id]');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        $$('.nav-link').forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
      });
    }, {rootMargin: '-25% 0px -65% 0px'});
    sections.forEach(section => observer.observe(section));
  }
});
