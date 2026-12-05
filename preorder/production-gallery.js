(() => {
  'use strict';
  const dialog = document.querySelector('#hp-production-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const page = dialog.closest('.hp-page');
  const title = dialog.querySelector('#hp-production-title');
  const stage = dialog.querySelector('.hp-production-stage');
  const navigation = dialog.querySelector('.hp-production-navigation');
  const count = dialog.querySelector('.hp-production-count');
  let items = [];
  let selected = 0;
  let opener;
  let pressedBackdrop = false;

  function clearStage() {
    stage.querySelector('video')?.pause();
    stage.replaceChildren();
  }

  function show(index) {
    selected = (index + items.length) % items.length;
    const item = items[selected];
    const media = document.createElement(item.video ? 'video' : 'img');

    clearStage();
    title.textContent = item.title;
    count.textContent = (selected + 1) + ' / ' + items.length;
    if (item.video) {
      media.controls = true;
      media.playsInline = true;
      media.preload = 'metadata';
      media.poster = item.poster;
      media.setAttribute('aria-label', item.title);
    } else {
      media.alt = item.alt;
      if (item.landscape) media.className = 'hp-production-landscape';
    }
    media.src = item.src;
    stage.append(media);
  }

  function open(event, trigger, frames, index, mode) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || dialog.open) return;
    event.preventDefault();
    opener = trigger;
    items = frames;
    dialog.dataset.gallery = mode;
    navigation.hidden = items.length < 2;
    show(index);
    dialog.showModal();
  }

  const productionCards = [...page.querySelectorAll('.hp-production-card')];
  const production = productionCards.map(card => {
    const thumb = card.querySelector('img');
    return {
      src: card.href,
      title: card.querySelector('.hp-production-caption').textContent.trim(),
      alt: thumb.alt,
      video: card.hasAttribute('data-video'),
      poster: thumb.src,
      landscape: card.hasAttribute('data-landscape-crop')
    };
  });
  productionCards.forEach((card, index) => {
    card.addEventListener('click', event => open(event, card, production, index, 'production'));
  });

  function photoItem(figure) {
    const photo = figure.querySelector('img');
    return { src: photo.src, title: photo.alt, alt: photo.alt };
  }

  function enableZoom(figure, frames, index) {
    const photo = figure.querySelector('img');
    const link = document.createElement('a');
    link.className = 'hp-photo-zoom';
    link.href = frames[index].src;
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-label', 'Увеличить фото: ' + photo.alt);
    photo.before(link);
    link.append(photo);
    link.addEventListener('click', event => open(event, link, frames, index, 'product'));
  }

  page.querySelectorAll('.hp-product-visual').forEach(visual => {
    const groups = new Map();
    visual.querySelectorAll('.hp-product-image[data-photo] img').forEach(photo => {
      const figure = photo.closest('.hp-product-image');
      const key = figure.dataset.photo;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(figure);
    });
    groups.forEach(figures => {
      const frames = figures.map(photoItem);
      figures.forEach((figure, index) => enableZoom(figure, frames, index));
    });
  });
  page.querySelectorAll('.hp-story-photo img').forEach(photo => {
    const figure = photo.closest('.hp-story-photo');
    enableZoom(figure, [photoItem(figure)], 0);
  });

  dialog.querySelector('.hp-production-close').addEventListener('click', () => dialog.close());
  navigation.querySelectorAll('[data-production-step]').forEach(button => {
    button.addEventListener('click', () => show(selected + Number(button.dataset.productionStep)));
  });
  dialog.addEventListener('keydown', event => {
    if (items.length < 2 || event.target.closest('video')) return;
    const offset = { ArrowLeft:-1, ArrowRight:1 }[event.key];
    if (!offset) return;
    event.preventDefault();
    show(selected + offset);
  });

  function isBackdrop(event) {
    if (event.target !== dialog) return false;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
  }

  dialog.addEventListener('pointerdown', event => { pressedBackdrop = isBackdrop(event); });
  dialog.addEventListener('click', event => {
    if (pressedBackdrop && isBackdrop(event)) dialog.close();
    pressedBackdrop = false;
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    clearStage();
    pressedBackdrop = false;
    opener?.focus({ preventScroll:true });
    opener = null;
  });
})();
