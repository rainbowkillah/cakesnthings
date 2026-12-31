'use strict';

(() => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  if (menu && nav) {
    const narrow = window.matchMedia('(max-width: 650px)');
    const setMenu = (open) => {
      menu.setAttribute('aria-expanded', String(open));
      nav.hidden = narrow.matches && !open;
    };
    const syncMenu = () => {
      menu.hidden = !narrow.matches;
      setMenu(false);
    };
    menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setMenu(false);
    });
    narrow.addEventListener('change', syncMenu);
    syncMenu();
  }

  const filterBar = document.querySelector('.filter-bar');
  if (filterBar) {
    filterBar.hidden = false;
    const buttons = [...filterBar.querySelectorAll('[data-filter]')];
    const cards = [...document.querySelectorAll('#gallery [data-category]')];
    const status = document.querySelector('#gallery-status');
    buttons.forEach((button) => button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      let count = 0;
      cards.forEach((card) => {
        card.hidden = filter !== 'all' && card.dataset.category !== filter;
        if (!card.hidden) count += 1;
      });
      if (status) status.textContent = count + (count === 1 ? ' category shown.' : ' categories shown.');
    }));
  }

  const form = document.querySelector('#inquiry-form');
  if (!form) return;
  const category = document.querySelector('#category');
  const initialCategory = new URLSearchParams(window.location.search).get('category');
  if (initialCategory && [...category.options].some((option) => option.value === initialCategory)) {
    category.value = initialCategory;
  }
  // Keep the fields entirely in memory; no server, tracking, persistent storage or submission.
  const draftPanel = document.querySelector('#draft-panel');
  const draftText = document.querySelector('#draft-text');
  const emailDraft = document.querySelector('#email-draft');
  const draftStatus = document.querySelector('#draft-status');
  const copy = document.querySelector('#copy-draft');
  const subject = 'Cakes N Things — Website inquiry';
  const updateEmail = () => {
    emailDraft.href = 'mailto:cakesnthings735@gmail.com?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(draftText.value);
  };
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const name = form.elements.name.value.trim();
    const details = form.elements.details.value.trim();
    if (!name || !details) {
      const field = !name ? form.elements.name : form.elements.details;
      field.setCustomValidity('Please enter a response.');
      field.reportValidity();
      field.addEventListener('input', () => field.setCustomValidity(''), { once: true });
      return;
    }
    const selected = category.options[category.selectedIndex].text;
    const values = [
      'Hi Kristen,', '', 'I would love to discuss a creation with you.',
      'Name: ' + name, 'Email: ' + form.elements.email.value.trim(),
      'Category: ' + selected, 'Desired date: ' + (form.elements.date.value || 'Flexible / not specified'),
      'Servings / quantity: ' + (form.elements.quantity.value || 'Not specified'), '',
      'Details:', details, '', 'Please let me know your availability and quote. Thank you!'
    ];
    draftText.value = values.join('\n');
    draftPanel.hidden = false;
    draftStatus.textContent = 'Draft prepared. Nothing has been sent.';
    updateEmail();
    draftText.focus();
  });
  draftText.addEventListener('input', updateEmail);
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draftText.value);
      draftStatus.textContent = 'Inquiry draft copied.';
    } catch {
      draftText.focus(); draftText.select();
      draftStatus.textContent = 'Text selected. Copy it using your device’s copy command.';
    }
  });
  form.hidden = false;
})();
