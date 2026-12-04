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
  let controls = [];
  let trigger, images, productName, active = 0, generation = 0;

  function showPhoto(index) {
    const request = ++generation;
    active = index;
    controls.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    const description = viewLabel(images[index], index);
    status.textContent = '';
    photo.style.visibility = 'hidden';
    message.hidden = true;
    const source = mnbMedia(images[index]);
    const loader = new Image();
    loader.onload = () => {
      if (request !== generation || !viewer.open) return;
      photo.alt = productName + ' — ' + description.toLowerCase();
      photo.src = source;
      photo.style.visibility = 'visible';
      status.textContent = description;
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
    const annual = product.c === 'annual';
    const numbered = annual || images.length > 4;
    controls = images.map((path, i) => {
      const control = document.createElement('button');
      const label = viewLabel(path, i);
      control.type = 'button';
      control.textContent = numbered ? String(i + 1) : label;
      if (numbered) control.setAttribute('aria-label', annual ? label : `Фото ${i + 1}: ${label}`);
      control.addEventListener('click', () => {
        if (i !== active) showPhoto(i);
      });
      return control;
    });
    options.replaceChildren(...controls);
    options.hidden = controls.length < 2;
    options.classList.toggle('has-numbered-views', numbered);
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
  closeButton.addEventListener('click', () => viewer.close());
  viewer.addEventListener('keydown', event => {
    if (images.length > 1 && ['ArrowRight','ArrowLeft'].includes(event.key)) {
      event.preventDefault();
      const step = event.key === 'ArrowRight' ? 1 : -1;
      showPhoto((active + step + images.length) % images.length);
    }
  });
  viewer.addEventListener('close', () => {
    if (viewer.open) return;
    generation++;
    photo.style.visibility = 'hidden';
    photo.removeAttribute('src');
    message.hidden = true;
    document.documentElement.classList.remove('catalog-viewing');
    trigger?.focus({ preventScroll: true });
  });
})();
