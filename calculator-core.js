/* Pricing formulas ported from LuxPrint Workspace 2.1.14/popup.js.
   Calculations use ONLY sanitized retail prices from calculator-data.js.
   No server orders, Chrome extension API, wholesale or customer data access here. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.LuxPrintCalculator = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  const formats = Object.freeze({A6:[105,148],A5:[148,210],A4:[210,297],A3:[297,420]});
  function number(value,fallback=0){
    const n=Number(String(value ?? '').replace(',','.'));
    return Number.isFinite(n)?n:fallback;
  }
  function money(value){return `${Math.round(number(value)).toLocaleString('ru-RU')} ₽`}
  function fixed(value){return number(value).toFixed(2).replace('.',',')}
  function metric(value){return Number(number(value).toFixed(6)).toLocaleString('ru-RU',{maximumFractionDigits:6})}
  function sraLayout(w,h){
    if(!(w>0&&h>0))return {count:0,label:''};
    // Exactly as source popup.js lines 276–282: usable 310×467 mm, +4 mm per item.
    const a=Math.min(w,h)+4,b=Math.max(w,h)+4,W=310,H=467;
    const n=(x,y)=>Math.floor((x+1e-9)/y);
    const vertical=n(W,a)*n(H,b),horizontal=n(W,b)*n(H,a);
    return vertical>=horizontal?{count:vertical,label:vertical?'Вертикальное':''}:{count:horizontal,label:'Горизонтальное'};
  }
  function getProduct(catalog,code){return catalog?.products?.[code]||null}
  function getVariant(p,code){return (p?.variants||[]).find(v=>v.code===code)?.name||''}
  function getPriceRow(p,variant){return (p.areaPrices||[]).find(x=>(x.variant||'')===(variant||''))||p.areaPrices?.[0]}
  function getService(p,code){return (p.services||[]).find(x=>x.code===code)}
  function calculate(catalog,state){
    const p=getProduct(catalog,state.productCode);
    const qty=number(state.qty,1),qtyValid=Number.isInteger(qty)&&qty>=1;
    const warnings=[];
    const result={productCode:state.productCode,title:p?.name||'Консультация',valid:true,priced:!!p,total:0,details:[],breakdown:[],warnings,quantity:qty};
    const error=txt=>{result.valid=false;warnings.push(txt)};
    const item=(label,text,amount)=>result.breakdown.push({label,text,amount});
    if(!qtyValid){error('Количество должно быть целым числом не меньше 1.');return result;}
    if(!p){
      result.priced=false;
      result.title=state.productCode==='CONSULT_DTF'?'DTF-печать на текстиле':'Дизайн и фирменный стиль';
      result.details=[state.notes?.trim()||'Параметры уточняются с менеджером',`${qty} шт.`];
      return result;
    }
    if(p.code==='BANNER'){
      const width=number(state.width),height=number(state.height);
      if(!(width>0&&height>0)){error('Укажите ширину и высоту больше нуля.');return result;}
      const variant=p.variants.find(v=>v.code===state.variant)||p.variants[0];
      const area=width*height,perimeter=2*(width+height),row=getPriceRow(p,variant.code),rate=number(row?.retail);
      const material=Math.max(area*rate,number(row?.minimum))*qty;
      const gluePrice=number(getService(p,'PROKLEY')?.retail),eyePrice=number(getService(p,'LUVERS')?.retail);
      const glued=Boolean(state.glue||state.eyelets),eyeletsQty=number(state.eyeletsQty);
      if(state.eyelets&&(!Number.isInteger(eyeletsQty)||eyeletsQty<0))error('Количество люверсов не может быть отрицательным или дробным.');
      const glue=glued?perimeter*gluePrice*qty:0;
      const eyes=state.eyelets?eyeletsQty*eyePrice*qty:0;
      item('Материал',`${fixed(area)} м² × ${money(rate)} × ${qty}`,material);
      if(glued)item('Проклей',`${fixed(perimeter)} м × ${money(gluePrice)} × ${qty}`,glue);
      if(state.eyelets)item('Люверсы',`${eyeletsQty} шт. × ${money(eyePrice)} × ${qty}`,eyes);
      result.details=[variant.name,`${fixed(width)} × ${fixed(height)} м`,`${qty} шт.`,...(glued?[`Проклей: ${fixed(perimeter)} м на 1 шт.`]:[]),...(state.eyelets?[`Люверсы: ${eyeletsQty} шт. на 1 баннер`]:[])];
      result.total=material+glue+eyes;
      result.area=area;result.perimeter=perimeter;
    }else if(p.code==='HOLST'){
      const size=p.sizes[Number(state.sizeIndex)]||p.sizes[0];
      const rate=number(size.retail),base=rate*qty;
      const packQty=number(state.packQty,qty);
      if(state.pack&&(!Number.isInteger(packQty)||packQty<0))error('Количество упаковок должно быть целым неотрицательным числом.');
      const packing=state.pack?number(size.packaging)*packQty:0;
      item('Холсты',`${money(rate)} × ${qty}`,base);
      if(state.pack)item('Упаковка',`${money(size.packaging)} × ${packQty}`,packing);
      result.total=base+packing;
      result.details=[`${size.w} × ${size.h} см`,`${qty} шт.`,...(state.pack?[`Упаковка: ${packQty} шт.`]:[])];
    }else if(p.code==='SRA3'){
      const variant=p.variants.find(v=>v.code===state.variant)||p.variants[0];
      const rows=p.quantityPrices.filter(r=>r.variant===variant.code);
      const available=rows.map(r=>r.print);
      const print=available.includes(state.print)?state.print:available[0];
      const dimensions=state.format==='custom'?[number(state.width)*1000,number(state.height)*1000]:formats[state.format]||formats.A5;
      const [w,h]=dimensions;const layout=sraLayout(w,h);
      const unit=number(rows.find(r=>r.print===print)?.retail),sheets=layout.count?Math.ceil(qty/layout.count):0;
      if(!layout.count)error('Изделие не помещается на лист SRA3.');
      const total=unit*sheets;item('Печать',`${money(unit)} × ${sheets} лист.`,total);
      result.total=total;
      result.details=[variant.name,print,`${metric(w)} × ${metric(h)} мм`,`${qty} шт.`,...(layout.count?[`${layout.label} размещение: ${layout.count} шт./лист`,`SRA3: ${sheets} лист. × ${money(unit)}`]:[])];
      result.layout=layout;result.sheets=sheets;
    }else{
      const width=number(state.width),height=number(state.height);
      if(!(width>0&&height>0)){error('Укажите ширину и высоту больше нуля.');return result;}
      const v=p.variants.find(x=>x.code===state.variant)||p.variants[0];
      const row=getPriceRow(p,v?.code),unit=number(row?.retail),area=width*height;
      const base=Math.max(area*unit,number(row?.minimum))*qty;
      const cutting=getService(p,'REZKA'),cutUnit=number(cutting?.retail),cutLength=number(state.cutLength);
      if(state.cut&&cutting&&!(cutLength>=0))error('Длина контура не может быть отрицательной.');
      const cut=state.cut&&cutting?cutLength*cutUnit*qty:0;
      const limit=p.rules.find(r=>r.rule==='max_material_width');
      if(limit&&width*100>number(limit.value))error(`Ширина превышает ограничение: максимум ${limit.value} ${limit.unit}.`);
      item('Материал',`${fixed(area)} м² × ${money(unit)} × ${qty}`,base);
      if(state.cut&&cutting)item('Резка',`${fixed(cutLength)} м × ${money(cutUnit)} × ${qty}`,cut);
      result.total=base+cut;
      result.area=area;result.perimeter=2*(width+height);
      result.details=[...(v?[v.name]:[]),`${fixed(width)} × ${fixed(height)} м`,`${qty} шт.`,...(state.cut&&cutting?[`Контур: ${fixed(cutLength)} м на 1 шт.`]:[])];
    }
    if(state.designEnabled){
      const designPrice=number(state.designPrice);
      if(designPrice<0)error('Стоимость дизайна не может быть отрицательной.');
      result.total+=designPrice;
      item('Дизайн',money(designPrice),designPrice);
      result.details.push(`Дизайн: ${money(designPrice)}`);
    }
    // Source finish() automatically adds area + perimeter for all non-SRA3 area goods.
    if(result.area!==undefined)result.details.push(`Площадь: ${metric(result.area)} м² · Периметр: ${metric(result.perimeter)} м`);
    const rush=number(state.rush);
    if(rush===0.5||rush===1){
      const surcharge=result.total*rush;
      result.total+=surcharge;
      item('Срочность',money(surcharge),surcharge);
      result.details.push(`Срочность +${rush*100}%`);
    }
    return result;
  }
  return {calculate,sraLayout,formats,number,money,fixed,metric,getProduct};
});
