(()=>{
  const byId=id=>document.getElementById(id);
  const categories={
    wide:{label:"Баннер",materials:["Баннерная ткань 440 г/м²","Баннерная ткань 280 г/м²","Плёнка с печатью","Сатиновая бумага"],finishes:["Люверсы по периметру","Проклей краёв","Без дополнительной обработки","Обсудить с менеджером"]},
    poly:{label:"Полиграфия",materials:["Визитки","Листовки","Буклеты","Наклейки"],finishes:["Без дополнительной обработки","Обсудить с менеджером"]},
    design:{label:"Дизайн",materials:["Разработка макета","Фирменный стиль","Доработка готового макета"],finishes:["Обсудить с менеджером"]},
    letters:{label:"Буквы и конструкции",materials:["ПВХ","Акрил","Полистирол","ХДФ","ПЭТ","Объёмные буквы"],finishes:["Резка по контуру","Обсудить с менеджером"]},
    canvas:{label:"Холст",materials:["Холст на подрамнике","Печать на холсте"],finishes:["Без дополнительной обработки","Упаковка","Обсудить с менеджером"]},
    dtf:{label:"DTF-печать",materials:["DTF-печать по ткани"],finishes:["Без дополнительной обработки","Обсудить с менеджером"]}
  };
  let category='wide';const material=byId('material'),finish=byId('finish'),width=byId('width'),height=byId('height'),quantity=byId('quantity');
  const format=n=>Number.isFinite(n)?new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n):'—';
  const safeValue=(input,fallback)=>{const n=Number(input.value);return Number.isFinite(n)&&n>0?n:fallback};
  const options=(el,arr)=>{el.replaceChildren(...arr.map(value=>{const o=document.createElement('option');o.textContent=value;o.value=value;return o}))};
  function summary(){const w=safeValue(width,0),h=safeValue(height,0),q=Math.max(1,Math.ceil(safeValue(quantity,1)));const title=categories[category].label+(w&&h&&category==='wide'?' · '+format(w*h)+' м²':'');byId('orderTitle').textContent=title;byId('orderDescription').textContent= `${w?format(w)+' × '+format(h)+' м · ':''}${q} шт.\n${material.value}\n${finish.value}`;byId('orderDescription').style.whiteSpace='pre-line'}
  function selectCategory(key){if(!categories[key])return;category=key;document.querySelectorAll('[data-category]').forEach(el=>{const active=el.dataset.category===key;el.classList.toggle('is-active',active);el.setAttribute('aria-pressed',String(active))});options(material,categories[key].materials);options(finish,categories[key].finishes);summary()}
  document.querySelectorAll('[data-category]').forEach(el=>el.addEventListener('click',()=>selectCategory(el.dataset.category)));
  [material,finish,width,height,quantity].forEach(el=>el.addEventListener('input',summary));
  const maxUrl='https://max.ru/u/f9LHodD0cOITuZbrLEgN24Esqcabh3P4DewX4a-rtk819z3TTEFjMK3a4NU';
  byId('sendQuote').addEventListener('click',async()=>{
    const w=safeValue(width,0),h=safeValue(height,0),q=Math.max(1,Math.ceil(safeValue(quantity,1)));
    if(!w||!h){byId('copyStatus').textContent='Укажите корректные размеры изделия.';return}
    const name=byId('customerName').value.trim(),phone=byId('customerPhone').value.trim();
    const lines=['Здравствуйте! Хочу обсудить заказ в ЛюксПринт.','',`Направление: ${categories[category].label}`,`Продукция и материал: ${material.value}`,`Размер: ${format(w)} × ${format(h)} м`,`Количество: ${q} шт.`,`Обработка: ${finish.value}`,`Макет: ${byId('hasArtwork').checked?'есть':'требуется помощь с макетом'}`];
    if(name)lines.push(`Имя: ${name}`);if(phone)lines.push(`Телефон: ${phone}`);
    const message=lines.join('\n');let copied=false;
    try{await navigator.clipboard.writeText(message);copied=true}catch(err){copied=false}
    if(copied){byId('copyStatus').textContent='Расчёт скопирован. Откройте чат MAX и вставьте сообщение.';window.open(maxUrl,'_blank','noopener,noreferrer')}
    else{byId('copyStatus').textContent='Копирование недоступно: скопируйте текст из открывшегося окна вручную.';window.prompt('Скопируйте текст для MAX:',message);window.open(maxUrl,'_blank','noopener,noreferrer')}
  });
  const menuToggle=byId('menuToggle'),mobileNav=byId('mobileNav');
  menuToggle.addEventListener('click',()=>{const opened=menuToggle.getAttribute('aria-expanded')==='true';menuToggle.setAttribute('aria-expanded',String(!opened));mobileNav.hidden=opened});
  mobileNav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{mobileNav.hidden=true;menuToggle.setAttribute('aria-expanded','false')}));
  selectCategory('wide');
})();
