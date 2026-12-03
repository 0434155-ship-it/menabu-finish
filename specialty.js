(() => {
'use strict';
const root = document.getElementById('specialty');
if (!root) return;
const latteTrack = root.querySelector('#latte-track');
const latteBack = root.querySelector('#latte-back');
const latteForward = root.querySelector('#latte-forward');
const lattePhotos = [...latteTrack.querySelectorAll('.latte-tile')];

function scrollLatteTrack(direction) {
  const step = lattePhotos[1].getBoundingClientRect().left - lattePhotos[0].getBoundingClientRect().left;
  const maxScroll = latteTrack.scrollWidth - latteTrack.clientWidth;
  let next = latteTrack.scrollLeft + step * direction;
  if (direction > 0 && latteTrack.scrollLeft >= maxScroll - 2) next = 0;
  if (direction < 0 && latteTrack.scrollLeft <= 2) next = maxScroll;
  latteTrack.scrollTo({ left: next, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}

latteBack.addEventListener('click', () => scrollLatteTrack(-1));
latteForward.addEventListener('click', () => scrollLatteTrack(1));

const latteView = root.querySelector('#latte-view');
const latteFull = root.querySelector('#latte-full');
const latteCount = root.querySelector('#latte-count');
let currentPhoto = 0;

function showLattePhoto(index) {
  currentPhoto = (index + lattePhotos.length) % lattePhotos.length;
  latteFull.src = lattePhotos[currentPhoto].dataset.full;
  latteFull.alt = lattePhotos[currentPhoto].getAttribute('aria-label').split(' — ')[0];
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