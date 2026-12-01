(() => {
'use strict';
const root = document.getElementById('specialty');
if (!root) return;
const zoom = root.querySelector('#zoom-latte');
const latteDialog = root.querySelector('#latte-dialog');
zoom.addEventListener('click', () => latteDialog.showModal());

const proposal = root.querySelector('#coffee-proposal');
proposal.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(proposal);
  const fields = [['Имя и компания', 'sender'], ['Телефон или email', 'contact'], ['Что предлагаете', 'offer']];
  for (const [, name] of fields) {
    const field = proposal.elements.namedItem(name);
    if (!field.value.trim()) {
      field.value = '';
      field.reportValidity();
      return;
    }
  }
  const lines = fields.map(([label, name]) => label + ': ' + data.get(name).trim());
  const file = new Blob(['Заявка на предложение зерна\n\n' + lines.join('\n\n')], {type:'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Предложение зерна.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  root.querySelector('#proposal-status').textContent = 'Заявка подготовлена к скачиванию.';
});
})();
