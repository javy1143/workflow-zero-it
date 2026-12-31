'use strict';
const menu = document.querySelector('.services-menu');
const toggle = menu.querySelector('summary');
function dismissMenu(event) {
  if (menu.open && !menu.contains(event.target)) menu.open = false;
}
document.addEventListener('click', dismissMenu);
document.addEventListener('focusin', dismissMenu);
document.addEventListener('keydown', event => {
  if (!menu.open || event.key !== 'Escape') return;
  menu.open = false;
  toggle.focus();
});
menu.addEventListener('click', event => {
  if (event.target.closest('a')) menu.open = false;
});
window.addEventListener('pageshow', event => {
  if (event.persisted) menu.open = false;
});
