(() => {
'use strict';
const root = document.getElementById('specialty');
if (!root) return;
const latteTrack = root.querySelector('#latte-track');
const lattePause = root.querySelector('#latte-pause');
const lattePhotos = [...latteTrack.querySelectorAll('.latte-tile')];
const latteMotion = matchMedia('(prefers-reduced-motion: reduce)');

lattePhotos.forEach((photo, index) => {
  const copy = photo.parentElement.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelector('button').tabIndex = -1;
  copy.dataset.photoIndex = index;
  latteTrack.append(copy);
  photo.parentElement.dataset.photoIndex = index;
});

function pauseLatteFilm(paused) {
  latteTrack.classList.toggle('still', paused);
  latteTrack.classList.toggle('is-playing', !paused);
  lattePause.dataset.paused = String(paused);
  lattePause.textContent = paused ? 'Продолжить' : 'Пауза';
  lattePause.setAttribute('aria-label', paused ? 'Запустить ленту латте-арта' : 'Приостановить ленту латте-арта');
}

pauseLatteFilm(latteMotion.matches);
lattePause.addEventListener('click', () => pauseLatteFilm(lattePause.dataset.paused !== 'true'));
latteMotion.addEventListener('change', event => pauseLatteFilm(event.matches));

const latteView = root.querySelector('#latte-view');
const latteFull = root.querySelector('#latte-full');
const latteCount = root.querySelector('#latte-count');
let currentPhoto = 0;

function showLattePhoto(index) {
  currentPhoto = (index + lattePhotos.length) % lattePhotos.length;
  latteFull.src = lattePhotos[currentPhoto].dataset.full;
  latteFull.alt = lattePhotos[currentPhoto].getAttribute('aria-label');
  latteCount.textContent = (currentPhoto + 1) + ' / ' + lattePhotos.length;
}

latteTrack.addEventListener('click', event => {
  const tile = event.target.closest('.latte-tile');
  if (!tile) return;
  showLattePhoto(Number(tile.parentElement.dataset.photoIndex));
  latteView.showModal();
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