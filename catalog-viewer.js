(() => {
  'use strict';

  const grid = document.getElementById('grid');
  const viewer = document.getElementById('catalogViewer');
  const photo = document.getElementById('viewPhoto');
  const message = document.getElementById('viewMessage');
  const caption = document.getElementById('viewCaption');
  const options = document.getElementById('viewOptions');
  const closeButton = document.getElementById('closeCatalogViewer');
  const status = document.getElementById('viewStatus');
  let backdropPress = false;
  let trigger, images, productName, active = 0, generation = 0;

  function showPhoto(index) {
    const request = ++generation;
    active = index;
    position.textContent = (index + 1) + ' / ' + images.length;
    const description = viewLabel(images[index], index);
    status.textContent = '';
    photo.style.visibility = 'hidden';
    message.hidden = true;
    const source = mnbMedia(images[index]);
    const loader = new Image();
    loader.onload = () => {
      if (request !== generation || !viewer.open) return;
      viewer.style.setProperty('--viewer-photo-ratio', String(loader.naturalWidth / loader.naturalHeight));
      photo.alt = productName + ' — ' + description.toLowerCase();
      photo.src = source;
      photo.style.visibility = 'visible';
      status.textContent = images.length > 1
        ? description + ' (' + (index + 1) + ' из ' + images.length + ')'
        : description;
    };
    loader.onerror = () => {
      if (request !== generation || !viewer.open) return;
      message.textContent = 'Фотография не загрузилась.';
      message.hidden = false;
    };
    loader.src = source;
  }

  function photoIndex(button, photos) {
    const index = Number(button.dataset.photoIndex);
    return Number.isInteger(index) && photos[index] ? index : null;
  }

  function openViewer(button) {
    const id = button.dataset.photo;
    const product = P.find(item => item.id === id);
    images = productViews(id, pick[id] ?? 0);
    const index = photoIndex(button, images);
    if (!product || index === null) return;
    trigger = button;
    productName = product.n;
    caption.textContent = productName;
    options.hidden = images.length < 2;
    viewer.classList.toggle('has-photo-navigation', !options.hidden);
    const cover = button.closest('.catalog-media')?.querySelector('img');
    viewer.style.setProperty('--viewer-photo-ratio', String(cover?.naturalHeight ? cover.naturalWidth / cover.naturalHeight : 4 / 3));
    document.documentElement.classList.add('catalog-viewing');
    viewer.showModal();
    closeButton.focus({ preventScroll: true });
    showPhoto(index);
  }

  grid.addEventListener('click', event => {
    const button = event.target.closest('button[data-photo]');
    if (button) openViewer(button);
  });
  const warmed = new Set();
  function preload(event) {
    const button = event.target.closest('button[data-photo]');
    if (!button) return;
    const photos = productViews(button.dataset.photo, pick[button.dataset.photo] ?? 0);
    const source = photos[photoIndex(button, photos)];
    if (source && !warmed.has(source)) {
      warmed.add(source);
      const img = new Image();
      img.src = mnbMedia(source);
    }
  }
  grid.addEventListener('pointerover', preload);
  grid.addEventListener('focusin', preload);
  function stepPhoto(step) {
    if (images.length < 2) return;
    showPhoto((active + step + images.length) % images.length);
  }

  function arrow(label, direction, step) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'viewer-' + direction;
    button.setAttribute('aria-label', label);
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h17m-6-6 6 6-6 6"/></svg>';
    button.addEventListener('click', () => stepPhoto(step));
    return button;
  }

  const position = document.createElement('span');
  position.className = 'viewer-position';
  position.setAttribute('aria-hidden', 'true');
  options.setAttribute('aria-label', 'Фотографии изделия');
  options.replaceChildren(
    arrow('Предыдущее фото', 'prev', -1),
    position,
    arrow('Следующее фото', 'next', 1)
  );

  function pressedBackdrop(event) {
    if (event.target !== viewer) return false;
    const rect = viewer.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
  }

  closeButton.addEventListener('click', () => viewer.close());
  viewer.addEventListener('pointerdown', event => { backdropPress = pressedBackdrop(event); });
  viewer.addEventListener('click', event => {
    if (backdropPress && pressedBackdrop(event)) viewer.close();
    backdropPress = false;
  });
  viewer.addEventListener('keydown', event => {
    if (images.length > 1 && ['ArrowRight','ArrowLeft'].includes(event.key)) {
      event.preventDefault();
      stepPhoto(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  viewer.addEventListener('close', () => {
    if (viewer.open) return;
    generation++;
    backdropPress = false;
    photo.style.visibility = 'hidden';
    photo.removeAttribute('src');
    message.hidden = true;
    document.documentElement.classList.remove('catalog-viewing');
    trigger?.focus({ preventScroll: true });
  });
})();
