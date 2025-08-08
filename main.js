// translations + common UI
const TRANSLATIONS_URL = 'data/translations.json';
let translations = {};
let lang = localStorage.getItem('ec_lang') || 'ru';

async function loadTranslations(){
  try{
    const res = await fetch('../data/translations.json');
    translations = await res.json();
  }catch(e){
    try{ const res2 = await fetch('data/translations.json'); translations = await res2.json(); }catch(e2){ translations = {}; }
  }
  applyTranslations();
}

function applyTranslations(){
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const key = el.getAttribute('data-i18n');
    if(translations[lang] && translations[lang][key]) el.textContent = translations[lang][key];
  });
  if(document.getElementById('site-name')) document.getElementById('site-name').textContent = translations[lang]?.siteName || 'Английский календарь';
  if(document.getElementById('info-heading')) document.getElementById('info-heading').textContent = translations[lang]?.infoHeading || 'Что значит каждый месяц и день?';
}

function chooseLanguage(l){
  localStorage.setItem('ec_lang', l);
  lang = l;
  // go to menu page; if index in root, menu at pages/menu.html
  window.location.href = 'pages/menu.html';
}

function showPopup(title, text){
  const popup = document.getElementById('popup');
  if(!popup) return;
  document.getElementById('popup-content').innerHTML = `<h3>${title}</h3><p>${text}</p>`;
  popup.classList.remove('hidden');
  popup.setAttribute('aria-hidden','false');
}
function closePopup(){
  const popup = document.getElementById('popup');
  if(!popup) return;
  popup.classList.add('hidden');
  popup.setAttribute('aria-hidden','true');
}

window.addEventListener('DOMContentLoaded', ()=>{
  lang = localStorage.getItem('ec_lang') || lang;
  // try to load translations relative to pages or root
  loadTranslations();
});
