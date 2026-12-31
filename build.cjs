const fs = require('node:fs');
const vm = require('node:vm');
process.chdir(__dirname);
const read = file => fs.readFileSync(file, 'utf8').trim();
const stories = vm.runInNewContext(read('stories.js')+'\nSTORIES',{}, {timeout:2000})
  .sort((a,b)=> b.published.localeCompare(a.published) || a.id.localeCompare(b.id));
const langs=['en','hi','te'];
const copy={
  en:['Stories','Reading settings','Language','Theme','System','Light','Dark','Text size','Smaller text','Larger text','Back to top','min read','Reset text size'],
  hi:['कहानियाँ','पढ़ने के विकल्प','भाषा','थीम','सिस्टम','हल्की','गहरी','अक्षर का आकार','छोटे अक्षर','बड़े अक्षर','शुरुआत पर जाएँ','मिनट','मूल आकार'],
  te:['కథలు','పఠన ఎంపికలు','భాష','థీమ్','సిస్టమ్','లైట్','డార్క్','అక్షరాల పరిమాణం','చిన్న అక్షరాలు','పెద్ద అక్షరాలు','మొదటికి','నిమిషాలు','అసలు పరిమాణం']
};
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const multi = fn => langs.map(l=>'<span lang="'+l+'" class="tr">'+esc(fn(l))+'</span>').join('');
const t = i => multi(l=>copy[l][i]);
const icon = path => '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
const arrow = icon('<path d="M4 12h16m-7-7 7 7-7 7"/>');
const back = icon('<path d="M20 12H4m7-7-7 7 7 7"/>');
const controls = icon('<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.35"/><circle cx="15" cy="17" r="2.35"/>');
const close = icon('<path d="M6 6l12 12M6 18L18 6"/>');
const glyph = '<svg class="ornament" width="78" height="18" viewBox="0 0 78 18" aria-hidden="true"><path fill="currentColor" d="M0 9l27-.65v1.3ZM78 9l-27-.65v1.3ZM39 0Q40 8 46 9Q40 10 39 18Q38 10 32 9Q38 8 39 0Z"/></svg>';
function menu(reader) {
  return `<details class="settings">
    <summary aria-controls="panel"><span class="sr">${t(1)}</span>${controls}${close}</summary>
    <div id="panel">
      ${reader?'<a class="home" href="../">'+back+t(0)+'</a>':''}
      <fieldset><legend>${t(2)}</legend><div class="choices">
        ${['English','हिन्दी','తెలుగు'].map((name,i)=>`<button lang="${langs[i]}" data-language="${langs[i]}">${name}</button>`).join('')}
      </div></fieldset>
      <fieldset><legend>${t(3)}</legend><div class="choices">
        ${['system','light','dark'].map((value,i)=>`<button data-mode="${value}">${t(4+i)}</button>`).join('')}
      </div></fieldset>
      ${reader?`<fieldset><legend>${t(7)}</legend><div class="choices resize">
        <button data-step="-1"><span class="sr">${t(8)}</span><span aria-hidden="true">A−</span></button>
        <button data-step="0"><span class="sr">${t(12)}</span><output>100%</output></button>
        <button data-step="1"><span class="sr">${t(9)}</span><span aria-hidden="true">A+</span></button>
      </div></fieldset>
      <a href="#top" class="start">${t(10)} ↑</a>`:''}
    </div>
  </details>`;
}
const ids = new Set();
for (const story of stories) {
  if(!/^[a-z0-9-]+$/.test(story.id)||ids.has(story.id))throw Error('Invalid or duplicate ID');
  ids.add(story.id);
  for(const lang of langs)if(!story.titles[lang] || !story.text[lang]?.flat().length)throw Error('Missing '+lang+' in '+story.id);
}
function index(){
  return `<main class="library">
    <header><h1>${t(0)}</h1>${menu(false)}</header>
    <ol>${stories.map(s=>{
      const minutes = Math.ceil(s.text.en.flat().join(' ').split(/\s+/).length / 225);
      const art = fs.existsSync(s.id+'.svg') ? s.id+'.svg' : 'the-proper-distance.svg';
      return `<li><a href="./${s.id}/">
        <img class="cover" alt="" width="120" height="160" src="./${art}">
        <span class="entry"><span class="name">${multi(l=>s.titles[l])}</span>
        <span class="time">${minutes} ${t(11)}</span></span>
        ${arrow}
      </a></li>`;
    }).join('\n')}</ol>
  </main>`;
}
function article(s){
  const body = langs.map(l=>`<div class="tr" lang="${l}">${s.text[l].map(scene=>
    scene.map(p=>'<p>'+esc(p).replace(/\*([^*]+)\*/g,'<em>$1</em>')+'</p>').join('\n')
  ).join('\n'+glyph+'\n')}</div>`).join('\n');
  return `${menu(true)}
<main class="reader">
  <article>
    <h1>${multi(l=>s.titles[l])}</h1>
    <div class="prose">${body}</div>
  </article>
  <footer><a href="../">${back}${t(0)}</a><a href="#top">${t(10)} ↑</a></footer>
</main>`;
}
function page(story){
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>${story?esc(story.titles.en):'Stories'}</title>
<script>
${read('preferences.js')}
</script>
<style>
${read('styles.css')}
</style>
<noscript><style>.settings { display:none }</style></noscript>
</head>
<body id="top" data-story="${story?.id||''}">
${story?article(story):index()}
<script>
${read('app.js')}
</script>
</body>
</html>
`;
}
fs.writeFileSync('index.html',page());
for(const story of stories){
  fs.mkdirSync(story.id,{recursive:true});
  fs.writeFileSync(story.id+'/index.html',page(story));
}
