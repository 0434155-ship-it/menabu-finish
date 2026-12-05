
(() => {
  'use strict';
  const gallery = document.querySelector('.hp-production');
  const dialog = document.querySelector('#hp-production-dialog');
  if (!gallery || !dialog || typeof dialog.showModal !== 'function') return;

  const cards = [...gallery.querySelectorAll('.hp-production-card')];
  const title = dialog.querySelector('#hp-production-title');
  const stage = dialog.querySelector('.hp-production-stage');
  const count = dialog.querySelector('.hp-production-count');
  let selected = 0;
  let opener;

  function clearStage() {
    stage.querySelector('video')?.pause();
    stage.replaceChildren();
  }

  function show(index) {
    selected = (index + cards.length) % cards.length;
    const card = cards[selected];
    const thumb = card.querySelector('img');
    const caption = card.querySelector('.hp-production-caption').textContent.trim();
    const isVideo = card.hasAttribute('data-video');
    const media = document.createElement(isVideo ? 'video' : 'img');

    clearStage();
    title.textContent = caption;
    count.textContent = (selected + 1) + ' / ' + cards.length;
    if (isVideo) {
      media.controls = true;
      media.playsInline = true;
      media.preload = 'metadata';
      media.poster = thumb.src;
      media.setAttribute('aria-label', caption);
    } else {
      media.alt = thumb.alt;
      if (card.hasAttribute('data-landscape-crop')) media.className = 'hp-production-landscape';
    }
    media.src = card.href;
    stage.append(media);
  }

  cards.forEach((card, index) => {
    card.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = card;
      show(index);
      dialog.showModal();
    });
  });
  dialog.querySelector('.hp-production-close').addEventListener('click', () => dialog.close());
  dialog.querySelectorAll('[data-production-step]').forEach(button => {
    button.addEventListener('click', () => show(selected + Number(button.dataset.productionStep)));
  });
  dialog.addEventListener('keydown', event => {
    if (event.target.closest('video')) return;
    const offset = { ArrowLeft:-1, ArrowRight:1 }[event.key];
    if (!offset) return;
    event.preventDefault();
    show(selected + offset);
  });
  dialog.addEventListener('close', () => {
    clearStage();
    opener?.focus({ preventScroll:true });
  });
})();
