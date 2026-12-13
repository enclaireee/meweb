// Mockup chrome: nav + breakers from <body data-now data-label>. Throwaway.
const b = document.body, now = Number(b.dataset.now), label = b.dataset.label;
const ui = document.createElement('div');
ui.className = 'ui';
ui.innerHTML = `
<nav class="nav chrome" aria-label="Site">
  <a href="#" class="on">Projects</a>
  <a href="#">CV <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v9m-4-4 4 4 4-4M3 14h10" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></a>
  <span style="display:inline-flex;align-items:center"><button class="on">EN</button><span class="sep" aria-hidden="true">/</span><button class="off">ID</button></span>
  <button aria-label="Sound off"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2zM11 6l4 4m0-4-4 4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>
</nav>
<div class="breakers chrome" aria-label="Sections"><ol>
${Array.from({ length: 10 }, (_, i) => `<li class="${i + 1 < now ? 'live' : i + 1 === now ? 'now' : ''}"><i></i>${i + 1 === now ? `<span><b>${String(now).padStart(2, '0')}</b>${label}</span>` : ''}</li>`).join('')}
</ol></div>`;
b.append(ui);
