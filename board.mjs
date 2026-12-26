// Polar coordinates on the face, clockwise from 20. Both single areas score alike.
const numbers = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const regions = [
  ['S', 16, 99.4], ['T', 99.4, 107.4], ['S', 107.4, 162], ['D', 162, 170]
];
const point = (angle, radius) => {
  const rad = angle * Math.PI / 180;
  return [+(Math.sin(rad) * radius).toFixed(3), +(-Math.cos(rad) * radius).toFixed(3)];
};
function segment(angle, from, to) {
  return `M${point(angle-9,from)} L${point(angle-9,to)} A${to} ${to} 0 0 1 ${point(angle+9,to)}
    L${point(angle+9,from)} A${from} ${from} 0 0 0 ${point(angle-9,from)} Z`;
}

export function mountBoard(svg, onHit) {
  let beds = '', labels = '', markers = '', ribs = '';
  numbers.forEach((n, i) => {
    const angle = 18 * i;
    const [x,y] = point(angle, 186.6);
    labels += `<text x="${x}" y="${y+6.6}">${n}</text>`;
    ribs += `M${point(angle-9,16)}L${point(angle-9,170)}`;
    for (const [type, r1, r2] of regions) {
      const color = (type === 'S' ? ['#19191a','#ede1c5'] : ['#d52f34','#008866'])[i%2];
      beds += `<path class="bed" data-field="${type+n}" d="${segment(angle,r1,r2)}" fill="${color}"/>`;
    }
    const at = point(angle-9, 198);
    markers += `<circle cx="${at[0]}" cy="${at[1]}" r="1.1" fill="#808186"/>`;
  });
  svg.innerHTML = `
    <defs>
      <linearGradient id="rim" x2=".28" y2="1">
        <stop stop-color="#6a6b71"/><stop offset=".18" stop-color="#35363c"/>
        <stop offset=".46" stop-color="#16171a"/><stop offset=".77" stop-color="#494b52"/>
        <stop offset="1" stop-color="#1b1c21"/>
      </linearGradient>
      <radialGradient id="light" cx=".40" cy=".2" r=".85">
        <stop stop-color="#fff" stop-opacity=".075"/>
        <stop offset=".5" stop-color="#343331" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity=".28"/>
      </radialGradient>
      <radialGradient id="surround">
        <stop offset=".79" stop-color="#050506"/><stop offset=".89" stop-color="#121316"/>
        <stop offset="1" stop-color="#0b0b0c"/>
      </radialGradient>
      <pattern id="sisal" patternUnits="userSpaceOnUse" width="100" height="100">
        <image href="icons/grain.png" width="100" height="100" preserveAspectRatio="none"/>
      </pattern>
    </defs>
    <circle r="208.5" fill="#080809" stroke="#48494e" stroke-width=".8"/>
    <circle r="205" fill="#0b0c0e" stroke="url(#rim)" stroke-width="5"/>
    <circle r="201" fill="url(#surround)" stroke="#323335"/>
    <circle r="173" stroke="#333338" fill="none" stroke-width=".8"/>
    ${markers}
    <g class="numbers" text-anchor="middle" fill="#f3f2ec" font-size="18.5" font-weight="700">${labels}</g>
    <g class="beds">
      ${beds}
      <circle class="bed" data-field="SB" r="16" fill="#008866"/>
      <circle class="bed" data-field="Bull" r="6.35" fill="#d52f34"/>
    </g>
    <g pointer-events="none">
      <circle r="200" fill="url(#sisal)" opacity=".32" style="mix-blend-mode:soft-light"/>
      <circle r="200" fill="url(#light)"/>
      <g fill="none" stroke="#cbc7bb" stroke-width=".78">
        <path d="${ribs}"/>
        ${[6.35,16,99.4,107.4,162,170].map(r=>`<circle r="${r}"/>`).join('')}
      </g>
    </g>
    <g class="pins" text-anchor="middle"></g>`;

  const pins = svg.querySelector('.pins');
  svg.addEventListener('click', event => {
    const name = event.target.closest('[data-field]')?.dataset.field;
    if (name) onHit(name);
  });
  function focus(name) {
    for (const pin of pins.children) pin.classList.toggle('highlight', pin.dataset.field === name);
  }
  function show(path) {
    // Repeated hits share a numbered marker. Adjacent bull targets need a leader.
    const groups = new Map();
    path.forEach(({name}, i) => {
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name).push(i+1);
    });
    for (const bed of svg.querySelectorAll('.bed'))
      bed.classList.toggle('aim', groups.has(bed.dataset.field));
    pins.innerHTML = [...groups].map(([name, indices]) => {
      const type = name[0];
      const isSB = name === 'SB';
      const [x,y] = name === 'Bull' ? [0,0] : isSB ? [11,0]
        : point(18 * numbers.indexOf(Number(name.slice(1))), {T:103.4, D:166, S:134.7}[type]);
      const lead = isSB && groups.has('Bull') ? 30 : 0;
      const label = indices.join('·');
      const w = 24 + 14 * (indices.length-1);
      return `<g data-field="${name}" transform="translate(${x+lead} ${y})">
        ${lead ? '<path d="M-30 0H0" stroke="#ffda50" stroke-width="2"/>' : ''}
        <rect x="${-w/2}" y="-12" width="${w}" height="24" rx="12" stroke="#161411" stroke-width="2" fill="#ffda50"/>
        <text y="5.6" font-size="15" font-weight="700" fill="#18140a">${label}</text>
      </g>`;
    }).join('');
  }
  return {show, focus};
}
