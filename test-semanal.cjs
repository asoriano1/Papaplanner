const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const script=fs.readFileSync('semanal.html','utf8').match(/<script>([\s\S]*)<\/script>/)[1];
const els={},data={};
class El{
 constructor(tag){this.tag=tag;this.children=[];this.events={};this.value='';this._html='';this.textContent='';this.disabled=false;this.attrs={}}
 set id(v){this._id=v;els[v]=this}get id(){return this._id}
 set innerHTML(s){for(const m of s.matchAll(/id='([^']+)'/g))els[m[1]]=new El('div');if(s.includes('lact-detail'))this.detail=new El('span');this._html=s;this.children=[];if(s.includes("class='cover'")){this.cover=new El('span')}if(s.includes('<b>')){this.b=new El('b')}}
 get innerHTML(){return this._html}
 get firstElementChild(){return this.children[0]}
 get options(){return this.children}
 appendChild(x){if(x.tag==='fragment')this.children.push(...x.children);else this.children.push(x);if(this.tag==='select'&&!this.value)this.value=x.value;return x}
 append(...a){a.forEach(x=>this.appendChild(x))}
 replaceChildren(...a){this.children=[];if(this.tag==='select')this.value='';this.append(...a)}
 setAttribute(k,v){this.attrs[k]=v}
 querySelector(s){return s==='.cover'?this.cover:s==='.lact-detail'?this.detail:this.b}
 addEventListener(e,fn){this.events[e]=fn}
 scrollIntoView(){}
}
function get(id){return els[id]??=new El(id==='jump'?'select':'div')}
get('paint').value='cycle';
const ctx=vm.createContext({document:{getElementById:get,createElement:t=>new El(t),createDocumentFragment:()=>new El('fragment')},localStorage:{getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=v},confirm:()=>true,console,Date,JSON});

vm.runInContext(script,ctx);
const run=s=>vm.runInContext(s,ctx);
assert.equal(run('stats(state.weeks[0],20).left'),0);
get('birth').value='2026-12-06';get('birth').events.change();
assert.equal(run('lactPlans[0].days.length'),11);
assert.match(get('lact-result-0').textContent,/11 días laborables/);
assert.match(get('week-20').children[1].className,/lact-week/);
get('lex0').value='2027-08-01..2027-08-31';get('lex0').events.change();
assert.equal(run('lactPlans[0].days.length'),9);
get('mother17').onclick();assert.equal(run('stats(state.weeks[0],20).left'),3);assert.ok(run('lactPlans[0].days.length')>9);
get('motherAll').onclick();assert.equal(run('lactPlans[0].days.length'),9);
get('lmode0').value='manual';get('lmode0').events.change();
get('lmanual0').value='15';get('lmanual0').events.change();
assert.equal(run('lactPlans[0].days.length'),15);
get('lmode1').value='auto';get('lmode1').events.change();
assert.ok(run('lactPlans[1].days.length')>0);
assert.equal(run('lactPlans[2].days.length'),0);
get('week-6').children[2].events.click();
assert.equal(run('state.weeks[1][6]'),1);
assert.ok(run('lactPlans[1].days.length')>0);
get('scenarioName').value='Prueba';get('save').onclick();
assert.equal(JSON.parse(data['papaplanner-weekly-v1']).saved[0].state.lact[0].manual,15);
assert.match(run('csv(state)'),/Lactancia ella/);
console.log('PASS mock DOM: default mother, controls, dates, lactation row, vacation exclusion, independent modes, weekly edit, persistence, CSV.');
