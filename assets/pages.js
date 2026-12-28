// Opens a paper when its name is in the address, and the front page otherwise.
{
  const home = document.getElementById('home');
  const views = [...document.querySelectorAll('.view')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let open = null, place = 0, first = true;

  const paint = (id) => {
    const next = views.find((v) => v.id === id) || null;
    const back = open && !next;
    if (!open && next && !first) place = scrollY;
    views.forEach((v) => { v.hidden = v !== next; });
    home.hidden = !!next;
    if (next) {
      scrollTo(0, 0);
      if (!first) next.querySelector('h2').focus({ preventScroll: true });
    } else if (back && !id) {
      scrollTo(0, place);
    } else if (id && id !== 'home') {
      document.getElementById(id)?.scrollIntoView();
    } else if (!first) {
      scrollTo(0, 0);
    }
    open = next;
    document.title = next ? `${next.dataset.name} | Saurav Sharma` : 'Saurav Sharma';
    first = false;
  };

  const go = () => {
    const id = location.hash.slice(1);
    const change = views.some((v) => v.id === id) || open;
    if (first || !change || calm.matches || !document.startViewTransition) paint(id);
    else document.startViewTransition(() => paint(id));
  };

  addEventListener('hashchange', go);
  // the same link twice: the address does not change, so nothing would happen
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.hash === location.hash && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(); }
  });
  go();
}
