const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const sandbox={window:{}};vm.runInNewContext(fs.readFileSync(__dirname+'/calculator-data.js','utf8'),sandbox);
const data=sandbox.window.LuxPrintRetailCatalog, core=require('./calculator-core.js');
const run=(productCode,extras={})=>core.calculate(data,{productCode,qty:1,width:1,height:1,variant:data.products[productCode]?.variants?.[0]?.code,...extras});
const prices=[
 ['banner',run('BANNER',{width:2,height:3,glue:true,eyelets:true,eyeletsQty:10}),3300],
 ['banner + design',run('BANNER',{width:2,height:3,glue:true,eyelets:true,eyeletsQty:10,designEnabled:true,designPrice:500}),3800],
 ['film + cutting',run('PLENKA_PRINT',{width:2,height:1.5,qty:2,cut:true,cutLength:5}),4100],
 ['canvas + packing',run('HOLST',{sizeIndex:0,qty:3,pack:true,packQty:2}),5550],
 ['sra3 A5',run('SRA3',{format:'A5',qty:200,print:'4+0'}),5000],
 ['sra3 custom',run('SRA3',{format:'custom',width:.065,height:.09,qty:180,print:'4+0'}),1000],
 ['letters PVC',run('BUKVA_MATERIAL',{variant:'BUKVA_PVH',width:.3,height:.5,qty:2,cut:true,cutLength:1.5}),1050],
 ['forms PET',run('POLOTNO_FORMA',{variant:'FORMA_PET',width:1,height:2}),4000],
 ['plotter vinyl',run('PLENKA_PLOTTER',{width:.7,height:1}),1400],
 ['3D letters',run('BYKVA_OBIEM',{width:1.2,height:.5}),7200],
 ['3D letters lit',run('BYKVA_OBIEM_SVET',{width:1.2,height:.5}),15000],
 ['satin',run('SATIN_PAPER',{width:1,height:2}),2000],
 ['canvas on roll',run('HOLST_ROLL',{width:1,height:2}),4000]
];
for(const [label,res,expected] of prices){assert.equal(res.valid,true,label+' invalid');assert.ok(Math.abs(res.total-expected)<1e-7,`${label}: ${res.total}, expected ${expected}`);}
assert.equal(core.sraLayout(65,90).count,18);
assert.equal(run('BANNER',{width:2,height:3,glue:true,eyelets:true,eyeletsQty:10,rush:1}).total,3300,'legacy rush fields must not change pricing');
assert.equal(run('PLENKA_PLOTTER',{width:1.5,height:2}).valid,false);
assert.equal(run('SRA3',{format:'custom',width:1,height:1}).valid,false);
assert.equal(core.calculate(data,{productCode:'CONSULT_DTF',qty:1}).priced,false);
assert.equal(JSON.stringify(data).includes('wholesale'),false);
assert.equal(Object.keys(data.products).length,11);
for(const key of Object.keys(data.products)){
  const res=run(key);assert.ok(typeof res.total==='number',`${key} not numeric`);assert.ok(Number.isFinite(res.total),`${key} not finite`);
}
console.log(`Passed ${prices.length} explicit pricing examples, 11 product defaults, and 5 safety/invariant assertions.`);
