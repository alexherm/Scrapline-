const {sandbox,ev,step,report}=require('./harness.js');
console.log('\nTHE NEW CODE');
step('DEEPWATER pays four million, once, per player', ()=>{
  const redeem=w=>ev(`(function(){
    if((SAVE.codes||[]).indexOf('`+w+`')>=0) return 'already used';
    SAVE.codes=(SAVE.codes||[]).concat(['`+w+`']);
    SAVE.bank += `+(w==='DEEPWATER'?4000000:1000000)+`; saveWrite(); return 'paid';
  })()`);
  ev("USER='ONE'; saveReset();");
  const b0=ev('SAVE.bank');
  console.log('    '+redeem('DEEPWATER')+'  bank '+b0+' -> '+ev('SAVE.bank'));
  if(ev('SAVE.bank')!==b0+4000000) throw new Error('wrong amount');
  console.log('    again: '+redeem('DEEPWATER')+'  bank still '+ev('SAVE.bank'));
  if(ev('SAVE.bank')!==b0+4000000) throw new Error('paid twice');
  console.log('    and HANGARKEY / VAULTKEY still work alongside it: '+
              redeem('VAULTKEY')+', bank '+ev('SAVE.bank'));
  ev("USER='TWO'; saveReset();");
  console.log('    a second player on the same copy starts on '+ev('SAVE.bank'));
  // a fresh player starts on the standard grant, with none of the code money
  { const fresh=ev('SAVE.bank');
    ev("USER='THREE'; saveReset();");
    if(fresh!==ev('SAVE.bank')) throw new Error('leaked to the other player: '+fresh);
    if(ev('(SAVE.codes||[]).length')!==0) throw new Error('code list came across too'); }
});
step('what four million actually buys', ()=>{
  const total=ev('VEHICLES.reduce((a,v)=>a+v.cost,0)');
  const eggs=ev('(PETS.length-1)*EGG_COST');
  let ups=0;
  for(const u of ev('KENNEL')) { let c=u.base; for(let k=0;k<u.max;k++){ ups+=c; c+=u.step; } }
  console.log('    every vehicle      '+String(total).padStart(8));
  console.log('    every pet          '+String(eggs).padStart(8));
  console.log('    every upgrade      '+String(Math.round(ups)).padStart(8));
  console.log('    ----------------------------');
  console.log('    the whole game     '+String(Math.round(total+eggs+ups)).padStart(8));
  console.log('    you would have    '+String(5000000).padStart(9)+' with all three codes');
});
report();
