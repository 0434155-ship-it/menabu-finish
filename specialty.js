(() => {
'use strict';
const root = document.getElementById('specialty');
if (!root) return;
const zoom = root.querySelector('#zoom-latte');
const latteDialog = root.querySelector('#latte-dialog');
zoom.addEventListener('click', () => latteDialog.showModal());

const lattePhotos = [...latteDialog.querySelectorAll('.latte-tile')];
const latteView = root.querySelector('#latte-view');
const latteFull = root.querySelector('#latte-full');
const latteCount = root.querySelector('#latte-count');
let currentPhoto = 0;

function showLattePhoto(index) {
  currentPhoto = (index + lattePhotos.length) % lattePhotos.length;
  latteFull.src = lattePhotos[currentPhoto].dataset.full;
  latteFull.alt = 'Латте-арт Даши Карахан, фото ' + (currentPhoto + 1);
  latteCount.textContent = (currentPhoto + 1) + ' / ' + lattePhotos.length;
}

lattePhotos.forEach((photo, index) => {
  photo.addEventListener('click', () => {
    showLattePhoto(index);
    latteView.showModal();
  });
});

root.querySelector('#latte-prev').addEventListener('click', () => showLattePhoto(currentPhoto - 1));
root.querySelector('#latte-next').addEventListener('click', () => showLattePhoto(currentPhoto + 1));
latteView.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showLattePhoto(currentPhoto + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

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