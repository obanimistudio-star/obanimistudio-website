const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
$('#year').textContent = new Date().getFullYear();
const mode = $('#appearance-theme');
mode.value = document.documentElement.dataset.theme === 'bright' ? 'bright' : 'dark';
function setMode() {
  document.documentElement.dataset.theme = mode.value;
  $('#browser-theme-color').content = {dark:'#0c0c0e',bright:'#fcf8f1'}[mode.value];
}
setMode();
mode.onchange = () => {
  setMode();
  try { localStorage.setItem('obanimistudio-theme',mode.value); } catch {}
};
const menu = $('.menu'), nav = $('#nav');
function toggle(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick = () => toggle(!nav.classList.contains('open'));
document.addEventListener('click',e => { if (!menu.contains(e.target)) toggle(false); });
document.addEventListener('focusin',e => { if (!e.target.closest('header')) toggle(false); });
document.addEventListener('keydown',e => {
  if (e.key==='Escape' && nav.classList.contains('open')) { toggle(false); menu.focus(); }
});
function press(group,selected) {
  all(group+' button').forEach(b=>b.setAttribute('aria-pressed',String(b===selected)));
}
all('.filters button').forEach(button=>button.onclick=()=>{
  press('.filters',button);
  const filter=button.textContent;
  all('[data-kind]').forEach(card=>card.hidden=filter!=='All' && filter!==card.dataset.kind);
  const n=all('[data-kind]:not([hidden])').length;
  $('#result').textContent=n+(n===1?" result":" results");
});

const packages=[
  ['Starter website',350,450,700],
  ['Professional organisation site',750,850,1150],
  ['Premium digital platform',1200,1350,2250]
];
function estimate(index,custom,share=1){
  const [,base,low,high]=packages[index];
  const money=value=>'£'+(value*share).toLocaleString('en-GB',{maximumFractionDigits:2});
  return custom?money(low)+'–'+money(high):'From '+money(base);
}
if($('#package')){
  function calculate(){
    const index=$('#package').selectedIndex, custom=$('#domain').selectedIndex===1;
    for(const [id,share] of [['total',1],['deposit',.5],['design',.25],['launch',.25]])
      $('#'+id).textContent=estimate(index,custom,share);
    $('#discuss').href='/?package='+index+'&domain='+Number(custom)+'#enquiry';
    $('#renewal').hidden=!custom;
  }
  $('#package').onchange=$('#domain').onchange=calculate;
  calculate();
}
all('[data-track]').forEach(button=>{
  const original=button.parentElement;
  button.onclick=()=>{
    all('.release-media iframe').forEach(frame=>{
      frame.parentElement.querySelector('button').hidden=false;
      frame.remove();
    });
    const player=document.createElement('iframe');
    player.src='https://www.youtube-nocookie.com/embed/'+button.dataset.track+'?autoplay=1';
    player.title=button.getAttribute('aria-label');
    player.allow='autoplay; encrypted-media; picture-in-picture';
    player.allowFullscreen=true;
    player.referrerPolicy='strict-origin-when-cross-origin';
    button.hidden=true;
    original.append(player);
    player.focus();
  };
});
