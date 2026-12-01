(() => {
'use strict';
const root = document.getElementById('specialty');
if (!root) return;
const zoom = root.querySelector('#zoom-latte');
const latteDialog = root.querySelector('#latte-dialog');
zoom.addEventListener('click', () => latteDialog.showModal());

const proposal = root.querySelector('#coffee-proposal');
proposal.addEventListener('submit', event => {
  for (const name of ['sender', 'contact', 'offer']) {
    const field = proposal.elements.namedItem(name);
    if (!field.value.trim()) {
      event.preventDefault();
      field.value = '';
      field.reportValidity();
      return;
    }
  }
});
})();