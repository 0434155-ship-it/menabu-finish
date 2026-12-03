'use strict';
const latteTrack = document.querySelector('#latte-track');
const latteBack = document.querySelector('#latte-back');
const latteForward = document.querySelector('#latte-forward');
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

const latteView = document.querySelector('#latte-view');
const latteFull = document.querySelector('#latte-full');
const latteCount = document.querySelector('#latte-count');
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