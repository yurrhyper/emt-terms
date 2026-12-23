const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const fresh=()=>({q:cards.map((_,i)=>i),levels:cards.map(()=>0),m:0,a:1,n:0,hits:0,miss:[]})
let s=fresh(),id,answers,choices,typed,locked
try{s=JSON.parse(localStorage.emtLearn)||s}catch{}
function save(){try{localStorage.emtLearn=JSON.stringify(s)}catch{notice.textContent='Browser storage unavailable. Progress lasts until you close this page.'}}
function statsUpdate(){
let done=s.levels.filter(x=>x===2).length
count.textContent=done+' / 230 mastered'
bar.style.width=s.levels.reduce((a,b)=>a+b,0)/4.6+'%'
stats.innerHTML='<span>Learning · '+s.levels.filter(x=>x===1).length+'</span><span>Round '+(1+Math.floor(s.n/10))+' &nbsp; · &nbsp; Question '+(1+s.n%10)+' of 10</span>'
}
function flag(t){return ['bi/o-','caus/o-','hyster/o-','placent/o-','ply/o-','pyel/o-','trinch/o-','-a','-rrhhea','-scopy','-plasty'].includes(t)?'<div class=warn>Possible source error · Verify with your textbook</div>':''}
function render(){
locked=false;statsUpdate();mode.selectedIndex=s.m;side.selectedIndex=1-s.a
if(!s.q.length||s.summary){
locked=true;stats.textContent='';keys.textContent=''
panel.innerHTML='<h1>'+(s.q.length?'Round '+s.n/10+' complete':'All 230 terms mastered')+'</h1><p>'+s.hits+' correct out of '+(s.n%10||10)+' this round</p>'+s.miss.map(i=>'<div class=pair><b>'+cards[i][0]+'</b> · '+cards[i][1]+'</div>').join('')+'<br>'+(s.q.length?'<button class=primary id=next onclick="resume()">Continue studying</button>':'<button class=primary onclick="resetDeck()">Study again</button>');return}
id=s.q[0];let a=s.a,p=cards[id][1-a],correct=cards[id][a]
answers=cards.filter(c=>c[1-a]===p).map(c=>c[a])
choices=shuffle([correct,...shuffle([...new Set(cards.map(c=>c[a]).filter(x=>!answers.includes(x)))]).slice(0,3)])
typed=s.m===2||s.m===0&&s.levels[id]===1
panel.innerHTML='<div class=row><span class=label>'+(a?'Term':'Definition')+'</span><span class=tag>'+(typed?'Written':'Multiple choice')+'</span></div><h2>'+p+'</h2><div class=label>'+(typed?'Type the '+(a?'definition':'term'):'Choose the correct '+(a?'definition':'term'))+'</div>'+(typed?'<input autocomplete=off aria-label="Your answer" id=response placeholder="Your answer" spellcheck=false>':'<div class=grid>'+choices.map((x,i)=>'<button onclick="grade(choices['+i+'])"><kbd>'+(i+1)+'</kbd>'+x+'</button>').join('')+'</div>')+'<div id=feedback role=status></div><div id=actions class=row><button class=link onclick="grade(null)">Don’t know?</button>'+(typed?'<button class=primary onclick="grade(response.value)">Check answer</button>':'')+'</div>'
keys.textContent=typed?'Press Enter to check your answer':'Press 1–4 to choose an answer'
if(typed)response.focus()
}
const norm=x=>x.toLowerCase().trim().replace(/\s+/g,' ').replace(/\s*,\s*/g,',').replace(/[.]+$/,'')
function grade(x){
if(locked)return
if(x!==null&&!x.trim())return
locked=true
let ok=x!==null&&answers.some(v=>norm(v)===norm(x))
let correct=cards[id][s.a]
document.querySelectorAll('.grid button').forEach((b,i)=>{b.disabled=true;b.className=choices[i]===correct?'yes':choices[i]===x?'no':''})
if(typed)response.disabled=true
feedback.className=ok?'yes':'no'
feedback.innerHTML='<b>'+(ok?'Correct!':'Review this one')+'</b><div>'+cards[id][0]+' &nbsp; · &nbsp; '+cards[id][1]+'</div>'+flag(cards[id][0])+(answers.length>1?'<small>Also accepted — '+answers.filter(v=>v!==correct).join(' / ')+'</small>':'')
actions.innerHTML=(!ok&&typed&&x?'<button class=link onclick="overrideGrade()">I was correct</button>':'<span></span>')+'<button class=primary id=next onclick="render()">Continue</button>'
keys.textContent='Press Enter to continue'
s.q.shift();s.n++
if(ok){s.hits++;s.levels[id]++}else s.miss.push(id)
if(s.levels[id]<2)s.q.splice(ok?9:3,0,id)
s.summary=s.n%10===0;save()
let old=stats.innerHTML;statsUpdate();stats.innerHTML=old
}
function overrideGrade(){s.q.splice(s.q.indexOf(id),1);s.miss.pop();s.hits++;if(++s.levels[id]<2)s.q.splice(9,0,id);save();render()}
function resume(){s.summary=false;s.miss=[];s.hits=0;save();render()}
function apply(){s.a=1-side.selectedIndex;s.m=mode.selectedIndex;prefs.close();save();render()}
function resetDeck(){if(confirm('Clear all progress and start over?')){s={...fresh(),a:s.a,m:s.m};prefs.close();save();render()}}
function browse(){searchBox.value='';filterList();list.showModal();list.scrollTop=0}
function filterList(){results.innerHTML=cards.filter(c=>c.join(' ').toLowerCase().includes(searchBox.value.trim().toLowerCase())).map(([t,d])=>'<div class=pair><b>'+t+'</b> · '+d+flag(t)+'</div>').join('')||'No matching terms'}
document.addEventListener('keydown',e=>{
if(prefs.open||list.open||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
if(e.key==='Enter'){if(locked&&document.getElementById('next')){e.preventDefault();next.click()}else if(!locked&&typed&&e.target===response){e.preventDefault();grade(response.value)}}
else if(!locked&&!typed&&/^[1-4]$/.test(e.key))grade(choices[+e.key-1])
})
render()
