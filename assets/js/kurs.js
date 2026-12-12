const Kurs = {
  read(key) {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    } catch {
      return {};
    }
  },

  save(key, state) {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Bei gesperrtem Speicher bleiben die Übungen in der Sitzung nutzbar.
    }
  },

  feedback(element, text, type = '') {
    if (element.textContent !== text) element.textContent = text;
    element.classList.toggle('success', type === 'success');
    element.classList.toggle('error', type === 'error');
  }
};

document.querySelectorAll('details.task[id]').forEach(task => {
  const key = 'inf6-' + document.body.dataset.pageKey + '-abschnitte-v1';
  const open = Kurs.read(key)[task.id];
  if (typeof open === 'boolean') task.open = open;
  if (location.hash === '#' + task.id) task.open = true;
  task.addEventListener('toggle', () => {
    Kurs.save(key, { ...Kurs.read(key), [task.id]: task.open });
  });
});

document.querySelectorAll('dialog').forEach(dialog => {
  const trigger = document.querySelector('[data-dialog="' + dialog.id + '"]');
  trigger.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => trigger.focus({ preventScroll: true }));
});
