'use strict';
const $=s=>document.querySelector(s);
const data={
 contour:{name:'Контурный',image:'assets/contour.webp',mini:'Контур',cap:'Контур',desc:'свет на границе потолка и стен',note:'Проверить профиль, место для блока питания и возможность отдельного выключателя.'},
 points:{name:'Точечный',image:'assets/points.webp',mini:'Точки',cap:'Точки',desc:'световые пятна под направленными светильниками',note:'Согласовать зоны света, размещение и подбор светильников; проверить проводку.'},
 combined:{name:'Комбинированный',image:'assets/combined.webp',mini:'Вместе',cap:'Контур + точки',desc:'контур и точки включены одновременно',note:'Согласовать раздельное включение двух контуров, профиль, точки и проводку.'}};
let a='contour',b='points',pref='contour',split=50;
function icon(key){return '<svg viewBox="0 0 40 31" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M2 27V4h36v23" opacity=".65"/>'+(key==='contour'||key==='combined'?'<path d="M5 7h30M5 7v8m30-8v8" stroke-width="2.4"/>':'')+(key==='points'||key==='combined'?'<path d="M10 8v3m10-3v3m10-3v3M10 12l-3 7m3-7 3 7m7-7-3 7m3-7 3 7m7-7-3 7m3-7 3 7" stroke-width="1.6"/>':'')+'</svg>'}
function radios(host,group,checked,isPref,change){for(const [key,v] of Object.entries(data)){const input=document.createElement('input'),label=document.createElement('label');input.type='radio';input.name=group;input.id=group+'-'+key;input.value=key;input.className='choice';input.checked=key===checked;label.htmlFor=input.id;label.innerHTML=(isPref?'':icon(key))+(isPref?v.name:v.mini);input.addEventListener('change',()=>change(key));host.append(input,label)}}
radios($('#optionsA'),'left',a,false,key=>{a=key;if(split===0)split=50;draw()});radios($('#optionsB'),'right',b,false,key=>{b=key;if(split===100)split=50;draw()});
radios($('#prefs'),'pref',pref,true,key=>{pref=key;drawPref()});
const images=Object.values(data).map(v=>{const i=new Image;i.src=v.image;return i});
function draw(){const A=data[a],B=data[b];$('#left-image').src=A.image;$('#right-image').src=B.image;$('#left-title').textContent=A.cap;$('#right-title').textContent=B.cap;
 $('#same').hidden=a!==b;$('#scene-explanation').textContent=(a===b?'На обеих сторонах один вариант освещения: '+A.name+'. Выберите разные варианты для сравнения.':'Слева '+A.name+': '+A.desc+'. Справа '+B.name+': '+B.desc+'.');updateSplit()}
function updateSplit(){const input=$('#split');$('#stage').style.setProperty('--p',split+'%');input.value=split;input.setAttribute('aria-valuetext',split===0?'Только вариант Б':split===100?'Только вариант А':split===50?'Поровну':split+' процентов слева');
 $('#left-cap').style.visibility=split===0?'hidden':'visible';$('#right-cap').style.visibility=split===100?'hidden':'visible';
 for(const [id,v] of [['onlyA',100],['both',50],['onlyB',0]])$('#'+id).setAttribute('aria-pressed',String(split===v));}
$('#split').addEventListener('input',e=>{split=parseInt(e.target.value);updateSplit()});
for(const [id,value] of [['onlyA',100],['both',50],['onlyB',0]])$('#'+id).addEventListener('click',()=>{split=value;updateSplit()});
function setPref(key){pref=key;$('#pref-'+key).checked=true;drawPref()}$('#pickA').onclick=()=>setPref(a);$('#pickB').onclick=()=>setPref(b);
function drawPref(){$('#save-status').textContent='';const d=data[pref];$('#brief-confirm').textContent='В листе: '+d.name.toLocaleLowerCase('ru')+' свет';$('#brief-image').src=d.image;$('#brief-title').textContent=d.name+' свет';$('#brief-note').textContent=d.note}
$('#form').addEventListener('input',()=>{$('#save-status').textContent=''});
$('#form').addEventListener('change',()=>{$('#save-status').textContent=''});
$('#form').addEventListener('invalid',()=>{$('#save-status').textContent='Проверьте площадь или высоту. Файл не создан.'},true);
$('#form').addEventListener('submit',e=>{e.preventDefault();const dd=data[pref];const txt=['ПОТОЛКОВЫЙ МАСТЕР / ПОЖЕЛАНИЯ К ЗАМЕРУ','','Выбранный тип: '+dd.name+' свет','Помещение: '+$('#room').value,'Площадь: '+($('#area').value?$('#area').value.replace('.',',')+' м²':'неизвестна'),'Высота: '+($('#height').value?$('#height').value.replace('.',',')+' м':'неизвестна'),'Комментарий: '+($('#notes').value.trim()||'—'),'','На замере: '+dd.note,'3D-эскизы условные. Это пожелания, не смета и не монтажный план.','','Лист создан локально; заявка не отправлена.'].join('\n');
 const u=URL.createObjectURL(new Blob(['\uFEFF'+txt],{type:'text/plain;charset=utf-8'})),l=document.createElement('a');l.href=u;l.download='pozhelaniya-k-zameru.txt';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),1600);$('#save-status').textContent='Лист подготовлен к скачиванию.'});
draw();drawPref();
