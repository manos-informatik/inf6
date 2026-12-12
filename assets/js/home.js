document.querySelectorAll('a.topic').forEach(link => {
  link.addEventListener('keydown', event => {
    if (event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) link.click();
    }
  });
});
