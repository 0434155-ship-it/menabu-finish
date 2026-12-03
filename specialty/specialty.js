'use strict';
const latteTrack = document.querySelector('#latte-track');
const lattePause = document.querySelector('#latte-pause');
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

const latteView = document.querySelector('#latte-view');
const latteFull = document.querySelector('#latte-full');
const latteCount = document.querySelector('#latte-count');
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

document.querySelector('#latte-prev').addEventListener('click', () => showLattePhoto(currentPhoto - 1));
document.querySelector('#latte-next').addEventListener('click', () => showLattePhoto(currentPhoto + 1));
latteView.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showLattePhoto(currentPhoto + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

const proposal = document.querySelector('#coffee-proposal');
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
  document.querySelector('#proposal-status').textContent = 'Заявка подготовлена к скачиванию.';
});