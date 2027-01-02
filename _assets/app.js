const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = $('#menu');
function toggleMenu(open) {
  $('header').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? '×' : '☰';
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') === 'false');
$('nav').onclick = () => toggleMenu(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') toggleMenu(false);
});

const modal = $('dialog');
all('.demo').forEach(button => button.onclick = () => {
  toggleMenu(false);
  $('form [role=status]').textContent = '';
  modal.showModal();
});
$('#close').onclick = () => modal.close();
$('form').onsubmit = event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  const body = `I'd like a Salesloft AI demo for ${data.company}.\n\n${data.person}\n${data.email}`;
  $('form [role=status]').textContent = 'If your email app did not open, send your name and company to sales@salesloftai.com.';
  location.href = 'mailto:sales@salesloftai.com?subject=Demo%20request&body=' + encodeURIComponent(body);
};

function group(selector, update) {
  const buttons = all(selector + ' button');
  buttons.forEach((button, i) => {
    button.onclick = () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
      update(i, button);
    };
    button.onkeydown = e => {
      const index = {ArrowLeft:(i+buttons.length-1)%buttons.length, ArrowRight:(i+1)%buttons.length, Home:0, End:buttons.length-1}[e.key];
      if (!Number.isInteger(index)) return;
      e.preventDefault();
      buttons[index].focus();
      buttons[index].click();
    };
  });
}
if ($('#explorer')) {
  const labels = all('.signal span');
  const views = [
    labels.map(s => s.textContent),
    ['Quote expired','Activity fell 32%','No reply in 14 days','Demo postponed','Champion left','Competitor added','Contract unopened','Close date slipped'],
    ['Budget approved','Pipeline up 12%','Renewal confirmed','Review completed','New decision maker','Expansion likely','Proposal signed','Start date set'],
    ['Downloaded guide','Clicked retargeting ad','Joined newsletter','Watched product tour','Registered for event','Visited from search','Requested details','Started a trial']
  ];
  group('.modes', (index, button) => {
    labels.forEach((label,i) => label.textContent = views[index][i]);
    $('.modes').scrollLeft += button.getBoundingClientRect().left - $('.modes').getBoundingClientRect().left;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('.sky').animate([{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'none'}],350);
  });

  const channels = [
    {name:'Paid search',roas:4.8,cac:85,ltv:620,series:[42,60,55,77,82,96],buyers:[176,189,218],repeat:[42,36,21]},
    {name:'Social',roas:3.2,cac:64,ltv:410,series:[35,30,51,48,70,64],buyers:[215,246,284],repeat:[35,29,16]},
    {name:'Email',roas:6.4,cac:32,ltv:785,series:[71,96,80,113,102,128],buyers:[325,362,396],repeat:[58,44,33]}
  ];
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  const slider = $('#slider');
  let channel = channels[0];
  function estimate() {
    const spend = Number(slider.value);
    $('output').textContent = money(spend);
    $('#selected').textContent = channel.name + ' · ' + channel.roas + '× ROAS ↑';
    $('#estimate').textContent = money(spend * channel.roas) + ' revenue · ' + Math.round((channel.roas-1)*100) + '% ROI';
  }
  function render(i) {
    channel = channels[i];
    const {roas,cac,ltv,series,buyers,repeat} = channel;
    $('#metrics').innerHTML = [['ROAS',roas+'×'],['CAC',money(cac)],['LTV',money(ltv)]].map(([key,value]) =>
      `<div><small>${key}</small><strong>${value}</strong></div>`).join('');
    const months = ['Jul','Aug','Sep','Oct','Nov','Dec'];
    const points = series.map((v,j) => [38+j*76,165-v]);
    $('#chart').innerHTML = `<svg viewBox="0 0 456 205" role="img" aria-label="Monthly revenue in thousands of dollars, July through December: ${series.join(', ')}">
      ${points.map(([x,y],j) => `<rect x="${x-21}" y="${y}" width="42" height="${series[j]}" rx="4" fill="#6a5e58"/>
      <g text-anchor="middle" fill="#eae3dd" font-size="15"><text x="${x}" y="${y-13}">${money(series[j])}k</text><text x="${x}" y="190">${months[j]}</text></g>`).join('')}
      <polyline points="${points.join(' ')}" fill="none" stroke="#5de27e" stroke-width="3"/>
      ${points.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#5de27e"/>`).join('')}</svg>`;
    $('tbody').innerHTML = buyers.map((n,j) => `<tr><td>${months[j+3]}</td><td>${n}</td><td>${repeat[j]}%</td></tr>`).join('');
    estimate();
  }
  group('#channels', render);
  slider.oninput = estimate;
  render(0);
  group('#billing', annual => all('[data-price]').forEach(price => {
    const monthly = Number(price.dataset.price) * (annual ? .8 : 1);
    price.textContent = money(monthly);
    price.nextElementSibling.textContent = annual ? money(monthly*12) + ' billed annually' : 'Monthly billing';
  }));
}
