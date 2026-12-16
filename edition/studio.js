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
  $("#next-case").hidden=all("[data-kind]:not([hidden])").length<2;
  if(!modal.open) modal.showModal();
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
  enquiryForm.addEventListener('submit', async event => {
    event.preventDefault();
    const submit=enquiryForm.querySelector('[type=submit]');
    if(submit.disabled || !enquiryForm.reportValidity() || $('#extra').value) return;
    if(window.studioPreview){
      status.textContent='Preview only. Your details passed validation. Nothing was sent.';
      return;
    }
    const payload=JSON.stringify({reply:$('#reply').value.trim(),message:buildProjectEnquiry().body});
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),12000);
    submit.disabled=true;
    status.textContent='Sending to the studio…';
    try {
      const cfg=window.OBANIMI_PORTAL_CONFIG;
      const response=await fetch(cfg.url+'/rest/v1/rpc/submit_studio_enquiry',{
        method:'POST',headers:{apikey:cfg.publishableKey,'Content-Type':'application/json'},
        body:payload,signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'
      });
      if(!response.ok || await response.json()!==true) throw Error();
      const unchanged=payload===JSON.stringify({reply:$('#reply').value.trim(),message:buildProjectEnquiry().body});
      if(unchanged){enquiryForm.reset(); details.setCustomValidity('');copyFallback.hidden=true;}
      status.textContent=unchanged?'Received by ObanimiStudio. We’ll reply by email.':'Original enquiry received. Your latest edits are still here.';
    }catch{
      status.textContent='Receipt unconfirmed. Your details are still here. Try again or copy your enquiry and email obanimistudio@gmail.com.';
    }finally{
      clearTimeout(timer);
      submit.disabled=false;
    }
  });
  document.getElementById('copy-enquiry').addEventListener('click', async () => {
    if (!enquiryForm.reportValidity()) return;
    const enquiry = buildProjectEnquiry();
    const preparedText = 'Reply to: '+$('#reply').value+'\n'+enquiry.subject + '\n\n' + enquiry.body;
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

$('#next-case').onclick=()=>{
  const shown=all('[data-kind]:not([hidden]) .project');
  const next=shown[(shown.indexOf(active.querySelector('.project'))+1)%shown.length];
  next.click();
  $('.close').focus();
};
const params=new URLSearchParams(window.studioQuery||location.search);
const choice=params.get('package');
if(choice && /^[012]$/.test(choice)){
  const custom=params.get('domain')==='1';
  $('#enquiry-type').selectedIndex=choice==='2'?2:1;
  $('#enquiry-budget').selectedIndex=custom&&choice==='1'?0:Number(choice)+2;
  if(!details.value) details.value=packages[choice][0]+(custom?' with custom-domain setup':'')+' · '+estimate(choice,custom)+'\n';
}
