// simple game engine loading mixed question types from data/questions.json
let timerInterval; let timeLeft = 30; let currentLevel = 1; let currentQuestionIndex = 0; let lives = 3; let questions = [];

async function loadQuestions(){
  try{
    const res = await fetch('../data/questions.json');
    const data = await res.json();
    questions = data.levels;
    startLevel(1);
  }catch(e){
    const qel = document.getElementById('question');
    if(qel) qel.textContent = 'Ошибка загрузки вопросов.';
  }
}

function startLevel(level){
  currentLevel = level;
  currentQuestionIndex = 0;
  lives = 3;
  document.getElementById('level-number').textContent = level;
  updateLives();
  loadQuestion();
}

function loadQuestion(){
  clearInterval(timerInterval);
  const qset = questions[currentLevel-1];
  if(!qset || !qset.questions || qset.questions.length===0){
    document.getElementById('question').textContent = 'В этом уровне пока нет вопросов.';
    document.getElementById('answers').innerHTML=''; document.getElementById('media').innerHTML='';
    return;
  }
  const q = qset.questions[currentQuestionIndex];
  document.getElementById('question').textContent = q.text;
  document.getElementById('q-type').textContent = 'Тип: ' + q.type;
  const media = document.getElementById('media'); const answersEl = document.getElementById('answers');
  media.innerHTML=''; answersEl.innerHTML=''; document.getElementById('game-result').textContent='';

  if(q.type === 'image'){
    media.innerHTML = `<img src="../${q.img}" alt="media" style="max-width:100%;border-radius:8px;box-shadow:0 8px 20px rgba(0,0,0,0.06)"/>`;
    q.choices.forEach(ch=>{ const b = document.createElement('button'); b.textContent = ch; b.onclick = ()=> checkAnswer(ch); answersEl.appendChild(b); });
  } else if(q.type === 'mcq'){
    q.choices.forEach(ch=>{ const b = document.createElement('button'); b.textContent = ch; b.onclick = ()=> checkAnswer(ch); answersEl.appendChild(b); });
  } else if(q.type === 'truefalse'){
    const tbtn = document.createElement('button'); tbtn.textContent='Верно'; tbtn.onclick = ()=> checkAnswer('true'); answersEl.appendChild(tbtn);
    const fbtn = document.createElement('button'); fbtn.textContent='Ложно'; fbtn.onclick = ()=> checkAnswer('false'); answersEl.appendChild(fbtn);
  } else if(q.type === 'match'){
    // simplified match: user chooses correct pair via prompt-like sequence
    media.innerHTML = '<div class="muted small">Нажми на правильную пару справа.</div>';
    const left = document.createElement('div'); left.style.display='flex'; left.style.flexDirection='column'; left.style.gap='8px';
    const right = document.createElement('div'); right.style.display='flex'; right.style.flexDirection='column'; right.style.gap='8px';
    q.pairs.forEach(p=>{ const d = document.createElement('div'); d.textContent = p[0]; left.appendChild(d); });
    const rights = q.pairs.map(p=>p[1]).sort(()=>Math.random()-0.5);
    rights.forEach(r=>{ const btn = document.createElement('button'); btn.textContent=r; btn.onclick=()=>{ if(r === q.pairs[0][1]) checkAnswer('match_ok'); else checkAnswer('wrong'); }; right.appendChild(btn); });
    const wrapper = document.createElement('div'); wrapper.style.display='flex'; wrapper.style.gap='20px'; wrapper.appendChild(left); wrapper.appendChild(right);
    media.appendChild(wrapper);
  }
  startTimer();
}

function startTimer(){
  const el = document.getElementById('timer'); clearInterval(timerInterval); timeLeft = 30; if(el) el.textContent = timeLeft;
  timerInterval = setInterval(()=>{ timeLeft--; if(document.getElementById('timer')) document.getElementById('timer').textContent = timeLeft; if(timeLeft<=0){ clearInterval(timerInterval); loseLife('Время вышло'); } },1000);
}

function checkAnswer(answer){
  const qset = questions[currentLevel-1]; const q = qset.questions[currentQuestionIndex];
  if(q.type === 'match'){ if(answer === 'match_ok'){ document.getElementById('game-result').textContent = 'Верно! 🎉'; localStorage.setItem('ec_level'+currentLevel+'_done','1'); nextQuestion(); } else { loseLife('Неверно!'); } return; }
  let correct = q.answer;
  if(q.type === 'truefalse'){ correct = q.answer === 'true' ? 'true' : 'false'; }
  if(answer === correct){ document.getElementById('game-result').textContent = 'Верно! 🎉'; localStorage.setItem('ec_level'+currentLevel+'_done','1'); nextQuestion(); } else { loseLife('Неверно!'); }
}

function nextQuestion(){ currentQuestionIndex++; const qset = questions[currentLevel-1]; if(currentQuestionIndex >= qset.questions.length){ document.getElementById('game-result').textContent = 'Уровень пройден! Открыта карточка.'; setTimeout(()=> startLevel(currentLevel+1), 1200); } else { setTimeout(()=> loadQuestion(), 800); } }

function loseLife(msg){ lives--; document.getElementById('game-result').textContent = msg; updateLives(); if(lives<=0){ document.getElementById('game-result').textContent = 'Ты потерял все жизни. Уровень начинается заново.'; setTimeout(()=> startLevel(currentLevel), 1200); } else setTimeout(()=> loadQuestion(), 800); }

function updateLives(){ const el = document.getElementById('lives'); if(el) el.textContent = '❤'.repeat(Math.max(0,lives)); }

window.addEventListener('DOMContentLoaded', ()=>{ if(document.getElementById('question')) loadQuestions(); });
