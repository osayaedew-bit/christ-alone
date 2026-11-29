const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.textContent=open?'✕':'☰'});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.textContent='☰'}));
document.getElementById('year').textContent=new Date().getFullYear();
function savePreview(formId, fields, messageId, type){
 const form=document.getElementById(formId);form.addEventListener('submit',e=>{e.preventDefault();const values=fields.map(id=>document.getElementById(id).value.trim());const content=values[values.length-1];if(!content)return;const posts=JSON.parse(localStorage.getItem('christAlonePreview')||'[]');posts.unshift({type,values,date:new Date().toISOString()});localStorage.setItem('christAlonePreview',JSON.stringify(posts.slice(0,12)));document.getElementById(messageId).textContent='Thank you. Your entry has been saved in this browser preview only; it has not been sent to a public community wall.';form.reset();renderPosts();});
}
savePreview('prayer-form',['prayer-name','prayer-text'],'prayer-message','Prayer request');
savePreview('testimony-form',['testimony-name','testimony-title','testimony-text'],'testimony-message','Testimony');
function renderPosts(){const root=document.getElementById('local-posts');const posts=JSON.parse(localStorage.getItem('christAlonePreview')||'[]').filter(p=>p.type==='Testimony');root.innerHTML='';posts.slice(0,4).forEach(p=>{const card=document.createElement('article');card.className='local-post';const h=document.createElement('h4');h.textContent=p.values[1]||'A testimony';const body=document.createElement('p');body.textContent=p.values[2];const by=document.createElement('small');by.textContent=p.values[0]||'Shared anonymously';card.append(h,body,by);root.append(card);});}
renderPosts();
