'use strict';
(() => {
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], kind=document.documentElement.dataset.kind;
const theme=$('.theme');
if(theme){
 const key='repair-demo-theme';
 let initial=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
 try{initial=localStorage.getItem(key)||initial;}catch(_){}
 function setTheme(v){document.documentElement.dataset.theme=v;theme.setAttribute('aria-pressed',String(v==='dark'));}
 setTheme(initial);theme.addEventListener('click',()=>{const v=document.documentElement.dataset.theme==='dark'?'light':'dark';setTheme(v);try{localStorage.setItem(key,v);}catch(_){}});
}
const photos=$$('.photo-card'),filters=$$('.filter'),viewer=$('#viewer');
filters.forEach(button=>button.addEventListener('click',()=>{
 filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 const f=button.dataset.filter;
 photos.forEach(p=>p.hidden=f!=='Все'&&p.dataset.category!==f);
 $('#gallery-status').textContent='Показано фотографий: '+photos.filter(p=>!p.hidden).length;
}));
let opener,index=0,active=[];
function showPhoto(i){
 index=(i+active.length)%active.length;
 const card=active[index],pic=card.querySelector('img');
 $('#viewer-title').textContent=card.querySelector('h3').textContent;
 $('#viewer-caption').textContent=card.querySelector('.photo-caption p').textContent;
 $('#viewer-image').src=pic.src;$('#viewer-image').alt=pic.alt;
 $('#viewer-index').textContent=(index+1)+' из '+active.length;
 $('#prev-photo').disabled=active.length<2;$('#next-photo').disabled=active.length<2;
}
photos.forEach(card=>card.querySelector('button').addEventListener('click',()=>{
 active=photos.filter(p=>!p.hidden);opener=card.querySelector('button');showPhoto(active.indexOf(card));
 if(typeof viewer.showModal==='function'){viewer.showModal();$('#close-viewer').focus({preventScroll:true});}
}));
$('#close-viewer').addEventListener('click',()=>viewer.close());
$('#prev-photo').addEventListener('click',()=>showPhoto(index-1));
$('#next-photo').addEventListener('click',()=>showPhoto(index+1));
viewer.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showPhoto(index+(e.key==='ArrowLeft'?-1:1));}
});
viewer.addEventListener('click',e=>{if(e.target===viewer){const b=viewer.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)viewer.close()}});
viewer.addEventListener('close',()=>opener?.focus({preventScroll:true}));
const form=$('#calc'),area=$('#area'),range=$('#area-range'),lights=$('#lights'),save=$('#save'),err=$('#calc-error'),status=$('#save-status');
const val=(x)=>Number(x.value),fmt=n=>n.toLocaleString('ru-RU')+' ₽';
const values={matte:['Матовая',550],glossy:['Глянцевая',600],satin:['Сатиновая',650],backlit:['С подсветкой',900],unsure:['Пока не определился',550],cosmetic:['Косметический',3000],capital:['Капитальный',7000],bath:['Ванная',60000],kitchen:['Кухня',60000]};
let content='';
function validate(e){
 const n=val(e),good=e.value.trim()!==''&&Number.isInteger(n)&&n>=Number(e.min)&&n<=Number(e.max);
 e.toggleAttribute('aria-invalid',!good);if(!good)e.setAttribute('aria-invalid','true');
 if(!good)e.setAttribute('aria-describedby','calc-error');else e.removeAttribute('aria-describedby');return good;
}
function update(){
 status.textContent='';
 const aOK=validate(area),lOK=lights?validate(lights):true;
 if(aOK)range.value=area.value;
 if(lights)$$('[data-adjust]').forEach(b=>b.disabled=!lOK||(b.dataset.adjust==='-1'?val(lights)===0:val(lights)===30));
 const ok=aOK&&lOK;err.hidden=ok;save.disabled=!ok;
 if(!ok){err.textContent=!aOK?'Площадь: целое число от '+area.min+' до '+area.max+' м².':'Введите целое число светильников от 0 до 30.';$('#total').textContent='Уточните параметры';$('#details').replaceChildren();content='';return;}
 const data=new FormData(form),v=data.get('kind'),[name,rate]=values[v],a=val(area),fixed=v==='bath'||v==='kitchen';
 const base=rate*(fixed?1:a),l=lights?val(lights):0,total=base+l*800;
 const rows=kind==='ceil'?[['Поверхность',name],['Площадь',a+' м²'],['Полотно',a+' × '+fmt(rate)+' = '+fmt(base)],['Точки света',l+' × 800 ₽ = '+fmt(l*800)]]:[['Помещение',data.get('room')],['Ремонт',name],['Площадь',a+' м²'],['Базовые работы',fixed?'Условный минимум '+fmt(base):a+' × '+fmt(rate)+' = '+fmt(base)],['Демонтаж',data.get('demolition')==='Да'?'Нужен · вне расчёта':'Не нужен']];
 $('#total').textContent='от '+fmt(total);
 const dl=$('#details');dl.replaceChildren(...rows.map(([k,v])=>{const line=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;line.append(dt,dd);return line;}));
 content=['ДЕМОНСТРАЦИОННЫЙ ЛИСТ РАСЧЁТА',kind==='ceil'?'Потолковый Мастер':'Ремонт от А до Я',...rows.map(([k,v])=>k+': '+v),'Ориентир: от '+fmt(total),$('.disclaimer').textContent,'Не является офертой, заказом или подтверждённой сметой. Данные не отправлены.'].join('\n');
}
form.addEventListener('submit',e=>e.preventDefault());
form.addEventListener('input',e=>{if(e.target===range)area.value=range.value;update()});
form.addEventListener('change',update);
$$('[data-adjust]').forEach(b=>b.addEventListener('click',()=>{lights.value=Math.max(0,Math.min(30,val(lights)+Number(b.dataset.adjust)));update()}));
save.addEventListener('click',()=>{if(!content||save.disabled)return;const url=URL.createObjectURL(new Blob(['\ufeff'+content],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=kind==='ceil'?'Пример расчёта потолка.txt':'Пример расчёта ремонта.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);status.textContent='Файл подготовлен для скачивания. Ничего не отправлено.'});
update();
})();
