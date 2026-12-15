(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const language = byId('language');
  const navigation = byId('navigation');
  const menu = byId('menu');
  const isChinese = () => document.documentElement.lang === 'zh-CN';

  function setLanguage(chinese) {
    document.documentElement.lang = chinese ? 'zh-CN' : 'en';
    document.title = chinese ? '孔佳琪 (Jiaqi Kong) | 西湖大学' : 'Jiaqi Kong (孔佳琪) | Westlake University';
    navigation.setAttribute('aria-label', chinese ? '主导航' : 'Main navigation');
    language.textContent = chinese ? 'English' : '中文';
    language.title = chinese ? 'Switch to English' : '切换至中文';
  }

  let initialLanguage = 'en';
  try {
    initialLanguage = localStorage.getItem('kaynqi.language') || 'en';
  } catch { /* The offline preview also works without local storage. */ }
  setLanguage(initialLanguage === 'zh-CN');
  language.addEventListener('click', () => {
    setLanguage(!isChinese());
    try {
      localStorage.setItem('kaynqi.language', document.documentElement.lang);
    } catch { /* Storage may be disabled. */ }
  });

  function toggleNavigation(open) {
    navigation.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => {
    const open = !navigation.classList.contains('open');
    toggleNavigation(open);
    if (open) navigation.querySelector('a').focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggleNavigation(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
      toggleNavigation(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!navigation.contains(event.target) && event.target !== menu) toggleNavigation(false);
  });
  window.matchMedia('(min-width: 821px)').addEventListener('change', () => toggleNavigation(false));

  const timers = new WeakMap();
  async function copyText(button, source) {
    const value = source.textContent.trim();
    let copied = false;
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(source);
      try {
        copied = document.execCommand('copy');
      } catch { /* Keep the text selected for manual copying. */ }
      if (copied) selection.removeAllRanges();
    }
    const feedback = copied
      ? ['Copied', '已复制']
      : ['Text selected. Copy manually.', '已选中文本，请手动复制'];
    byId('message').textContent = feedback[isChinese() ? 1 : 0];
    const labels = button.querySelectorAll('span');
    clearTimeout(timers.get(button));
    labels.forEach((label, i) => {
      label.dataset.original ||= label.textContent;
      label.textContent = feedback[i];
    });
    timers.set(button, setTimeout(() => {
      labels.forEach(label => { label.textContent = label.dataset.original; });
      byId('message').textContent = '';
    }, 2200));
  }
  const emailButton = byId('copy-email');
  emailButton.addEventListener('click', () => copyText(emailButton, byId('email')));

  document.querySelectorAll('main .resources button').forEach(toggle => {
    const citation = byId(toggle.getAttribute('aria-controls'));
    const entry = citation.querySelector('pre');
    const copy = citation.querySelector('.copy');
    const download = citation.querySelector('[download]');
    download.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(entry.textContent + '\n');
    toggle.addEventListener('click', () => {
      citation.hidden = !citation.hidden;
      toggle.setAttribute('aria-expanded', String(!citation.hidden));
    });
    copy.addEventListener('click', () => copyText(copy, entry));
  });
})();
