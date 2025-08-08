// builtin bot + optional OpenAI key (saved in localStorage)
const BUILTIN_QA = [
  {q:['february','февраль','why february short','почему февраль'], a:'Февраль короче из-за истории римского календаря и добавления високосных дней.'},
  {q:['wednesday','среда','wednes'], a:'Wednesday происходит от Woden (Odin) — Woden\'s day.'},
  {q:['sunday','воскресенье','sunday'], a:'Sunday — Sun-day, день солнца.'},
  {q:['march','march перевод','перевод march'], a:'March — Март.'},
  {q:['january','январь'], a:'January — назван в честь Януса.'}
];

function saveApiKey(){
  const k = document.getElementById('openai-key').value.trim();
  if(k) localStorage.setItem('ec_openai_key', k);
  alert('Ключ сохранён в localStorage (опционально). Не делай этого на чужих устройствах.');
}

async function sendMessage(){
  const input = document.getElementById('user-input');
  const chat = document.getElementById('chat');
  if(!input || !chat) return;
  const text = input.value.trim();
  if(!text) return;
  appendMessage('you', text);
  input.value = '';
  const mode = document.querySelector('input[name="botmode"]:checked')?.value || 'builtin';
  if(mode === 'builtin'){
    const reply = builtinReply(text);
    setTimeout(()=> appendMessage('bot', reply), 350);
  } else {
    const key = localStorage.getItem('ec_openai_key');
    if(!key){
      appendMessage('bot','Ключ OpenAI не найден. Сохрани ключ в поле выше или переключись на встроенный бот.');
      return;
    }
    appendMessage('bot','...Отправляю запрос к OpenAI...');
    try{
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method:'POST',
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{role:'system', content:'You are a helpful assistant about English calendar (months, days, origins).'}, {role:'user', content: text}],
          max_tokens: 300
        })
      });
      if(!resp.ok) throw new Error((await resp.text())||resp.status);
      const data = await resp.json();
      const msg = data.choices?.[0]?.message?.content || 'Не получил ответ.';
      appendMessage('bot', msg);
    }catch(e){
      appendMessage('bot', 'Ошибка при обращении к OpenAI: '+e.message);
    }
  }
}

function builtinReply(text){
  const t = text.toLowerCase();
  for(const item of BUILTIN_QA){
    for(const token of item.q){
      if(t.includes(token)) return item.a;
    }
  }
  return 'Извини, я пока не знаю ответ. Попробуй спросить про месяцы, дни недели или переводы.';
}

function appendMessage(who, text){
  const chat = document.getElementById('chat');
  const el = document.createElement('div');
  el.className = 'msg ' + who;
  el.innerHTML = `<div class="msg-inner"><strong>${who==='bot'?'Бот':'Ты'}</strong><div class="msg-text">${text}</div></div>`;
  chat.appendChild(el);
  chat.scrollTop = chat.scrollHeight;
}
