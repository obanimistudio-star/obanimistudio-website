const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
$('#year').textContent = new Date().getFullYear();
const mode = $('#appearance-theme');
mode.value = document.documentElement.dataset.theme;
function setMode() {
  document.documentElement.dataset.theme = mode.value;
  $('#browser-theme-color').content = {dark:'#0c0c0e',bright:'#fcf8f1',cool:'#061925'}[mode.value];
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
  $('#result').textContent=n+(n===1?' project':' projects');
});
const modal=$('dialog');
let active;
function view(button) {
  press('.switch',button);
  const mobile=button.textContent==='Mobile';
  const image=$('.screen img');
  image.src=active.querySelector(mobile?'.phone img':'.laptop img').src;
  image.alt=$('#case-title').textContent+' — '+button.textContent+' homepage';
}
all('.switch button').forEach(b=>b.onclick=()=>view(b));
all('.project').forEach(b=>b.onclick=()=>{
  active=b.parentElement;
  $('#case-title').textContent=b.querySelector('.title').firstChild.textContent;
  $('#story').replaceChildren(active.querySelector('template').content.cloneNode(true));
  view(all('.switch button')[innerWidth<600?1:0]);
  modal.showModal();
  modal.scrollTop=0;
});
$('.close').onclick=()=>modal.close();
modal.onclick=e=>{
  const r=modal.getBoundingClientRect();
  if (e.target===modal && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) modal.close();
};
const details=$('#enquiry-details');
details.oninput=()=>details.setCustomValidity(details.value.trim()?'':'Please describe your project.');
all('[data-type],[data-package]').forEach(a=>a.onclick=()=>{
  const i=all('[data-package]').indexOf(a);
  $('#enquiry-type').selectedIndex=i<0?Number(a.dataset.type):i===2?2:1;
  $('#enquiry-budget').selectedIndex=i<0?0:i+2;
  $('#enquiry-type').dispatchEvent(new Event('input',{bubbles:true}));
});
// Prepare an enquiry locally; sending always happens in the visitor's email app.
const enquiryForm = document.getElementById('project-enquiry');
function buildProjectEnquiry() {
  const type = document.getElementById('enquiry-type').value;
  const budget = document.getElementById('enquiry-budget').value;
  const launch = document.getElementById('enquiry-launch').value;
  const details = document.getElementById('enquiry-details').value.trim();
  return {subject: 'Project enquiry: ' + type, body: ['Name: ' + document.getElementById('name').value.trim(), 'Project type: ' + type, 'Budget: ' + budget, 'Preferred launch: ' + launch, '', 'Project details:', details].join('\n')};
}
if (enquiryForm) {
  const status = document.getElementById('enquiry-status');
  const copyFallback = document.getElementById('enquiry-copy-fallback');
  const copyText = document.getElementById('enquiry-copy-text');
  enquiryForm.addEventListener('input', () => {
    if (copyFallback) copyFallback.hidden = true;
    status.textContent = '';
  });
  enquiryForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!enquiryForm.reportValidity()) return;
    const enquiry = buildProjectEnquiry();
    window.location.href = 'mailto:obanimistudio@gmail.com?subject=' + encodeURIComponent(enquiry.subject) + '&body=' + encodeURIComponent(enquiry.body);
    status.textContent = 'Continue in your email app and press Send. If it does not open, use Copy enquiry instead and email obanimistudio@gmail.com.';
  });
  document.getElementById('copy-enquiry').addEventListener('click', async () => {
    if (!enquiryForm.reportValidity()) return;
    const enquiry = buildProjectEnquiry();
    const preparedText = enquiry.subject + '\n\n' + enquiry.body;
    try {
      await navigator.clipboard.writeText(preparedText);
      if (copyFallback) copyFallback.hidden = true;
      status.textContent = 'Copied. Paste your enquiry into an email to obanimistudio@gmail.com and press Send.';
    } catch (error) {
      status.textContent = 'Select and copy the prepared enquiry, then paste it into an email to obanimistudio@gmail.com.';
      if (copyFallback && copyText) {
        copyText.value = preparedText;
        copyFallback.hidden = false;
        copyText.focus();
        copyText.select();
      }
    }
  });
}

const artwork = $('.art');
const orbitControl = $('.orbit-toggle');
orbitControl.onclick = () => {
  const paused = artwork.classList.toggle('paused');
  orbitControl.setAttribute('aria-label', paused ? 'Resume star animation' : 'Pause star animation');
};
orbitControl.hidden = false;
artwork.classList.add('ready');
