/* LuxPrint request wizard. No pricing, wholesale tariffs, server keys or automatic submission. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  if(!$('wizardQuestion'))return;
  const MAX_URL='https://max.ru/u/f9LHodD0cOITuZbrLEgN24Esqcabh3P4DewX4a-rtk819z3TTEFjMK3a4NU';
  const groups=[{"name":"Широкоформатная печать","items":["Баннерная ткань","Самоклеящаяся плёнка","Сатиновая бумага","Другое"]},{"name":"Полиграфия","items":["Визитки","Листовки","Буклеты","Открытки","Наклейки","Другая полиграфия"]},{"name":"Дизайн","items":["Дизайн макета","Фирменный стиль"]},{"name":"Плоттерная резка","items":["Резка по виниловой плёнке","Резка по металлизированной плёнке"]},{"name":"Буквы и конструкции","items":["Буквы из твёрдого материала","Формы из твёрдого материала","Объёмные буквы","Световые буквы"]},{"name":"Холсты","items":["Холст на подрамнике","Холст без подрамника"]},{"name":"DTF-печать","items":["DTF-печать на ткани"]},{"name":"Сувенирная продукция","items":["Сувенирная продукция","Нужна консультация","Другое изделие"]}];
  const placesEligible=new Set(["Баннерная ткань","Самоклеящаяся плёнка","Другое","Буквы из твёрдого материала","Формы из твёрдого материала","Объёмные буквы","Световые буквы"]);
  const formats={'А6':['105','148'],'А5':['148','210'],'А4':['210','297'],'А3':['297','420'],'90 × 50':['90','50']};
  const empty=()=>({product:'Баннерная ткань',width:'',height:'',unit:'см',format:'',qty:'1',unknownSize:false,location:'',work:[],design:'',notes:''});
  let draft=empty(),cart=[],step=0,chosenGroup=0,contactName='',contactPhone='';
  const labels={product:'Продукция',size:'Размер',qty:'Тираж',location:'Размещение',work:'Дополнительные работы',design:'Дизайн',notes:'Комментарий'};
  const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const applicable=()=>placesEligible.has(draft.product);
  const steps=()=>['product','size','clarify','notes'];
  const currentStep=()=>steps()[Math.min(step,steps().length-1)];
  const titles={product:['Что будем печатать?','Выберите категорию и изделие.'],size:['Какие размеры и сколько штук?','Укажите параметры — или отметьте, что пока не знаете размеры.'],clarify:['Уточним детали заказа.','Немного информации, чтобы менеджер предложил подходящее решение.'],notes:['Осталось совсем немного.','Добавьте пожелания и контакты для связи.']};
  function productHtml(){
  const categoryButtons=groups.map((g,i)=>`<button type="button" class="wizard-category-button" data-group="${i}" aria-pressed="${chosenGroup===i}">${escapeHtml(g.name)}</button>`).join('');
  const items=groups[chosenGroup].items;
  const productDescriptions={'Буквы из твёрдого материала':'Акрил, ПВХ, полистирол, ХДФ','Формы из твёрдого материала':'Акрил, ПВХ, полистирол, ХДФ'};
  const productButtons=items.map(item=>`<button type="button" class="wizard-product-option" data-product="${escapeHtml(item)}" aria-pressed="${draft.product===item}"><span class="wizard-product-mark" aria-hidden="true">${draft.product===item?'●':'○'}</span><span class="wizard-product-text"><span class="wizard-product-name">${escapeHtml(item)}</span>${productDescriptions[item]?`<small class="wizard-product-description">${escapeHtml(productDescriptions[item])}</small>`:''}</span></button>`).join('');
  return `<div class="wizard-category-area"><span class="wizard-field-title">Категория</span><div class="wizard-category-buttons">${categoryButtons}</div></div><div class="wizard-product-area"><span class="wizard-field-title">Изделие</span><div class="wizard-products">${productButtons}</div></div>`;
}
  function sizeHtml(){
  const print=groups[1].items.includes(draft.product);
  return `<div class="wizard-size-layout">
    ${print?`<label class="wizard-field wizard-format-field">Готовый формат (необязательно)<select id="wizFormat"><option value="">Свой размер или пока не знаю</option>${Object.keys(formats).map(x=>`<option ${draft.format===x?'selected':''}>${x}</option>`).join('')}</select></label>`:''}
    <div class="wizard-dimensions">
      <label class="wizard-field">Ширина<input id="wizWidth" type="number" min="0" step="any" inputmode="decimal" placeholder="200" value="${escapeHtml(draft.width)}" ${draft.unknownSize?'disabled':''}></label>
      <label class="wizard-field">Высота<input id="wizHeight" type="number" min="0" step="any" inputmode="decimal" placeholder="150" value="${escapeHtml(draft.height)}" ${draft.unknownSize?'disabled':''}></label>
      <div class="wizard-field wizard-unit-field"><span>Ед. измерения</span><div class="wizard-unit-buttons" role="group" aria-label="Единицы измерения">${['мм','см','м'].map(unit=>`<button type="button" class="wizard-unit-button" data-unit="${unit}" aria-pressed="${draft.unit===unit}">${unit}</button>`).join('')}</div></div>
    </div>
    <div class="wizard-quantity-line">
      <label class="wizard-field" for="wizQty">Количество, шт.</label>
      <div class="wizard-quantity-control"><button type="button" data-qty-step="-1" aria-label="Уменьшить количество">−</button><input id="wizQty" aria-label="Количество, шт." type="number" min="1" step="1" inputmode="numeric" value="${escapeHtml(draft.qty)}"><button type="button" data-qty-step="1" aria-label="Увеличить количество">+</button></div>
    </div>
    <label class="wizard-check wizard-unknown-size"><input type="checkbox" id="wizUnknownSize" ${draft.unknownSize?'checked':''}> Пока не знаю размеры</label>
    <p class="wizard-help">Точные размеры можно будет уточнить с менеджером.</p>
  </div>`;
}
  function optionSet(name,options,value){return `<div class="wizard-options">${options.map(x=>`<label class="wizard-option"><input type="radio" name="${name}" value="${escapeHtml(x)}" ${value===x?'checked':''}><span>${escapeHtml(x)}</span></label>`).join('')}</div>`;}
  function workHtml(){return `<div class="wizard-work-options">${['Нужны замеры','Нужен монтаж','Нужен демонтаж','Нужна консультация'].map(x=>`<label class="wizard-check"><input type="checkbox" data-work="${escapeHtml(x)}" ${draft.work.includes(x)?'checked':''}><span>${escapeHtml(x)}</span></label>`).join('')}</div><p class="wizard-help">Необязательно выбирать: стоимость и возможность выезда менеджер уточнит отдельно.</p>`;}
  function makeHtml(key){
  if(key==='product')return productHtml();
  if(key==='size')return sizeHtml();
  if(key==='clarify')return `${applicable()?`<div class="wizard-clarify-section"><span class="wizard-field-title">Где будет располагаться изделие?</span>${optionSet('wizLocation',['На улице','В помещении','Пока не знаю'],draft.location)}</div><div class="wizard-clarify-section"><span class="wizard-field-title">Нужны ли дополнительные работы?</span>${workHtml()}</div>`:''}<div class="wizard-clarify-section"><span class="wizard-field-title">Нужна ли разработка дизайна?</span>${optionSet('wizDesign',['Да, разработать с нуля','Нужна доработка','У меня готовый макет','Пока не знаю'],draft.design)}</div>`;
  if(key==='notes')return `<label class="wizard-field"><span>Комментарий к заказу (необязательно)</span><textarea id="wizNotes" rows="4" maxlength="1500" placeholder="Расскажите о пожеланиях, материалах или сроках…">${escapeHtml(draft.notes)}</textarea></label><div class="wizard-contact-fields"><div class="wizard-fields"><label class="wizard-field">Ваше имя<input id="wizardName" autocomplete="name" maxlength="80" placeholder="Как к вам обращаться" value="${escapeHtml(contactName)}"></label><label class="wizard-field">Телефон для связи<input id="wizardPhone" type="tel" autocomplete="tel" maxlength="30" placeholder="+7..." value="${escapeHtml(contactPhone)}"></label></div></div><p class="wizard-help">Макет и фотографии можно прикрепить уже в чате MAX.</p><div class="wizard-final-actions"><button type="button" id="wizardSaveProduct" class="wizard-final-save">+ Добавить товар в заявку</button></div>`;
  return '';
}
  function currentSize(d){if(d.unknownSize)return 'Размеры уточним';if(d.width&&d.height)return `${d.width} × ${d.height} ${d.unit}`;if(d.width||d.height)return `Предварительно: ${d.width||'—'} × ${d.height||'—'} ${d.unit}`;return 'Не указаны';}

  function updateSummary(){
  const group=groups.find(g=>g.items.includes(draft.product));
  $('wizardSummaryTitle').textContent=draft.product||'Новый заказ';
  $('wizardSummaryCategory').textContent=group?.name||'Выберите категорию';
  const size=currentSize(draft);
  $('wizardSummaryDimensions').textContent=size==='Не указаны'?'Укажете на следующем шаге':`${size} · ${draft.qty||'1'} шт.`;
  const extras=[];
  if(applicable()){if(draft.location)extras.push(draft.location);if(draft.work.length)extras.push(...draft.work);}
  if(draft.design)extras.push(draft.design);
  $('wizardSummaryExtra').textContent=extras.length?extras.join(' · '):'Уточним после выбора размера';
  $('wizardItemsCount').textContent=String(cart.length);
  $('wizardCart').hidden=!cart.length;
  const items=$('wizardItems');items.replaceChildren();
  for(const [i,item] of cart.entries()){
    const row=document.createElement('div');row.className='wizard-item';
    const text=document.createElement('div');const title=document.createElement('strong');title.textContent=item.product;
    const desc=document.createElement('small');desc.textContent=`${currentSize(item)} · ${item.qty||'?'} шт.`;text.append(title,desc);
    const buttons=document.createElement('div');
    for(const [action,label] of [['edit','Изменить'],['remove','Удалить']]){
      const btn=document.createElement('button');btn.type='button';btn.dataset.action=action;btn.dataset.index=String(i);btn.textContent=label;buttons.append(btn);
    }
    row.append(text,buttons);items.append(row);
  }
  $('wizardAddAnother').hidden=!(cart.length||step===3);
  $('wizardSend').hidden=!(cart.length||step===3);
  $('wizardSendStatus').hidden=!(cart.length||step===3);
  $('wizardSelectionHint').textContent=draft.product?'Выбран 1 товар':'Выберите изделие';
}
  function render(){
  const key=currentStep(),[title,subtitle]=titles[key];
  $('wizardQuestionTitle').textContent=title;
  $('wizardQuestionSubtitle').textContent=subtitle;
  $('wizardQuestion').innerHTML=makeHtml(key);
  $('wizardStepCount').textContent=`ШАГ ${step+1} ИЗ 4`;
  document.querySelectorAll('#wizardSteps [data-step]').forEach(button=>{
    const i=Number(button.dataset.step);button.classList.toggle('is-current',i===step);button.classList.toggle('is-done',i<step);
    button.disabled=i>step;button.setAttribute('aria-current',i===step?'step':'false');
  });
  $('wizardBack').disabled=step===0;
  $('wizardNext').textContent=['Далее: параметры  →','Далее: уточнения  →','Далее: заявка  →','Сохранить товар ✓'][step];
  $('wizardError').hidden=true;
  updateSummary();
}
  function updateFields(target){
  if(!target)return;
  const id=target.id;
  if(id==='wizWidth')draft.width=target.value;
  if(id==='wizHeight')draft.height=target.value;
  if(id==='wizQty')draft.qty=target.value;
  if(id==='wizNotes')draft.notes=target.value;
  if(id==='wizardName')contactName=target.value;
  if(id==='wizardPhone')contactPhone=target.value;
  if(id==='wizUnknownSize'){draft.unknownSize=target.checked;render();return;}
  if(id==='wizFormat'){draft.format=target.value;if(formats[draft.format]){[draft.width,draft.height]=formats[draft.format];draft.unit='мм';draft.unknownSize=false;}render();return;}
  if(target.name==='wizLocation')draft.location=target.value;
  if(target.name==='wizDesign')draft.design=target.value;
  if(target.dataset.work){
    const value=target.dataset.work;if(target.checked&&!draft.work.includes(value))draft.work.push(value);
    if(!target.checked)draft.work=draft.work.filter(x=>x!==value);
  }
  updateSummary();
}
  function error(message){$('wizardError').textContent=message;$('wizardError').hidden=false;}
  function validate(key){if(key==='product'&&!draft.product){error('Выберите изделие или пункт «Нужна консультация».');return false;}if(key==='size'){
      if(draft.qty!==''&&(!Number.isInteger(Number(draft.qty))||Number(draft.qty)<1)){error('Количество должно быть целым положительным числом.');return false;}
      if(!draft.unknownSize&&[draft.width,draft.height].some(x=>x!==''&&!(Number(x)>0))){error('Размеры должны быть положительными числами, либо отметьте «Пока не знаю».');return false;}
    }return true;}
  function saveCurrent(){
  if(!draft.product){error('Выберите изделие перед сохранением.');return false;}
  if(!validate('size'))return false;
  cart.push(structuredClone(draft));draft=empty();chosenGroup=0;step=0;render();
  $('wizardSendStatus').textContent='Товар добавлен. Можно заполнить следующий или отправить заявку в MAX.';
  return true;
}
  function orderText(){
  const data=cart.slice();if(draft.product&&(step>0||!cart.length))data.push({...draft});
  if(!data.length)return '';
  const lines=['Здравствуйте! Хочу оставить заявку в ЛюксПринт.',''];
  data.forEach((d,i)=>{
    lines.push(`Товар ${i+1}: ${d.product}`);
    lines.push(`Размер: ${currentSize(d)}`);
    lines.push(`Количество: ${d.qty||'уточняется'} шт.`);
    if(placesEligible.has(d.product)){
      lines.push(`Размещение: ${d.location||'не указано'}`);
      lines.push(`Дополнительные работы: ${d.work.join(', ')||'не указаны'}`);
    }
    lines.push(`Дизайн: ${d.design||'не указано'}`);
    if(d.notes)lines.push(`Комментарий: ${d.notes}`);
    lines.push('');
  });
  if(contactName.trim())lines.push(`Имя: ${contactName.trim()}`);
  if(contactPhone.trim())lines.push(`Телефон: ${contactPhone.trim()}`);
  return lines.join('\n').trim();
}
  $('wizardQuestion').addEventListener('click',e=>{
    const groupButton=e.target.closest('[data-group]');
    if(groupButton){chosenGroup=Number(groupButton.dataset.group);draft.product=groups[chosenGroup].items[0];draft.location='';draft.work=[];render();return;}
    const productButton=e.target.closest('[data-product]');
    if(productButton){const prev=applicable();draft.product=productButton.dataset.product;if(prev!==applicable()){draft.location='';draft.work=[];}render();return;}
    const unitButton=e.target.closest('[data-unit]');
    if(unitButton){draft.unit=unitButton.dataset.unit;render();return;}
    const qtyButton=e.target.closest('[data-qty-step]');
    if(qtyButton){const delta=Number(qtyButton.dataset.qtyStep);const previous=Number(draft.qty);draft.qty=String(Math.max(1,(Number.isInteger(previous)&&previous>0?previous:1)+delta));const input=$('wizQty');if(input)input.value=draft.qty;updateSummary();return;}
    if(e.target.closest('#wizardSaveProduct')){saveCurrent();}
  });
  $('wizardQuestion').addEventListener('input',e=>updateFields(e.target));
  $('wizardQuestion').addEventListener('change',e=>{if(e.target.matches('select,input[type=checkbox],input[type=radio]'))updateFields(e.target);});

  $('wizardBack').addEventListener('click',()=>{if(step>0)step--;render();});
  $('wizardSteps').addEventListener('click',e=>{const target=e.target.closest('[data-step]');if(!target)return;const next=Number(target.dataset.step);if(next>=0&&next<=step){step=next;render();}});
  $('wizardNext').addEventListener('click',()=>{if(!validate(currentStep()))return;if(step<steps().length-1){step++;render();}else saveCurrent();});
  $('wizardAddAnother').addEventListener('click',()=>{if(draft.product){const confirmed=window.confirm('Начать новый товар? Незавершённые ответы текущего товара будут очищены.');if(!confirmed)return;}draft=empty();chosenGroup=0;step=0;render();$('wizardQuestion').scrollIntoView({behavior:'smooth',block:'center'});});
  $('wizardItems').addEventListener('click',e=>{const btn=e.target.closest('[data-action]');if(!btn)return;const index=Number(btn.dataset.index);if(!Number.isInteger(index)||index<0||index>=cart.length)return;if(btn.dataset.action==='remove'){cart.splice(index,1);updateSummary();return;}if(btn.dataset.action==='edit'){if(draft.product&&!window.confirm('Открыть добавленный товар? Незавершённые ответы будут заменены.'))return;draft=cart.splice(index,1)[0];chosenGroup=Math.max(0,groups.findIndex(g=>g.items.includes(draft.product)));step=0;render();$('wizardQuestion').scrollIntoView({behavior:'smooth',block:'center'});}});
  $('wizardSend').addEventListener('click',async()=>{if(!cart.length&&!draft.product){$('wizardSendStatus').textContent='Сначала выберите хотя бы одно изделие.';return;}if(draft.product&&!validate('size')){ $('wizardSendStatus').textContent='Проверьте размеры и тираж.';return;}
    const message=orderText();let ok=false;try{await navigator.clipboard.writeText(message);ok=true;}catch{}if(!ok){window.prompt('Скопируйте заявку и вставьте в MAX:',message);$('wizardSendStatus').textContent='Скопируйте текст из окна и вставьте в MAX.';}else $('wizardSendStatus').textContent='Заявка скопирована! Вставьте сообщение в открывшийся чат MAX.';
    window.open(MAX_URL,'_blank','noopener,noreferrer');
  });
  render();
})();
