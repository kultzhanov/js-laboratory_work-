for (const link of document.querySelectorAll('.menu__link')) {
  const submenu = link.closest('.menu__item').querySelector(':scope > .menu_sub');
  if (!submenu) {
    continue;
  }

  link.setAttribute('aria-expanded', String(submenu.classList.contains('menu_active')));
  link.addEventListener('click', event => {
    event.preventDefault();
    const isOpening = !submenu.classList.contains('menu_active');
    const parentMenu = link.closest('.menu');

    for (const openMenu of parentMenu.querySelectorAll(':scope > .menu__item > .menu_sub.menu_active')) {
      openMenu.classList.remove('menu_active');
      openMenu.closest('.menu__item').querySelector(':scope > .menu__link')
        .setAttribute('aria-expanded', 'false');
    }

    submenu.classList.toggle('menu_active', isOpening);
    link.setAttribute('aria-expanded', String(isOpening));
  });
}
