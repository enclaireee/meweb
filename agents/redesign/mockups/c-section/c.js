// Mockup chrome: sheet border (zones A-J on top, sheets 01-10 on the bottom = the gauge), nav, small title
// block. From <body data-now data-label data-tb>. Throwaway.
const typ = new URLSearchParams(location.search).get('type');
document.documentElement.dataset.type = typ || 't1'; // t1 is the default since the type pass
const b = document.body, now = Number(b.dataset.now), label = b.dataset.label, phone = innerWidth <= 600;
const zones = phone ? 'ABCDE' : 'ABCDEFGHIJ';
const ui = document.createElement('div');
ui.className = 'ui';
ui.innerHTML = `
<div class="sheet label" aria-hidden="true">
  <div class="z zt">${[...zones].map((z) => `<span>${z}</span>`).join('')}</div>
  <div class="z zb">${Array.from({ length: 10 }, (_, i) => `<span class="${i + 1 === now ? 'now' : i + 1 < now ? 'past' : ''}">${phone ? i + 1 : String(i + 1).padStart(2, '0')}</span>`).join('')}</div>
</div>
<nav class="nav" aria-label="Site">
  <a href="#">Projects</a>
  <a href="#">CV <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v9m-4-4 4 4 4-4M3 14h10" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></a>
  <span style="display:inline-flex;align-items:center"><button>EN</button><span class="sep" aria-hidden="true">/</span><button class="off">ID</button></span>
  <button aria-label="Sound off"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2zM11 6l4 4m0-4-4 4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>
</nav>
${b.dataset.tb === 'off' ? '' : `<div class="tb"><span class="label" style="color:var(--gr-300);align-self:center">Sheet ${String(now).padStart(2, '0')} / 10</span><span class="v">${label}</span></div>`}`;
b.append(ui);
