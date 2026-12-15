const appearance=document.getElementById('appearance-theme');
try { appearance.value=localStorage.getItem('obanimistudio-theme')||'dark'; } catch {}
function apply(){ document.documentElement.dataset.theme=appearance.value||'dark'; }
apply();
appearance.onchange=()=>{
  apply();
  try{ localStorage.setItem('obanimistudio-theme',appearance.value); }catch{}
};
