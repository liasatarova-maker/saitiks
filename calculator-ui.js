/* LuxPrint public calculator interface. UI adapts Figma landing to source Workspace 2.1.14 formulas. */
(()=>{
  'use strict';
  const catalog=window.LuxPrintRetailCatalog;
  const engine=window.LuxPrintCalculator;
  const $=id=>document.getElementById(id);
  if(!catalog||!engine||!$('calcCategories'))return;
  const MAX_URL='https://max.ru/u/f9LHodD0cOITuZbrLEgN24Esqcabh3P4DewX4a-rtk819z3TTEFjMK3a4NU';
  const STORAGE_KEY='luxprint-website-calculator-retail-2.1.14';
  const CONSULTATIONS=[{code:'CONSULT_DESIGN',name:'Дизайн и фирменный стиль',category:'CONSULT_DESIGN'},{code:'CONSULT_DTF',name:'DTF-печать на текстиле',category:'CONSULT_DTF'}];
  const categories=[...catalog.categories,{code:'CONSULT_DESIGN',name:'Дизайн',order:7},{code:'CONSULT_DTF',name:'DTF-печать',order:8}];
  const productsByCategory=category=>category.startsWith('CONSULT_')?CONSULTATIONS.filter(p=>p.category===category):Object.values(catalog.products).filter(p=>p.category===category);
  const unitFactor={mm:1000,cm:100,m:1};
  const formatInput=value=>Number(number(value).toPrecision(12)).toString();
  const {calculate,money,number}=engine;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const opts=(values,selected)=>values.map(([value,label])=>`<option value="${esc(value)}" ${String(value)===String(selected)?'selected':''}>${esc(label)}</option>`).join('');
  const field=(label,id,value,type='number',extra='')=>`<label class="calc-field"><span class="calc-label">${esc(label)}</span><input type="${type}" id="${id}" data-key="${id.slice(5)}" value="${esc(value)}" ${extra}></label>`;
  const select=(label,key,values,selected)=>`<label class="calc-field"><span class="calc-label">${esc(label)}</span><select data-key="${esc(key)}">${opts(values,selected)}</select></label>`;
  const toggle=(key,label,checked)=>`<label class="calc-check"><input type="checkbox" data-key="${esc(key)}" ${checked?'checked':''}><span>${esc(label)}</span></label>`;
  let drafts={},cart=[],category='WIDE',productCode='BANNER',state={},result=null;
  function restore(){
    try{
      const parsed=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}');
      if(parsed&&typeof parsed==='object'){
        drafts=parsed.drafts&&typeof parsed.drafts==='object'?parsed.drafts:{};
        cart=Array.isArray(parsed.cart)?parsed.cart.filter(x=>x&&typeof x.title==='string'&&Array.isArray(x.details)&&typeof x.priced==='boolean').slice(0,100):[];
        if(categories.some(x=>x.code===parsed.category))category=parsed.category;
        const codes=productsByCategory(category).map(p=>p.code);
        if(codes.includes(parsed.productCode))productCode=parsed.productCode;
      }
    }catch{}
  }
  function store(){
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify({category,productCode,drafts,cart}));}catch{}
  }
  function defaultState(code){
    const p=catalog.products[code];
    if(!p)return {productCode:code,qty:1,notes:'',artwork:true};
    const s={productCode:code,qty:1,rush:0,unit:'mm',designEnabled:false,designPrice:0,artwork:true};
    if(code==='HOLST')return {...s,sizeIndex:0,pack:false,packQty:1};
    if(code==='SRA3')return {...s,variant:p.variants[0].code,print:'4+0',format:'A5',width:0.1,height:0.15};
    if(code==='BANNER')return {...s,variant:p.variants[0].code,width:2,height:3,glue:false,eyelets:false,eyeletsQty:0};
    return {...s,variant:p.variants[0]?.code||'',width:1,height:1,cut:false,cutLength:0};
  }
  function getState(code){
    const s=drafts[code];
    return {...defaultState(code),...(s&&typeof s==='object'?s:{})};
  }
  function currentProduct(){return catalog.products[productCode]||null}
  function selectCategory(next){
    if(!categories.some(c=>c.code===next))return;
    category=next;
    if(!productsByCategory(category).some(p=>p.code===productCode))productCode=productsByCategory(category)[0].code;
    state=getState(productCode);renderAll();
  }
  function selectProduct(next){
    if(!productsByCategory(category).some(p=>p.code===next))return;
    productCode=next;state=getState(next);renderAll();
  }
  function renderCategories(){
    const host=$('calcCategories');host.replaceChildren();
    for(const c of categories){
      const button=document.createElement('button');button.className='chip'+(category===c.code?' is-active':'');button.type='button';button.dataset.category=c.code;button.textContent=c.name;button.setAttribute('aria-pressed',String(category===c.code));host.appendChild(button);
    }
    const selectProduct=$('calcProduct');selectProduct.replaceChildren();
    for(const product of productsByCategory(category)){
      const option=document.createElement('option');option.value=product.code;option.textContent=product.name;selectProduct.appendChild(option);
    }
    selectProduct.value=productCode;
  }
  function sizeRows(){
    const unit=state.unit||'mm';
    const factor=unitFactor[unit]||1000;
    return `<div class="calc-field-grid">${field('Ширина, '+unit,'calc-width',formatInput(number(state.width)*factor),'number','min="0" step="any" inputmode="decimal"')}${field('Высота, '+unit,'calc-height',formatInput(number(state.height)*factor),'number','min="0" step="any" inputmode="decimal"')}${field('Количество, шт.','calc-qty',state.qty,'number','min="1" step="1" inputmode="numeric" class="calc-qty"')}</div><div class="calc-unit-row"><span>Единицы измерения</span><div class="calc-switches" role="group" aria-label="Единицы измерения">${['mm','cm','m'].map(x=>`<button type="button" class="calc-switch ${unit===x?'is-active':''}" data-unit="${x}" aria-pressed="${unit===x}">${{mm:'мм',cm:'см',m:'м'}[x]}</button>`).join('')}</div></div>`;
  }
  function renderFields(){
    const p=currentProduct(),host=$('calcFields');
    $('calcExtras').hidden=!p;
    if(!p){
      host.innerHTML=`<p class="calc-info">В приложенном прайсе нет цены для этого направления. Опишите задачу — подготовим заявку менеджеру без вымышленной стоимости.</p><label class="calc-field"><span class="calc-label">Что нужно изготовить?</span><textarea id="calcNotes" data-key="notes" rows="4" placeholder="Расскажите о задаче, количестве, размерах и материалах…"></textarea></label>${field('Количество, шт.','calc-qty',state.qty,'number','min="1" step="1"')}`;
      $('calcNotes').value=state.notes||'';
      return;
    }
    if(p.code==='HOLST'){
      host.innerHTML=`${select('Размер холста','sizeIndex',p.sizes.map((x,i)=>[i,`${x.w} × ${x.h} см`]),state.sizeIndex)}<div class="calc-field-grid double">${field('Количество, шт.','calc-qty',state.qty,'number','min="1" step="1"')}${state.pack?field('Упаковок, шт.','calc-packQty',state.packQty,'number','min="0" step="1"'):''}</div><div class="calc-option-line">${toggle('pack','Добавить упаковку',state.pack)}</div>`;
    }else if(p.code==='SRA3'){
      const variants=p.variants;
      const rows=p.quantityPrices.filter(r=>r.variant===state.variant);
      const prints=[...new Set(rows.map(x=>x.print))];
      if(!prints.includes(state.print))state.print=prints[0];
      host.innerHTML=`${select('Материал','variant',variants.map(v=>[v.code,v.name]),state.variant)}${select('Печать','print',prints.map(x=>[x,x]),state.print)}<div class="calc-unit-row"><span>Формат изделия</span><div class="calc-switches" role="group" aria-label="Формат изделия">${['A6','A5','A4','A3','custom'].map(x=>`<button type="button" class="calc-switch ${state.format===x?'is-active':''}" data-format="${x}" aria-pressed="${state.format===x}">${x==='custom'?'Свой':x}</button>`).join('')}</div></div>${state.format==='custom'?sizeRows():`<p class="calc-info">Формат ${esc(state.format)}. Раскладка считается по алгоритму расширения: поле 310 × 467 мм, шаг изделия +4 мм.</p>${field('Тираж изделий, шт.','calc-qty',state.qty,'number','min="1" step="1"')}`}`;
    }else{
      const material=p.variants.length?select('Материал','variant',p.variants.map(v=>[v.code,v.name]),state.variant):'';
      const cutting=p.services.some(s=>s.code==='REZKA');
      const options=p.code==='BANNER'?`<div class="calc-option-line">${toggle('glue','Добавить проклей по периметру',state.glue)}</div><div class="calc-option-line">${toggle('eyelets','Добавить люверсы (с проклеем)',state.eyelets)}${state.eyelets?field('Люверсов на 1 баннер, шт.','calc-eyeletsQty',state.eyeletsQty,'number','min="0" step="1"'):''}</div>`:cutting?`<div class="calc-option-line">${toggle('cut','Добавить резку по контуру',state.cut)}${state.cut?field('Контур на изделие, пог. м','calc-cutLength',state.cutLength,'number','min="0" step="any" inputmode="decimal"'):''}</div>`:'';
      host.innerHTML=`${material}${sizeRows()}${options}`;
    }
    const note=$('calcFields').querySelector('.calc-info');if(note&&p.code==='SRA3')note.style.marginTop='-4px';
  }
  function renderExtras(){
    $('calcDesignEnabled').checked=!!state.designEnabled;
    $('calcDesignWrap').hidden=!state.designEnabled;
    $('calcDesignPrice').value=state.designPrice??0;
    document.querySelectorAll('#calcRush [data-rush]').forEach(b=>{
      const active=number(b.dataset.rush)===number(state.rush);
      b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));
    });
    $('calcArtwork').checked=state.artwork!==false;
  }
  function renderAll(){renderCategories();renderFields();renderExtras();refresh();}
  function refresh(){
    drafts[productCode]={...state};
    result=calculate(catalog,state);
    const details=result.details||[];
    $('calcSummaryTitle').textContent=result.title;
    $('calcSummaryDetails').textContent=details.join('\n');
    const current=$('calcCurrentPrice'),note=$('calcPriceNote');
    if(!result.valid){current.textContent='Проверьте параметры';current.classList.add('is-invalid');note.textContent=result.warnings.join(' ');}
    else if(!result.priced){current.textContent='По запросу';current.classList.remove('is-invalid');note.textContent='Менеджер уточнит стоимость по вашей задаче.';}
    else{current.textContent=money(result.total);current.classList.remove('is-invalid');note.textContent='Предварительная розничная стоимость. Итог подтвердит менеджер.';}
    const breakdown=$('calcBreakdown');breakdown.replaceChildren();
    if(result.valid&&result.priced){
      for(const b of result.breakdown){
        const row=document.createElement('div');row.className='calc-breakdown-row';
        const left=document.createElement('span');left.textContent=b.label;
        const sub=document.createElement('small');sub.textContent=b.text;left.appendChild(sub);
        const right=document.createElement('b');right.textContent=money(b.amount);
        row.append(left,right);breakdown.appendChild(row);
      }
    }
    $('calcAddItem').disabled=!result.valid;
    $('calcSend').disabled=!result.valid&&!cart.length;
    store();
  }
  function renderCart(){
    const host=$('calcCartItems');host.replaceChildren();$('calcCartCount').textContent=cart.length;
    if(!cart.length){const p=document.createElement('p');p.className='calc-empty';p.textContent='Позиции пока не добавлены.';host.appendChild(p);}
    else for(const [i,item] of cart.entries()){
      const row=document.createElement('div');row.className='calc-cart-item';
      const info=document.createElement('div');const title=document.createElement('strong');title.textContent=`${i+1}. ${item.title}`;
      const desc=document.createElement('small');desc.textContent=item.details.slice(0,3).join(' · ');info.append(title,desc);
      const right=document.createElement('div');right.className='calc-cart-item-right';
      const price=document.createElement('b');price.textContent=item.priced?money(item.total):'По запросу';
      const remove=document.createElement('button');remove.type='button';remove.className='calc-cart-remove';remove.textContent='Удалить';remove.dataset.removeId=item.id;
      right.append(price,remove);row.append(info,right);host.appendChild(row);
    }
    const pricedTotal=cart.filter(x=>x.priced).reduce((n,x)=>n+number(x.total),0),hasUnknown=cart.some(x=>!x.priced);
    $('calcCartTotal').textContent=money(pricedTotal);
    $('calcCartTotals').hidden=!cart.length;$('calcClearCart').hidden=!cart.length;
    $('calcCartUnknown').hidden=!hasUnknown;
    $('calcSend').disabled=!cart.length&&!result?.valid;
  }
  function addCurrent(){
    if(!result?.valid){$('calcFieldStatus').textContent=result?.warnings.join(' ')||'Проверьте параметры';return;}
    cart.push({id:(window.crypto?.randomUUID?.()||Date.now()+'-'+Math.random()),title:result.title,details:[...result.details],total:result.total,priced:result.priced,artwork:state.artwork!==false});
    if(cart.length>100)cart=cart.slice(-100);
    store();renderCart();$('calcFieldStatus').textContent='Товар добавлен в расчёт.';
  }
  function linesFor(item,index){
    return [`${index+1}. ${item.title}`,...item.details.map(d=>`   • ${d}`),`   ${item.priced?'Стоимость: '+money(item.total):'Стоимость: по запросу'}`,`   Макет: ${item.artwork?'есть':'нужна помощь с макетом'}`].join('\n');
  }
  function message(){
    const currentQuote=result?.valid?{title:result.title,details:[...result.details],total:result.total,priced:result.priced,artwork:state.artwork!==false}:null;
    const items=cart.length?cart:currentQuote?[currentQuote]:[];
    if(!items.length)return '';
    const parts=['Здравствуйте! Хочу обсудить заказ в LuxPrint.','',...items.map((item,i)=>linesFor(item,i))];
    if(items.length>1){parts.push('');parts.push(`Предварительная сумма: ${money(items.filter(x=>x.priced).reduce((n,x)=>n+number(x.total),0))}`);if(items.some(x=>!x.priced))parts.push('Есть позиции с ценой по запросу.');}
    const name=$('calcCustomerName').value.trim(),phone=$('calcCustomerPhone').value.trim();
    if(name)parts.push(`Имя: ${name}`);
    if(phone)parts.push(`Телефон: ${phone}`);
    parts.push('Стоимость предварительная, прошу подтвердить итог у менеджера.');
    return parts.join('\n');
  }
  async function send(){
    const text=message();if(!text){$('calcCopyStatus').textContent='Проверьте параметры или добавьте товар в расчёт.';return;}
    let copied=false;
    try{await navigator.clipboard.writeText(text);copied=true;}catch{}
    if(!copied){
      const area=document.createElement('textarea');area.value=text;area.style.position='fixed';area.style.opacity='0';document.body.appendChild(area);area.focus();area.select();
      try{copied=document.execCommand('copy')}catch{}area.remove();
    }
    if(copied){$('calcCopyStatus').textContent='Заявка скопирована! Вставьте её в открывшийся чат MAX.';window.open(MAX_URL,'_blank','noopener,noreferrer');}
    else{$('calcCopyStatus').textContent='Скопируйте заявку из открывшегося окна и вставьте в MAX.';window.prompt('Текст заявки для MAX:',text);window.open(MAX_URL,'_blank','noopener,noreferrer');}
  }
  function handleInput(event){
    const input=event.target,key=input.dataset?.key;if(!key)return;
    const previousQty=number(state.qty,1);
    if(key==='width'||key==='height')state[key]=number(input.value,0)/(unitFactor[state.unit]||1000);
    else if(key==='packQty'||key==='eyeletsQty'||key==='qty'||key==='sizeIndex')state[key]=input.value===''?'':number(input.value,0);
    else if(key==='cutLength')state[key]=input.value===''?'':number(input.value,0);
    else if(['cut','pack','glue','eyelets'].includes(key))state[key]=input.checked;
    else state[key]=input.value;
    if(key==='qty'&&currentProduct()?.code==='HOLST'&&(!state.pack||number(state.packQty)===previousQty))state.packQty=state.qty;
    if(key==='eyelets'&&input.checked)state.glue=true;
    if(event.type==='change'&&['variant','sizeIndex','print','cut','pack','glue','eyelets'].includes(key))renderFields();
    refresh();
  }
  $('calcCategories').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(b)selectCategory(b.dataset.category)});
  $('calcProduct').addEventListener('change',e=>selectProduct(e.target.value));
  $('calcFields').addEventListener('input',handleInput);
  $('calcFields').addEventListener('change',e=>{if(e.target.matches('input[type=checkbox],select'))handleInput(e)});
  $('calcFields').addEventListener('click',e=>{
    const u=e.target.closest('[data-unit]');if(u){state.unit=u.dataset.unit;renderFields();refresh();return;}
    const f=e.target.closest('[data-format]');if(f){const previous=state.format;if(f.dataset.format==='custom'&&previous!=='custom'){const dims=engine.formats[previous]||engine.formats.A5;state.width=dims[0]/1000;state.height=dims[1]/1000;}state.format=f.dataset.format;renderFields();refresh();}
  });
  $('calcDesignEnabled').addEventListener('change',e=>{state.designEnabled=e.target.checked;renderExtras();refresh()});
  $('calcDesignPrice').addEventListener('input',e=>{state.designPrice=e.target.value;refresh()});
  $('calcRush').addEventListener('click',e=>{const b=e.target.closest('[data-rush]');if(b){state.rush=number(b.dataset.rush);renderExtras();refresh()}});
  $('calcArtwork').addEventListener('change',e=>{state.artwork=e.target.checked;refresh()});
  $('calcReset').addEventListener('click',()=>{state=defaultState(productCode);renderAll();$('calcFieldStatus').textContent='Параметры сброшены.'});
  $('calcAddItem').addEventListener('click',addCurrent);
  $('calcClearCart').addEventListener('click',()=>{cart=[];store();renderCart()});
  $('calcCartItems').addEventListener('click',e=>{const b=e.target.closest('[data-remove-id]');if(!b)return;cart=cart.filter(x=>x.id!==b.dataset.removeId);store();renderCart()});
  $('calcSend').addEventListener('click',send);
  // Existing service cards stay navigable; selecting a category is an enhancement only.
  document.querySelectorAll('.service-item').forEach((a,i)=>{
    const code=['CONSULT_DESIGN','WIDE','POLY','LETTERS','CANVAS','CONSULT_DTF'][i];
    if(code)a.addEventListener('click',()=>selectCategory(code));
  });
  restore();
  if(!productsByCategory(category).some(p=>p.code===productCode))productCode=productsByCategory(category)[0].code;
  state=getState(productCode);renderAll();renderCart();
})();
