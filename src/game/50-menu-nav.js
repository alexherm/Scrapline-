/* ---- menus you can drive without a mouse ---- */
let focusIdx=0;
let PENDING='';
let pwTries=0, pwLock=0;
const VERSION='1.11.0';
// The name and the notice. TM is the right symbol for a mark in use: R is only
// for one that is actually on the register, and claiming that would be false.
const MARK  = 'SCRAPLINE';
const OWNER = '';                       // whose name goes on the copyright line
const NOTICE = '\u00a9 2026' + (OWNER ? ' ' + OWNER : '') + '. ' + MARK +
               '\u2122 is a trade mark of ' + (OWNER || 'its owner') +
               '. All rights reserved.';
function menuBtns(){
  if(!veilEl || !veilEl.querySelectorAll) return [];
  return Array.prototype.slice.call(veilEl.querySelectorAll('button')).filter(b=>!b.disabled);
}
function paintFocus(){
  const bs=menuBtns();
  for(let i=0;i<bs.length;i++){
    bs[i].style.outline = i===focusIdx ? '2px solid #ff7a2f' : '';
    bs[i].style.outlineOffset = i===focusIdx ? '3px' : '';
  }
}
function focusMove(d){
  const bs=menuBtns();
  if(!bs.length) return;
  focusIdx=(focusIdx+d+bs.length)%bs.length;
  paintFocus();
  if(bs[focusIdx].scrollIntoView) bs[focusIdx].scrollIntoView({block:'nearest'});
}
function focusPress(){
  const bs=menuBtns();
  if(bs[focusIdx] && bs[focusIdx].click) bs[focusIdx].click();
}
