export const arrow = '<svg aria-hidden="true" class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85"><path d="M5 19 19 5M5 5h14v14"/></svg>';
export const brand = '<svg class="brand" viewBox="0 0 64 36" aria-hidden="true"><path fill="currentColor" d="M0 1h25v7H8v6h15v7H8v7h17v7H0zM28 1h8v14L49 1h10L44 17l15 18H48L36 20v15h-8z"/></svg>';
export const icons = {
  Telegram:'<path d="M23 3.8 19.8 20c-.24 1.14-1 1.43-1.96.88l-5.2-3.84-2.51 2.43c-.28.28-.52.52-1.05.52l.37-5.32 9.69-8.76c.42-.38-.09-.59-.66-.21L6.5 13.23 1.37 11.6C.25 11.24.22 10.48 1.6 9.95L21.68 2.2C22.6 1.87 23.33 2.41 23 3.8Z"/>',
  GitHub:'<path d="M12 .6A11.69 11.69 0 0 0 8.3 23.37c.58.1.8-.25.8-.56v-2.18c-3.25.71-3.94-1.38-3.94-1.38-.53-1.35-1.3-1.71-1.3-1.71-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.8 2.74 1.28 3.41.98.11-.76.41-1.28.75-1.57-2.6-.3-5.34-1.3-5.34-5.78 0-1.28.46-2.32 1.21-3.14-.12-.3-.52-1.49.12-3.1 0 0 .99-.32 3.21 1.2a11 11 0 0 1 5.84 0c2.23-1.52 3.21-1.2 3.21-1.2.64 1.61.24 2.8.12 3.1.75.82 1.21 1.86 1.21 3.14 0 4.49-2.74 5.47-5.35 5.76.42.37.8 1.08.8 2.18v3.21c0 .31.21.67.8.56A11.69 11.69 0 0 0 12 .6"/>',
  X:'<path fill-rule="evenodd" d="M1 2h6.9l5.5 7.3L19.7 2H22l-7.5 8.7L23 22h-6.9l-5.9-7.8L3.4 22H1l8.1-9.2L1 2Zm3.6 1.8 12.4 16.4h2.4L7 3.8Z"/>'
};

export const orbit = `<svg viewBox="0 0 310 198" class="orbit" aria-hidden="true" fill="none">
  <g transform="rotate(-29 155 99)">
  <ellipse class="track" cx="155" cy="99" rx="162" ry="48" stroke="currentColor" stroke-width="2.6" pathLength="1"/>
  <ellipse class="satellite" cx="155" cy="99" rx="162" ry="48" stroke="currentColor" stroke-width="17" stroke-linecap="round" pathLength="1" stroke-dasharray=".0001 .9999" stroke-dashoffset="-.554"/>
  <path class="glint" fill="currentColor" d="M278 105c2 19 5 22 24 24-19 2-22 5-24 24-2-19-5-22-24-24 19-2 22-5 24-24"/>
  </g></svg>`;

// A layered isometric drawing. Each milestone moves the active plane.
export function machine(count) {
  const pcb = Array.from({length:5}, (_,i) => {
    const traces = Array.from({length:12},(__,j) => `<path d="M${61+j*9} ${165-j*4.5} l68 34 31 -15.5 40 20"/>`).join('');
    return `<g transform="translate(0 ${100-i*36})"><g class="layer l${i}">
       <path d="M18 157 180 238 342 157v7l-162 81-162-81z" fill="#171715" stroke="#171715"/>
       <path class="plane" d="M18 157 180 238 342 157 180 76z" stroke="#191919"/>
       <g stroke="currentColor" fill="none" stroke-width=".8"><path d="M32 157 180 231 328 157 180 83z"/>${traces}
       <path d="M154 104l102 51-22 11 36 18m-95-90 127 63-26 13m-115-70 109 55-19 10 29 15"/>
       <path class="plane" d="m105 157 75 37.5 75-37.5-75-37.5z"/>
       <path d="m115 157 65 32.5 65-32.5-65-32.5z"/>
       <path fill="currentColor" d="m136 157 44 22 44-22-44-22z"/></g>
       <path class="trace" d="M24 157 180 235 336 157" pathLength="1" stroke="#ffebbf" stroke-width="3" stroke-linecap="round"/>
       </g></g>`;
  }).join('');
  return `<figure class="machine" data-step="0" aria-hidden="true"><svg viewBox="0 -4 360 356" fill="none" stroke-linejoin="round"><path stroke="#999" stroke-dasharray="3 4" d="M18 97v195M342 97v195M180 10v310"/>${pcb}</svg>
    <canvas class="sculpture" aria-hidden="true"></canvas><div class="ticks">${'<i></i>'.repeat(count)}</div></figure>`;
}

// All three project drawings use the same isometric projection as the stack.
function block(x,y,w,h,accent=false) {
  return `<g class="part"><g transform="translate(${x} ${y})">
    <path fill="var(--ink)" d="M-${w} 0v${h}l${w} ${w/2}v-${h}Z"/>
    <path fill="${accent?'var(--hot)':'var(--paper)'}" d="M${w} 0v${h}l-${w} ${w/2}v-${h}Z"/>
    <path fill="${accent?'#ff825e':'var(--paper)'}" d="M-${w} 0 0 -${w/2} ${w} 0 0 ${w/2}Z"/></g></g>`;
}
const models = {
  GPUniq: block(36,15,15,16)+block(18,24,15,16)+block(54,24,15,16)+block(36,33,15,16,true),
  'GPUniq SDK': block(36,39,30,6)+block(36,27,30,6,true)+block(36,15,30,6),
  Statgram: block(54,11,13,34,true)+block(36,30,13,24)+block(18,49,13,14)
};
export function projectArt(name) {
  return `<svg class="model" aria-hidden="true" viewBox="0 -4 72 76" fill="none" stroke="var(--ink)" stroke-linejoin="round" stroke-width="1.5">${models[name]||''}</svg>`;
}

// Tilt each section of the ring a little further to give the wire its twist.
export function coil() {
  const rings = Array.from({length:42},(_,i)=>{
    const a=i*2*Math.PI/42;
    const x=150+84*Math.cos(a), y=150+79*Math.sin(a);
    const angle=180*a/Math.PI+32*Math.cos(2*a);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})"><ellipse rx="57" ry="27"/></g>`;
  }).join('');
  return `<svg class="coil" viewBox="0 0 300 300" fill="none" stroke="currentColor" stroke-width="1.45" aria-hidden="true">${rings}</svg>`;
}
