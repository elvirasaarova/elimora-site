const form = document.querySelector('[data-public-lead]');
document.querySelectorAll('[data-plan]').forEach(link => link.addEventListener('click', () => {
 try { sessionStorage.setItem('elimora-selected-plan',link.dataset.plan); } catch {}
 const select = form?.querySelector('[name="plan"]');
 if (select && Array.from(select.options).some(option => option.value === link.dataset.plan)) {
  select.value = link.dataset.plan;
  select.dispatchEvent(new Event('change', {bubbles:true}));
 }
}));
document.querySelectorAll('[data-profile-tab]').forEach(button => button.addEventListener('click', () => {
 const profile = button.closest('.ps-profile');
 profile.querySelectorAll('[data-profile-tab]').forEach(tab => tab.setAttribute('aria-pressed',String(tab === button)));
 profile.querySelectorAll('[data-profile-panel]').forEach(panel => { panel.hidden = panel.dataset.profilePanel !== button.dataset.profileTab; });
}));
