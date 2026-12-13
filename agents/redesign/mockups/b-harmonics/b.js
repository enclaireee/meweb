// Mockup chrome: nav + figures gauge from <body data-now data-label>. Throwaway.
const b = document.body, now = Number(b.dataset.now), label = b.dataset.label;
const hump = (i) => {
  const x = i * 25, col = i + 1 < now ? 'rgb(243 239 230 / 0.6)' : i + 1 === now ? 'var(--mag)' : 'var(--ind-500)';
  return `<path d="M${x + 2} 30 Q${x + 12.5} ${i + 1 === now ? 2 : 14} ${x + 23} 30" fill="none" stroke="${col}" stroke-width="${i + 1 === now ? 2.2 : 1.4}"/>`;
};
const ui = document.createElement('div');
ui.className = 'ui';
ui.innerHTML = `
<nav class="nav chrome" aria-label="Site">
  <a href="#">Projects</a>
  <a href="#">CV <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v9m-4-4 4 4 4-4M3 14h10" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></a>
  <span style="display:inline-flex;align-items:center"><button>EN</button><span class="sep" aria-hidden="true">/</span><button class="off">ID</button></span>
  <button aria-label="Sound off"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2zM11 6l4 4m0-4-4 4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>
</nav>
<div class="figs chrome" aria-label="Sections"><svg viewBox="0 0 250 44" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => hump(i)).join('')}</svg><span><b>Fig. ${now}</b>${label}</span></div>`;
b.append(ui);
