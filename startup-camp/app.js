'use strict';
const navButton=document.querySelector('.menu');
const nav=document.querySelector('#nav');
function setMenu(open){
  navButton.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
  navButton.querySelector('span').textContent=open?'閉じる':'メニュー';
}
navButton.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
document.addEventListener('click',e=>{ if(!navButton.contains(e.target)) setMenu(false); });
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')){setMenu(false);navButton.focus();}
});
const demo=document.querySelector('#experiment');
const fields=['distance','return','seats'];
const comments=[
 '列を離れたら、バスに乗り遅れないかな？',
 '歩いて２分なら近いね。でも何時に戻ればいいのかな？',
 '戻る時刻は分かったよ。歩いて往復する時間は足りるかな？',
 '今から歩いても少し休めそう。座れる場所はあるかな？',
 '席が空いているのはうれしい。遠くまで歩くのかな？',
 '近くで座れそう！ 何時までに戻ったら間に合う？',
 '座って待てそう。ここから何分かかるんだろう？',
 '２分で着くなら、14時８分に休憩所を出ると間に合いそう！'
];
function draw(){
 let state=0;
 fields.forEach((key,i)=>{
  const active=demo.elements.namedItem(key).checked;
  document.getElementById(key).hidden=!active;
  if(active)state+=1<<i;
 });
 document.querySelector('#voice').textContent=comments[state];
}
demo.addEventListener('change',draw);
demo.addEventListener('reset',()=>requestAnimationFrame(draw));
window.addEventListener('pageshow',draw);
draw();

const dialog=document.querySelector('#intake');
const prepare=document.querySelector('#prepare');
const handoff=document.querySelector('#handoff');
const message=document.querySelector('#message');
const target=document.querySelector('#embed');
const about={
 trial:['無料体験に登録','先生向けの５分の進行台本と追加２題を、公式フォームに入力したメールアドレスへ担当者がお送りします。登録は無料で、有料授業への自動移行はありません。'],
 estimate:['授業の見積りを依頼','学校向け３コマの個別見積りです。見積りは無料です。71名以上の場合は実施方法をご相談します。'],
 order:['有料授業の正式申込み','学校で承認した見積書の金額と条件で申し込みます。学校宛ての請求書払いです。公式フォームからの送信が正式な申込みです。']
};
let op;
function step(handoffMode){
 prepare.hidden=handoffMode;
 handoff.hidden=!handoffMode;
 dialog.classList.toggle('large',handoffMode);
 dialog.scrollTop=0;
}
document.querySelectorAll('[data-op]').forEach(button=>button.addEventListener('click',()=>{
 op=button.dataset.op;
 document.querySelector('#signupTitle').textContent=about[op][0];
 document.querySelector('#explain').textContent=about[op][1];
 prepare.reset();
 for(const [id,key] of [['estFields','estimate'],['orderFields','order']]){
  const group=document.getElementById(id);
  group.disabled=group.hidden=op!==key;
 }
 step(false);dialog.showModal();
}));
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{target.replaceChildren();prepare.reset();message.value='';});
document.querySelector('#previous').addEventListener('click',()=>{step(false);prepare.querySelector('button').focus()});
async function copyNote(){
 const result=document.querySelector('#copyResult');
 try{
  await navigator.clipboard.writeText(message.value);
  result.textContent='文面をコピーしました';
 }catch{
  message.focus();message.select();
  result.textContent='下の文面を選択してコピーしてください';
 }
}
document.querySelector('#copy').addEventListener('click',copyNote);
prepare.addEventListener('submit',e=>{
 e.preventDefault();
 const values=new FormData(prepare);
 const program='ifLink NEXT -スタートアップcamp!EDITION';
 const lines={
 trial:['【無料体験登録】',program,'先生向けの無料体験に登録します。進行台本と追加２題をメールでお送りください。有料授業の申込みではありません。'],
 estimate:['【授業の個別見積依頼】',program,'対象学年　'+values.get('grade'),'参加予定　'+values.get('count')+'名','希望時期　'+values.get('season'),'会場環境　'+values.get('room'),'実施可否と見積りをご案内ください。正式申込みは学校で見積承認後に行います。'],
 order:['【有料授業の正式申込み】',program,'承認済み見積番号または見積日　'+values.get('quote'),'学校の承認を得て、上記見積書に記載の金額・実施条件で有料授業を正式に申し込みます。学校宛ての請求書払いを希望します。']
 };
 message.value=lines[op].join('\n');
 step(true);
 document.querySelector('#copyResult').focus({preventScroll:true});
 copyNote();
 if(!target.childElementCount){
   const frame=document.createElement('iframe');
   frame.title='Edutex株式会社 公式お問い合わせフォーム';
   frame.referrerPolicy='no-referrer';
   frame.src=document.querySelector('#external').href;
   target.append(frame);
 }
});
