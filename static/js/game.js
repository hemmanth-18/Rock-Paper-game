/* ═══════════════════════════════════════
   CIPHER — Game Logic (no database)
═══════════════════════════════════════ */

const ICONS = { rock:'🪨', paper:'📄', scissor:'✂️' };

const G = {
  username:   null,
  rounds:     5,
  current:    0,
  userScore:  0,
  cpuScore:   0,
  live:       false,
  history:    [],   // stores all games this session
  roundLog:   [],   // stores rounds of current game
};

// ─── SCREENS ───
function show(id) {
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('on'));
  document.getElementById(id).classList.add('on');
}

// ─── LOGIN ───
document.getElementById('uInput').addEventListener('keydown', e=>{ if(e.key==='Enter') doLogin(); });
document.getElementById('loginBtn').addEventListener('click', doLogin);

async function doLogin() {
  const v   = document.getElementById('uInput').value.trim();
  const err = document.getElementById('loginErr');
  if (v.length < 2) {
    err.textContent = '⚠ MIN 2 CHARACTERS';
    document.getElementById('uInput').classList.add('anim-shake');
    setTimeout(()=>document.getElementById('uInput').classList.remove('anim-shake'),400);
    return;
  }
  err.textContent='';
  try {
    const r = await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:v})});
    const d = await r.json();
    if (d.ok) { G.username=d.username; gotoMode(); }
    else err.textContent = d.error||'ERROR';
  } catch { err.textContent='CONNECTION ERROR'; }
}

function gotoMode() {
  document.getElementById('greet').textContent = `WELCOME, ${G.username.toUpperCase()}`;
  show('sMode');
}

// ─── ROUND SELECTION ───
let pickedRounds = null;
function pickRounds(n) {
  pickedRounds = n;
  document.querySelectorAll('.round-tile').forEach(t=>{
    t.classList.toggle('sel', parseInt(t.dataset.r)===n);
  });
  const go = document.getElementById('goBtn');
  go.disabled = false;
}

function startGame() {
  if (!pickedRounds) return;
  G.rounds     = pickedRounds;
  G.current    = 0;
  G.userScore  = 0;
  G.cpuScore   = 0;
  G.live       = true;
  G.roundLog   = [];

  document.getElementById('hName').textContent = G.username.toUpperCase().slice(0,10);
  updateHUD();
  resetArena();
  setChoices(true);
  show('sGame');
  fxLightning();
}

// ─── PLAY ───
async function choose(w) {
  if (!G.live) return;
  setChoices(false);
  document.getElementById('dockHint').textContent = 'DECODING CPU MOVE...';

  setOrb('oUser', ICONS[w], 'lit');

  // countdown in cpu orb
  let n=3;
  document.getElementById('iCpu').textContent = n;
  const cd = setInterval(()=>{
    n--;
    if (n>0) document.getElementById('iCpu').textContent = n;
    else { clearInterval(cd); resolve(w); }
  }, 280);
}

async function resolve(uw) {
  try {
    const r = await fetch('/api/play',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({choice:uw})});
    const d = await r.json();
    if (d.error) { setChoices(true); return; }

    G.current++;
    const { user:uc, cpu:cc, result } = d;
    setOrb('oCpu', ICONS[cc], 'lit');

    const rl = document.getElementById('resultLine');
    let badge='';

    if (result==='user') {
      G.userScore++;
      rl.textContent='⚡ YOU WIN THIS ROUND!';
      rl.className='result-line w anim-zoom';
      setOrb('oUser','',false,'win'); setOrb('oCpu','',false,'lose');
      badge='w';
      const rect = document.getElementById('oUser').getBoundingClientRect();
      fxBurst(rect.left+rect.width/2, rect.top+rect.height/2, 28);
    } else if (result==='computer') {
      G.cpuScore++;
      rl.textContent='💀 CPU WINS THIS ROUND';
      rl.className='result-line l anim-zoom';
      setOrb('oUser','',false,'lose'); setOrb('oCpu','',false,'win');
      badge='l';
    } else {
      rl.textContent='🔁 DRAW — NO POINTS';
      rl.className='result-line d anim-zoom';
      badge='d';
    }

    G.roundLog.push({ rnd:G.current, uc, cc, badge });
    updateHUD();

    setTimeout(()=>{
      if (G.current >= G.rounds) endGame();
      else { resetArena(); setChoices(true); }
    }, G.current>=G.rounds ? 1800 : 1350);

  } catch { setChoices(true); }
}

// ─── ORB HELPERS ───
function setOrb(id, icon, litCls, extraCls) {
  const orb  = document.getElementById(id);
  const span = id==='oUser' ? document.getElementById('iUser') : document.getElementById('iCpu');
  if (icon) span.textContent = icon;
  orb.className = 'f-orb' + (litCls?' '+litCls:'') + (extraCls?' '+extraCls:'');
}
function resetArena() {
  document.getElementById('iUser').textContent = '?';
  document.getElementById('iCpu').textContent  = '?';
  document.getElementById('oUser').className   = 'f-orb';
  document.getElementById('oCpu').className    = 'f-orb';
  document.getElementById('resultLine').textContent = '';
  document.getElementById('resultLine').className   = 'result-line';
  document.getElementById('dockHint').textContent   = 'CHOOSE YOUR WEAPON';
}
function setChoices(on) {
  document.querySelectorAll('.weapon-btn').forEach(b=>b.disabled=!on);
}
function updateHUD() {
  document.getElementById('sUser').textContent = G.userScore;
  document.getElementById('sCpu').textContent  = G.cpuScore;
  document.getElementById('rndLbl').textContent =
    `ROUND ${Math.min(G.current+1,G.rounds)} / ${G.rounds}`;
  document.getElementById('progFill').style.width = (G.current/G.rounds*100)+'%';
}

// ─── END GAME ───
function endGame() {
  G.live = false;

  // Save to session history
  G.history.push({ name:G.username, wins:G.userScore, losses:G.cpuScore, rounds:G.rounds });

  const trophy = document.getElementById('endTrophy');
  const title  = document.getElementById('endTitle');
  document.getElementById('eUser').textContent  = G.userScore;
  document.getElementById('eCpu').textContent   = G.cpuScore;
  document.getElementById('eUserName').textContent = G.username.toUpperCase().slice(0,10);

  if (G.userScore > G.cpuScore) {
    trophy.textContent='🏆'; title.textContent='VICTORY!'; title.className='end-title w';
    fxLightning(); setTimeout(()=>fxLightning(),400);
  } else if (G.cpuScore > G.userScore) {
    trophy.textContent='💀'; title.textContent='DEFEATED!'; title.className='end-title l';
  } else {
    trophy.textContent='🤝'; title.textContent='STANDOFF!'; title.className='end-title d';
  }

  // Render round-by-round log
  const list = document.getElementById('histList');
  list.innerHTML = G.roundLog.map(r=>`
    <div class="hist-row">
      <span class="hist-num">#${r.rnd}</span>
      <span class="hist-detail">${ICONS[r.uc]} vs ${ICONS[r.cc]}</span>
      <span class="hist-badge ${r.badge}">${r.badge==='w'?'WIN':r.badge==='l'?'LOSE':'DRAW'}</span>
    </div>
  `).join('');

  show('sEnd');
}

// ─── PLAY AGAIN ───
function playAgain() {
  pickedRounds = null;
  document.querySelectorAll('.round-tile').forEach(t=>t.classList.remove('sel'));
  const go = document.getElementById('goBtn');
  go.disabled = true;
  show('sMode');
}

// ─── LOGOUT ───
async function doLogout() {
  await fetch('/api/logout',{method:'POST'});
  G.username=null; G.history=[]; G.roundLog=[];
  pickedRounds=null;
  document.getElementById('uInput').value='';
  document.getElementById('loginErr').textContent='';
  document.querySelectorAll('.round-tile').forEach(t=>t.classList.remove('sel'));
  document.getElementById('goBtn').disabled=true;
  show('sLogin');
}

// ─── INIT ───
(async()=>{
  try {
    const r = await fetch('/api/session');
    const d = await r.json();
    if (d.username) { G.username=d.username; gotoMode(); }
    else show('sLogin');
  } catch { show('sLogin'); }
})();
