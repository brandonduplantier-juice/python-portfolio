import {resourceGate,publicationGate} from './intelligence-models.mjs';
const form=document.querySelector('[data-intelligence]');
if(form){
  const result=document.querySelector('#gate-result');
  function update(){
    try {
      const values=Object.fromEntries([...form.elements].filter(e=>e.name).map(e=>[e.name,e.type==='checkbox'?e.checked:e.value.trim()===''?null:Number(e.value)]));
      const status=form.dataset.intelligence==='resource'?resourceGate(values):publicationGate(values);
      result.dataset.state=status.state;result.textContent=status.state.toUpperCase()+': '+status.reason;
    } catch(error){result.dataset.state='invalid';result.textContent=error.message;}
  }
  form.addEventListener('input',update);form.addEventListener('submit',event=>event.preventDefault());form.addEventListener('reset',()=>requestAnimationFrame(update));update();
}
