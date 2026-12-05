(() => {
  'use strict';
  const page = document.getElementById('hp-page');
  if (!page) return;
  const embedded = page.hasAttribute('data-embedded');
  const menu = document.getElementById('mobileNav');
  const toggle = document.getElementById('menuToggle');
  if (!embedded && menu && toggle) {
    function setMenu(open) {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    }
    toggle.addEventListener('click', () => setMenu(menu.hidden));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !menu.hidden) {
        setMenu(false);
        toggle.focus();
      }
    });
  }
  const tabs = [...page.querySelectorAll('[role="tab"]')];
  const tablist = page.querySelector('.hp-category-tabs');
  const groups = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const rubles = new Intl.NumberFormat('ru-RU');
  tablist.hidden = false;

  function selectCategory(index) {
    tabs.forEach((tab, position) => {
      const active = index === position;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      const group = groups[position];
      const video = group.querySelector('video');
      if (!active && video && !video.paused) video.pause();
      group.hidden = !active;
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectCategory(index));
    tab.addEventListener('keydown', event => {
      const next = {ArrowLeft:(index + tabs.length - 1) % tabs.length, ArrowRight:(index + 1) % tabs.length, Home:0, End:tabs.length - 1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectCategory(next);
      tabs[next].focus();
    });
  });

  function updatePickupLimits(pickup) {
    const today = moscowDate();
    pickup.min = today > HOLIDAY_PICKUP_START ? today : HOLIDAY_PICKUP_START;
    pickup.max = HOLIDAY_PICKUP_END;
  }

  function product(group) {
    const form = group.querySelector('form');
    const option = form.querySelector('[data-flavor]')?.selectedOptions[0];
    const offer = (option || form).dataset;
    const weight = option?.dataset.large ? form.elements.weight?.value : undefined;
    return {
      id: option?.value || form.dataset.item,
      name: group.dataset.category === 'panettones' ? 'Панеттоне — ' + option.textContent.trim()
        : option?.textContent.trim() || form.querySelector('h3').textContent,
      size: (weight === 'large' ? offer.largeWeight : offer.weight) || '1 шт.',
      price: Number(offer[weight || 'base']),
      description: option?.dataset.description
    };
  }

  function showPhoto(group, offset = 0) {
    const id = product(group).id;
    const figures = [...group.querySelectorAll('[data-photo]')];
    const matching = figures.filter(figure => figure.dataset.photo === id);
    const controls = group.querySelector('.hp-carousel-controls');
    controls.hidden = matching.length < 2;
    if (!matching.length) {
      figures.forEach(figure => figure.hidden = true);
      return;
    }
    const current = matching.findIndex(figure => !figure.hidden);
    const index = (Math.max(current, 0) + offset + matching.length) % matching.length;
    const photo = matching[index];
    figures.forEach(figure => figure.hidden = figure !== photo);
    controls.querySelector('[data-carousel-caption]').textContent =
      (photo.dataset.view || photo.querySelector('img').alt) + ' · ' + (index + 1) + '/' + matching.length;
  }

  function updateProduct(group) {
    const item = product(group);
    const description = group.querySelector('p[data-description]');
    if (description) description.textContent = item.description;
    const weightField = group.querySelector('[data-panettone-weight]');
    if (weightField) {
      const hasChoice = item.id === 'panettone';
      weightField.hidden = !hasChoice;
      weightField.querySelector('select').disabled = !hasChoice;
      group.querySelector('[data-panettone-fixed]').hidden = hasChoice;
    }
    group.querySelector('[data-variant-price]').textContent = rubles.format(item.price) + ' ₽';
    showPhoto(group);
  }

  groups.forEach((group, index) => {
    group.setAttribute('role', 'tabpanel');
    group.setAttribute('aria-labelledby', tabs[index].id);
    const form = group.querySelector('form');
    const quantity = form.elements.quantity;
    const pickup = form.elements.pickup;
    updatePickupLimits(pickup);
    pickup.addEventListener('focus', () => updatePickupLimits(pickup));
    form.querySelector('[type=submit]').disabled = false;
    function updateQuantity() {
      form.querySelector('[data-quantity-step="-1"]').disabled = !quantity.value || quantity.valueAsNumber <= 1;
      form.querySelector('[data-quantity-step="1"]').disabled = quantity.valueAsNumber >= 999;
    }
    updateProduct(group);
    updateQuantity();

    group.querySelectorAll('[data-step]').forEach(button => {
      button.addEventListener('click', () => showPhoto(group, Number(button.dataset.step)));
    });
    group.querySelector('.hp-gallery-nav').addEventListener('keydown', event => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!step) return;
      event.preventDefault();
      showPhoto(group, step);
    });
    form.querySelectorAll('[data-quantity-step]').forEach(button => {
      button.addEventListener('click', () => {
        if (button.dataset.quantityStep === '1') quantity.stepUp(); else quantity.stepDown();
        updateQuantity();
      });
    });
    quantity.addEventListener('input', updateQuantity);
    form.addEventListener('change', event => {
      if (event.target.matches('[data-flavor], [name=weight]')) updateProduct(group);
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      updatePickupLimits(pickup);
      if (!form.reportValidity()) return;
      const item = product(group);
      addHolidayPreorder({
        id: 'holiday-' + item.id, name: item.name, vl: item.size, price: item.price,
        pickupDate: pickup.value, opt: pickupDateLabel(pickup.value), pre: 'holiday'
      }, quantity.valueAsNumber);
    });
  });
  selectCategory(0);

  function openLinkedProduct() {
    const hash = location.hash.slice(1);
    if (hash.startsWith('hp-order-')) {
      const orderIndex = groups.findIndex(group => group.querySelector('.hp-product-order').id === hash);
      if (orderIndex >= 0 && groups[orderIndex].hidden) {
        selectCategory(orderIndex);
        document.getElementById(hash).scrollIntoView({block:'start'});
      }
      return;
    }
    const key = hash.replace(/^hp-product-/, '');
    const index = groups.findIndex(group => [...group.querySelectorAll('[data-photo]')].some(photo => photo.dataset.photo === key));
    if (index === -1) return;
    selectCategory(index);
    const choice = groups[index].querySelector('[data-flavor]');
    if (choice) choice.value = key;
    updateProduct(groups[index]);
    page.querySelector('#hp-collection').scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange', openLinkedProduct);
  requestAnimationFrame(openLinkedProduct);

  const pickup = page.querySelector('.hp-pickup');
  if (pickup && 'IntersectionObserver' in window) {
    let stopSnow;
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(stopSnow);
      pickup.classList.toggle('hp-snow-visible', entry.isIntersecting);
      if (entry.isIntersecting) stopSnow = setTimeout(() => pickup.classList.remove('hp-snow-visible'), 4900);
    });
    observer.observe(pickup);
  }
})();
