'use strict';
// KING TYPER GOD MODE — browser-only game engine.
// Progress, coins, missions and leaderboard are saved in this browser.

const $ = id => document.getElementById(id);
const WORDS = {
 easy: 'cat dog sun moon book tree fish star game king code apple smile water happy green quick light'.split(' '),
 medium: 'ability airplane amazing browser captain challenge computer dragon energy fantastic galaxy keyboard lightning monster rainbow silver thunder victory wonder'.split(' '),
 hard: 'abandon acoustic atmosphere championship constellation determination extraordinary imagination independent magnificent opportunity programming transformation unbelievable vulnerability'.split(' '),
 mixed: ['sigh','tense','airplane','ball','pies','juice','warlike','north','dependent','steer','silver','highfalutin','superficial','quince','feeble','admit','drag','loving','جعفر','arsam','vscode','king','chatgpt','aiolearn','Google','line','abandon','ability','absolute','abstract','academy','account','achieve','acoustic','address','advance','airport','amazing','ancient','animal','answer','anxiety','anything','anywhere','apartment','apologize','approach','approval','argument','arrange','arrival','article','artwork','atmosphere','attention','audience','awesome','balance','baseball','battery','because','bedroom','believe','bicycle','birthday','blanket','blessing','blizzard','blueberry','brilliant','brother','browser','butterfly','calendar','camera','campaign','candle','captain','careful','carpet','castle','celebrate','century','ceremony','character','chemical','chocolate','circus','citizen','classic','climate','clothing','coastal','collect','college','comfort','command','community','company','compare','complete','computer','concert','condition','confident','connection','consider','constant','construct','continue','control','conversation','courage','creative','creature','curiosity','customer','dangerous','darkness','database','daughter','decision','decorate','defender','delicious','delivery','democracy','describe','designer','destination','developer','different','difficult','discovery','distance','document','dragon','dreaming','education','electric','elegant','emergency','emotion','employee','energy','engineer','enormous','entertain','environment','equipment','especially','excellent','experience','experiment','exploration','fantastic','favorite','festival','fiction','firefighter','fireworks','football','fortunate','freedom','friendship','function','future','galaxy','generate','generous','geography','government','graphics','happiness','hardware','healthy','helicopter','heroic','historical','holiday','hospital','humanity','imagination','important','impossible','incredible','independent','industry','influence','information','inspiration','instrument','intelligent','internet','invention','invisible','isolation','journey','keyboard','knowledge','landscape','language','leadership','lightning','literature','machine','magnetic','magnificent','management','marathon','mechanical','medicine','memorable','mysterious','navigation','necessary','neighborhood','network','nightmare','observation','operation','opportunity','organization','original','passenger','performance','photography','playground','population','possibility','powerful','precision','programming','psychology','publication','qualification','realistic','recognition','relationship','revolution','scientific','screenshot','sensitivity','significant','simulation','spectacular','technology','tournament','traditional','transformation','unbelievable','understanding','university','vegetarian','victorious','volunteer','wonderful','yesterday','zoological']
};

const RANKS = [
 {name:'NOVICE TYPIST',xp:0},{name:'QUICK FINGERS',xp:100},{name:'SPEED HUNTER',xp:300},
 {name:'KEYBOARD WARRIOR',xp:650},{name:'ELITE TYPER',xp:1100},{name:'MASTER OF KEYS',xp:1800},
 {name:'KING LEGEND',xp:3000}
];
const THEMES = [
 {id:'rainbow',name:'Rainbow Reactor',price:0,colors:['#fb7185','#facc15','#4ade80','#22d3ee','#a78bfa']},
 {id:'gold',name:'Royal Gold',price:120,colors:['#facc15','#f59e0b','#fde68a','#a855f7']},
 {id:'matrix',name:'Hacker Matrix',price:180,colors:['#4ade80','#16a34a','#bef264']},
 {id:'ocean',name:'Cyber Ocean',price:220,colors:['#22d3ee','#3b82f6','#818cf8']},
 {id:'pink',name:'Neon Sakura',price:260,colors:['#f472b6','#fb7185','#c084fc']}
];
const DEFAULT = {name:'KING ARSAM',xp:0,coins:0,bestWpm:0,bestScore:0,games:0,totalWords:0,bestCombo:0,correctLetters:0,leaderboard:[],owned:['rainbow'],theme:'rainbow',difficulty:'medium',duration:30,sound:true,missionDate:'',missionClaims:[],missionProgress:{games:0,words:0,score:0}};
let save = loadSave();
let mode='speed', running=false, timer=null, startedAt=0, timeLeft=30, score=0, combo=0, bestComboRun=0, lives=3, wordsDone=0, correctChars=0, mistakes=0, bossHp=100, wordNow='', lastWord='', sessionXp=0, sessionCoins=0, soundOn=save.sound;
let audioCtx=null, toastTimer=null;

function loadSave(){try{return {...DEFAULT,...JSON.parse(localStorage.getItem('kingTyperGodSave')||'{}')}}catch{return {...DEFAULT}}}
function persist(){localStorage.setItem('kingTyperGodSave',JSON.stringify(save))}
function notify(msg){const el=$('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300)}
function sound(freq=600,dur=.08,type='sine'){if(!soundOn)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.07,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+dur)}catch{}}
function rankIndex(xp){let i=0;RANKS.forEach((r,n)=>{if(xp>=r.xp)i=n});return i}
function updateProfile(){
 const idx=rankIndex(save.xp),r=RANKS[idx],next=RANKS[idx+1];
 $('headerName').textContent=save.name;$('rankLabel').textContent=r.name;
 $('xpStat').textContent=save.xp.toLocaleString();$('coinStat').textContent=save.coins.toLocaleString();
 $('bestWpmStat').textContent=save.bestWpm;$('bestScoreStat').textContent=save.bestScore;
 $('rankName').textContent=r.name;$('rankXp').textContent=save.xp+' XP';
 const progress=next?Math.min(100,((save.xp-r.xp)/(next.xp-r.xp))*100):100;
 $('rankBar').style.width=progress+'%';$('nextRank').textContent=next?`Next: ${next.name}`:'MAX RANK REACHED';
 $('gamesPlayed').textContent=save.games;$('totalWords').textContent=save.totalWords;
 $('bestCombo').textContent=save.bestCombo;$('correctLetters').textContent=save.correctLetters;
 $('shopCoins').textContent=save.coins;
}
function chooseWord(){
 let list=WORDS[save.difficulty]||WORDS.mixed;
 if(mode==='boss')list=WORDS.hard;
 let choices=list.filter(w=>w!==lastWord);if(!choices.length)choices=list;
 const w=choices[Math.floor(Math.random()*choices.length)];lastWord=w;return w;
}
function showWord(){wordNow=chooseWord();$('wordDisplay').textContent=wordNow;$('wordDisplay').animate([{transform:'scale(.86)',opacity:.2},{transform:'scale(1)',opacity:1}],{duration:220,easing:'ease-out'});}
function updateHud(){
 $('score').textContent=score;$('combo').textContent='x'+combo;
 $('lives').textContent=mode==='survival'?'♥'.repeat(Math.max(0,lives)):'∞';
 $('wordsDone').textContent=wordsDone;
 const elapsed=Math.max(1,(Date.now()-startedAt)/1000);
 $('wpm').textContent=running?Math.round(wordsDone*60/elapsed):Math.round(wordsDone*60/Math.max(1,(Date.now()-startedAt)/1000));
 $('accuracy').textContent=(correctChars+mistakes?Math.round(correctChars/(correctChars+mistakes)*100):100)+'%';
 $('timer').textContent=mode==='endless'?'∞':mode==='boss'?'BOSS':timeLeft;
 $('timerBar').style.width=mode==='endless'?'100%':(Math.max(0,timeLeft/(mode==='speed'?Number(save.duration):60))*100)+'%';
 $('bossHealth').style.width=bossHp+'%';$('bossPercent').textContent=bossHp+'%';
}
function setMode(next){if(running)stopGame(false);mode=next;document.querySelectorAll('.mode-btn').forEach(b=>b.classList.toggle('selected',b.dataset.mode===mode));$('timerLabel').textContent=mode==='endless'?'TIME PLAYED':mode==='boss'?'BOSS TIMER':'TIME LEFT';$('bossHealthWrap').classList.toggle('hidden',mode!=='boss');$('hint').textContent=({speed:'Type as many words as possible before time runs out.',survival:'You have three lives. A wrong word costs one life.',endless:'No timer. Build your score and practice your speed.',boss:'Defeat the boss by typing each word correctly!'})[mode];resetGame();}
function resetGame(){clearInterval(timer);running=false;timeLeft=mode==='speed'?Number(save.duration):60;score=0;combo=0;bestComboRun=0;lives=3;wordsDone=0;correctChars=0;mistakes=0;bossHp=100;sessionXp=0;sessionCoins=0;startedAt=Date.now();$('typingInput').value='';$('typingInput').disabled=true;$('startBtn').disabled=false;$('startBtn').textContent='▶ START GAME';$('resultOverlay').classList.add('hidden');$('wordDisplay').textContent='KING ARSAM';$('hint').textContent='Press START to enter the arena.';updateHud();}
function startGame(){if(running)return;resetRunStats();running=true;startedAt=Date.now();$('typingInput').disabled=false;$('typingInput').value='';$('typingInput').focus();$('startBtn').disabled=true;$('startBtn').textContent='⚔ IN BATTLE';$('hint').textContent='GO! GO! GO! — YOU GOT THIS';showWord();sound(660,.13);if(mode!=='endless'){timeLeft=mode==='speed'?Number(save.duration):60;timer=setInterval(tick,1000)}updateHud();}
function resetRunStats(){score=0;combo=0;bestComboRun=0;lives=3;wordsDone=0;correctChars=0;mistakes=0;bossHp=100;sessionXp=0;sessionCoins=0;}
function tick(){if(!running)return;timeLeft--;if(timeLeft<=0){timeLeft=0;updateHud();finishGame('TIME UP!');return}if(mode==='boss'&&timeLeft%10===0){$('hint').textContent='The boss is fighting back! Keep typing!';sound(150,.12,'sawtooth')}updateHud();}
function correctWord(){wordsDone++;correctChars+=wordNow.length;combo++;bestComboRun=Math.max(bestComboRun,combo);score+=10+Math.min(combo,20);sessionXp+=5+Math.min(combo,10);sessionCoins+=2+(combo%5===0?3:0);save.missionProgress.words++;save.missionProgress.score+=score;
 if(mode==='speed')timeLeft=Math.min(Number(save.duration)+15,timeLeft+1);
 if(mode==='survival')lives=Math.min(5,lives+(wordsDone%5===0?1:0));
 if(mode==='boss'){bossHp=Math.max(0,bossHp-10);if(bossHp===0){score+=100;sessionXp+=100;sessionCoins+=50;finishGame('BOSS DEFEATED!');return}}
 $('hint').textContent=combo>=10?'🔥 UNSTOPPABLE COMBO!':combo>=5?'⚡ AMAZING STREAK!':'✓ PERFECT!';sound(780+Math.min(combo,15)*25,.09);showWord();updateHud();
 if(mode==='survival'&&lives<=0)finishGame('OUT OF LIVES!');
}
function wrongWord(){mistakes++;combo=0;if(mode==='survival'){lives--;sound(130,.2,'sawtooth');$('hint').textContent='💔 WRONG! You lost a life.';if(lives<=0){updateHud();finishGame('OUT OF LIVES!');return}}else{$('hint').textContent='Not quite — try again!';sound(180,.07,'square')}updateHud();}
function finishGame(reason='RUN COMPLETE'){
 if(!running)return;running=false;clearInterval(timer);$('typingInput').disabled=true;$('startBtn').disabled=false;$('startBtn').textContent='▶ START GAME';
 const elapsed=Math.max(1,(Date.now()-startedAt)/1000),wpm=Math.round(wordsDone*60/elapsed);
 const earnedXp=Math.max(0,sessionXp+Math.floor(score/10)),earnedCoins=sessionCoins;
 save.xp+=earnedXp;save.coins+=earnedCoins;save.games++;save.totalWords+=wordsDone;save.correctLetters+=correctChars;save.bestCombo=Math.max(save.bestCombo,bestComboRun);save.bestWpm=Math.max(save.bestWpm,wpm);save.bestScore=Math.max(save.bestScore,score);
 save.missionProgress.games++;
 save.leaderboard.push({name:save.name,mode:mode.toUpperCase(),score,wpm,date:new Date().toLocaleDateString()});
 save.leaderboard.sort((a,b)=>b.score-a.score);save.leaderboard=save.leaderboard.slice(0,10);
 persist();updateProfile();renderMissions();renderLeaderboard();renderShop();
 $('resultTitle').textContent=reason;$('resultMessage').textContent=`${wordsDone} words • ${wpm} WPM • ${earnedCoins} coins earned`;
 $('finalScore').textContent=score;$('finalWpm').textContent=wpm;$('earnedXp').textContent=earnedXp;
 $('resultOverlay').classList.remove('hidden');sound(520,.3);notify(`+${earnedXp} XP  •  +${earnedCoins} coins`);
}
$('typingInput').addEventListener('input',e=>{
 if(!running)return;const value=e.target.value.trim();if(!value)return;
 // Keep case-insensitive typing for proper nouns, preserve Persian words.
 if(value.toLocaleLowerCase()===wordNow.toLocaleLowerCase()){e.target.value='';correctWord()}
 else if(value.length>=wordNow.length){e.target.value='';wrongWord()}
 else if(!wordNow.toLocaleLowerCase().startsWith(value.toLocaleLowerCase())){$('hint').textContent='Keep going — check the letters!'}
});
$('startBtn').addEventListener('click',startGame);$('restartBtn').addEventListener('click',()=>{resetGame();notify('Arena reset.')});$('againBtn').addEventListener('click',()=>{resetGame();startGame()});
document.querySelectorAll('.mode-btn').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t===b));document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));$(b.dataset.page+'Page').classList.add('active')}));
$('settingsBtn').addEventListener('click',()=>{$('playerName').value=save.name;$('difficulty').value=save.difficulty;$('duration').value=String(save.duration);$('soundToggle').checked=save.sound;$('settingsModal').classList.remove('hidden')});
function closeModal(){$('settingsModal').classList.add('hidden')}
$('closeSettings').addEventListener('click',closeModal);$('settingsModal').addEventListener('click',e=>{if(e.target===$('settingsModal'))closeModal()});
$('saveSettings').addEventListener('click',()=>{save.name=$('playerName').value.trim().slice(0,18)||'KING ARSAM';save.difficulty=$('difficulty').value;save.duration=Number($('duration').value);save.sound=$('soundToggle').checked;soundOn=save.sound;persist();updateProfile();closeModal();resetGame();notify('Settings saved!')});
$('soundBtn').addEventListener('click',()=>{soundOn=!soundOn;save.sound=soundOn;$('soundToggle').checked=soundOn;$('soundBtn').textContent=soundOn?'🔊':'🔇';persist();if(soundOn)sound(700,.08);notify(soundOn?'Sound enabled':'Sound muted')});

// Daily missions: deterministic goals, progress resets on local calendar date.
function todayKey(){const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`}
function ensureMissions(){if(save.missionDate!==todayKey()){save.missionDate=todayKey();save.missionClaims=[];save.missionProgress={games:0,words:0,score:0};persist()}}
const MISSIONS=[{id:'games',icon:'🎮',title:'Arena Regular',desc:'Finish 2 games today.',goal:2,reward:35,xp:25},{id:'words',icon:'⌨️',title:'Word Hunter',desc:'Type 30 correct words today.',goal:30,reward:50,xp:35},{id:'score',icon:'🔥',title:'Score Chaser',desc:'Earn 300 score points today.',goal:300,reward:65,xp:45}];
function renderMissions(){ensureMissions();$('missionsList').innerHTML='';MISSIONS.forEach(m=>{const val=Math.min(m.goal,save.missionProgress[m.id]||0),done=val>=m.goal,claimed=save.missionClaims.includes(m.id);const el=document.createElement('article');el.className='mission';el.innerHTML=`<div class="mission-top"><span>${m.icon}</span><span class="reward">💎 ${m.reward}</span></div><h3>${m.title}</h3><p>${m.desc}</p><div class="mission-progress"><div style="width:${val/m.goal*100}%"></div></div><small>${val} / ${m.goal} ${claimed?'• Claimed':done?'• Complete':'• In progress'}</small><button class="claim-btn" ${!done||claimed?'disabled':''}>${claimed?'REWARD CLAIMED':done?'CLAIM REWARD':'KEEP GOING'}</button>`;el.querySelector('button').addEventListener('click',()=>{if(!done||claimed)return;save.missionClaims.push(m.id);save.coins+=m.reward;save.xp+=m.xp;persist();updateProfile();renderMissions();renderShop();notify(`Mission complete! +${m.reward} coins`) });$('missionsList').appendChild(el)})}
function renderShop(){$('shopGrid').innerHTML='';THEMES.forEach(t=>{const owned=save.owned.includes(t.id),active=save.theme===t.id;const el=document.createElement('article');el.className='shop-item'+(owned?' owned':'');const gradient=`linear-gradient(115deg,${t.colors.join(',')})`;el.innerHTML=`<div class="swatch" style="background:${gradient}"></div><h3>${t.name}</h3><p>${t.id==='rainbow'?'The original multicolor neon look.':'A new color identity for your arena.'}</p><div class="reward">${owned?(active?'✓ EQUIPPED':'✓ UNLOCKED'):`💎 ${t.price} COINS`}</div><button class="buy-btn" ${active?'disabled':''}>${active?'EQUIPPED':owned?'EQUIP':`UNLOCK • ${t.price} 💎`}</button>`;el.querySelector('button').addEventListener('click',()=>{if(!owned){if(save.coins<t.price){notify('Not enough coins yet!');return}save.coins-=t.price;save.owned.push(t.id)}save.theme=t.id;applyTheme();persist();updateProfile();renderShop();notify(`${t.name} equipped!`)});$('shopGrid').appendChild(el)})}
function applyTheme(){document.body.classList.remove('theme-gold','theme-matrix','theme-ocean');if(save.theme!=='rainbow')document.body.classList.add('theme-'+save.theme)}
function renderLeaderboard(){const rows=save.leaderboard.slice(0,10);$('leaderRows').innerHTML=rows.length?rows.map((r,i)=>`<div class="leader-row"><b>${['🥇','🥈','🥉'][i]||'#'+(i+1)}</b><span class="leader-player"><span class="leader-avatar">${escapeHtml(r.name.slice(0,2).toUpperCase())}</span>${escapeHtml(r.name)}</span><span>${escapeHtml(r.mode)}</span><b>${r.score}</b></div>`).join(''):'<div class="leader-row"><span>—</span><span>No runs yet. Start your first challenge!</span><span>—</span><b>0</b></div>'}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

// Lightweight animated star particles.
const canvas=$('particles'),ctx=canvas.getContext('2d');let particles=[];
function resizeCanvas(){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);particles=Array.from({length:Math.min(85,Math.floor(innerWidth/14))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.7+.3,v:Math.random()*.35+.08,h:Math.random()*300+180}))}
function animateParticles(){ctx.clearRect(0,0,innerWidth,innerHeight);particles.forEach(p=>{p.y-=p.v;if(p.y<0){p.y=innerHeight;p.x=Math.random()*innerWidth}ctx.beginPath();ctx.fillStyle=`hsla(${p.h},90%,70%,.65)`;ctx.shadowBlur=10;ctx.shadowColor=`hsla(${p.h},90%,70%,.7)`;ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()});requestAnimationFrame(animateParticles)}
addEventListener('resize',resizeCanvas);resizeCanvas();animateParticles();
ensureMissions();applyTheme();$('soundBtn').textContent=soundOn?'🔊':'🔇';updateProfile();renderMissions();renderShop();renderLeaderboard();resetGame();
