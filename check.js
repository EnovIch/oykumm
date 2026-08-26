
function unlock(){
  const value=document.getElementById('pw').value.trim().toLowerCase().replaceAll(' ','');
  if(value==='24ekim'){
    document.getElementById('lock').style.display='none';
    document.getElementById('site').style.display='block';
    burst(18);
    window.scrollTo(0,0);
  }else{
    document.getElementById('error').textContent='Hmm... Bu evrene girmek için doğru tarihi bulmalısın. 💭';
    document.getElementById('pw').value='';
  }
}
document.getElementById('pw').addEventListener('keydown',e=>{if(e.key==='Enter')unlock()});
function surprise(){
  document.getElementById('surprise').style.display='block';
  burst(35);
}
function burst(n){
  const wrap=document.getElementById('hearts');
  for(let i=0;i<n;i++){
    const s=document.createElement('span'); s.className='heart-pop';
    s.textContent=['♥','♡','💗','✨'][Math.floor(Math.random()*4)];
    s.style.left=(Math.random()*100)+'vw';
    s.style.top=(55+Math.random()*35)+'vh';
    s.style.animationDelay=(Math.random()*.7)+'s';
    wrap.appendChild(s);
    setTimeout(()=>s.remove(),3200);
  }
}

let selectedSOSLetter='S';
let sosBoard=Array(9).fill('');
let sosScore=0, sosAiScore=0, sosTurns=0, sosLocked=false, lastWalkClick=0;
const sosLines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function chooseSOSLetter(letter){
  if(sosLocked)return;
  selectedSOSLetter=letter;
  document.getElementById('pickS').classList.toggle('active',letter==='S');
  document.getElementById('pickO').classList.toggle('active',letter==='O');
  document.getElementById('sosMessage').textContent=letter+' seçili. Şimdi boş bir kareye dokun. 💗';
}
function sosTriplet(a,b,c){
  return (a==='S'&&b==='O'&&c==='S');
}
function getCompletedLines(board){
  return sosLines.filter(line=>sosTriplet(board[line[0]],board[line[1]],board[line[2]]));
}
function lineHasCell(line,idx){return line.includes(idx)}
function aiCanScore(board){
  for(const idx of board.map((v,i)=>v?null:i).filter(i=>i!==null)){
    for(const letter of ['S','O']){
      const test=[...board]; test[idx]=letter;
      const before=getCompletedLines(board).length, after=getCompletedLines(test).length;
      if(after>before)return {idx,letter};
    }
  }
  return null;
}
function aiSetupMove(board){
  const empties=board.map((v,i)=>v?null:i).filter(i=>i!==null);
  // Deliberately build an SOS for Öykü whenever possible.
  for(const line of sosLines){
    const vals=line.map(i=>board[i]);
    const s=vals.findIndex(v=>v==='S');
    const empty=line.filter(i=>!board[i]);
    const os=vals.filter(v=>v==='O').length;
    if(s!==-1 && empty.length>=2 && os===0) return {idx:empty[0],letter:'O'};
    if(vals.filter(v=>v==='S').length===1 && vals.includes('O') && empty.length>=1) return {idx:empty[0],letter:'S'};
  }
  const preferred=[4,0,2,6,8,1,3,5,7];
  const idx=preferred.find(i=>empties.includes(i));
  if(idx===undefined)return null;
  return {idx,letter:board.includes('S')?'O':'S'};
}
function renderSOS(){
  document.querySelectorAll('.sos-cell').forEach((cell,i)=>{
    cell.textContent=sosBoard[i];
    cell.disabled=Boolean(sosBoard[i])||sosLocked;
    cell.classList.remove('win');
  });
  const lines=getCompletedLines(sosBoard);
  lines.forEach(line=>line.forEach(i=>document.querySelector('.sos-cell[data-index="'+i+'"]').classList.add('win')));
  document.getElementById('sosScore').textContent=sosScore;
  document.getElementById('sosPlayerScore').textContent=sosScore;
  document.getElementById('sosAiScore').textContent=sosAiScore;
}
function finishSOS(){
  sosLocked=true;
  document.getElementById('sosWin').classList.add('show');
  document.getElementById('sosMessage').textContent='Bitti! Sen kazandın Öykü. Ben de bunu özellikle böyle yaptım. 🥹💗';
  renderSOS();
  burst(35); confetti(70);
}
function placeSOS(idx){
  if(sosLocked||sosBoard[idx])return;
  const before=getCompletedLines(sosBoard).length;
  sosBoard[idx]=selectedSOSLetter;
  sosTurns++;
  const after=getCompletedLines(sosBoard).length;
  if(after>before){sosScore+=1; document.getElementById('sosMessage').textContent='Harika! Bir SOS yaptın. 💗';}
  renderSOS();
  if(sosScore>=1){finishSOS();return;}
  setTimeout(aiSOSMove,420);
}
function aiSOSMove(){
  if(sosLocked)return;
  let move=aiCanScore(sosBoard);
  if(!move)move=aiSetupMove(sosBoard);
  if(!move){finishSOS();return;}
  const before=getCompletedLines(sosBoard).length;
  sosBoard[move.idx]=move.letter;
  const after=getCompletedLines(sosBoard).length;
  if(after>before){
    // This point is intentionally gifted to Öykü.
    sosScore+=1;
    document.getElementById('sosMessage').textContent='Benim hamlem de sana SOS getirdi. 😌💗';
  }else{
    document.getElementById('sosMessage').textContent='Ben de bir harf bıraktım. Şimdi sıra yine sende. ✨';
  }
  renderSOS();
  if(sosScore>=1 || sosBoard.every(Boolean)){finishSOS();return;}
}
function resetSOS(){
  sosBoard=Array(9).fill(''); sosScore=0; sosAiScore=0; sosTurns=0; sosLocked=false; selectedSOSLetter='S';
  document.getElementById('sosWin').classList.remove('show');
  chooseSOSLetter('S'); renderSOS();
  document.getElementById('sosMessage').textContent='S seçili. Bir kare seç ve oyunu başlat. 💗';
}
function sayILoveYou(){
  document.getElementById('loveButton').style.display='none';
  document.getElementById('loveButtonMessage').innerHTML='<b style="font-size:28px;color:#d94e89">Bende Seni Çok Seviyorum. 🥹❤️</b>';
  burst(45); confetti(100);
}
function confetti(n){
  const wrap=document.getElementById('hearts');
  const colors=['#ff5d9e','#ffd166','#6ee7b7','#60a5fa','#c084fc','#fb7185','#f9a8d4'];
  for(let i=0;i<n;i++){
    const c=document.createElement('span'); c.className='confetti';
    c.style.left=(Math.random()*100)+'vw'; c.style.top=(-10-Math.random()*25)+'vh';
    c.style.background=colors[Math.floor(Math.random()*colors.length)];
    c.style.setProperty('--dx',((Math.random()-.5)*220)+'px');
    c.style.setProperty('--rot',((Math.random()-.5)*1200)+'deg');
    c.style.animationDelay=(Math.random()*.35)+'s';
    wrap.appendChild(c); setTimeout(()=>c.remove(),3400);
  }
}
function surprise(){document.getElementById('surprise').style.display='block';burst(35);confetti(55)}
function startMusic(){
  const frame=document.getElementById('musicFrame');
  frame.src='https://www.youtube.com/embed/V_tACrGT7vo?autoplay=1&controls=1&rel=0&modestbranding=1&loop=1&playlist=V_tACrGT7vo';
}
function unlock(){
  const value=document.getElementById('pw').value.trim().toLowerCase().replaceAll(' ','');
  if(value==='24ekim'){
    document.getElementById('lock').style.display='none'; document.getElementById('site').style.display='block'; burst(18); window.scrollTo(0,0); startMusic();
  }else{document.getElementById('error').textContent='Hmm... Bu evrene girmek için doğru tarihi bulmalısın. 💭';document.getElementById('pw').value='';}
}
document.getElementById('pw').addEventListener('keydown',e=>{if(e.key==='Enter')unlock()});
function walkToOyku(){
  if(walked>=totalKm)return;
  const now=performance.now(); const delta=lastWalkClick?now-lastWalkClick:700; lastWalkClick=now;
  const speed=Math.max(5,Math.min(34,Math.round(35-(Math.min(delta,700)/700)*30)));
  walked=Math.min(totalKm, walked+speed);
  const pct=(walked/totalKm)*100;
  document.getElementById('walkKm').textContent=walked; document.getElementById('remaining').textContent=totalKm-walked; document.getElementById('progressBar').style.width=pct+'%'; document.getElementById('traveler').style.left=pct+'%';
  const notes=['Biraz daha yaklaştım... ❤️','Öykü, yol uzun ama sen varsın ya. 🥹','Hızlandım! Sana yetişmem lazım. 💗','Ankara göründü galiba! 👀','Az kaldı sevgilim...'];
  document.getElementById('journeyNote').textContent=notes[Math.floor(Math.random()*notes.length)];
  if(walked>=totalKm){document.getElementById('walkBtn').textContent='KAVUŞTUK! 🥹❤️';document.getElementById('hugResult').style.display='block';document.getElementById('journeyNote').textContent='Mesafe bitti. Şimdi sıra sarılmakta. 🤍';burst(45);confetti(80);}
}
let walked=0; const totalKm=478;
function initSOS(){renderSOS()}
initSOS();
