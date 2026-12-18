const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const script=fs.readFileSync('semanal.html','utf8').match(/<script>([\s\S]*)<\/script>/)[1];
const els={},data={};
class El{
 constructor(tag){this.tag=tag;this.children=[];this.events={};this.value='';this._html='';this.textContent='';this.disabled=false;this.attrs={}}
 set innerHTML(s){this._html=s;this.children=[];if(s.includes("class='cover'")){this.cover=new El('span')}if(s.includes('<b>')){this.b=new El('b')}}
 get innerHTML(){return this._html}
 get firstElementChild(){return this.children[0]}
 get options(){return this.children}
 appendChild(x){if(x.tag==='fragment')this.children.push(...x.children);else this.children.push(x);if(this.tag==='select'&&!this.value)this.value=x.value;return x}
 append(...a){a.forEach(x=>this.appendChild(x))}
 replaceChildren(...a){this.children=[];if(this.tag==='select')this.value='';this.append(...a)}
 setAttribute(k,v){this.attrs[k]=v}
 querySelector(s){return s==='.cover'?this.cover:this.b}
 addEventListener(e,fn){this.events[e]=fn}
 scrollIntoView(){}
}
function get(id){return els[id]??=new El(id==='jump'?'select':'div')}
get('paint').value='cycle';
const ctx=vm.createContext({document:{getElementById:get,createElement:t=>new El(t),createDocumentFragment:()=>new El('fragment')},localStorage:{getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=v},confirm:()=>true,console,Date,JSON});
vm.runInContext(script,ctx);
const run=s=>vm.runInContext(s,ctx);
assert.equal(run('stats(state.weeks[0],20).left'),14);
assert.equal(run('edit(state,0,0,"0")'),false);
assert.equal(run('holidays["2027-01-22"]'),'Sant Vicent Màrtir');
assert.equal(run('holidays["2027-04-05"]'),'Sant Vicent Ferrer');
assert.equal(run('holidays["2027-06-24"]'),undefined);
assert.equal(run('Object.keys(holidays).length'),28);
const rows=()=>get('calendar').children.flatMap(x=>x.children).filter(x=>x.id?.startsWith('week-'));
assert.equal(rows().length,52); assert.equal(rows()[0].children[1].disabled,true);
let button=rows()[6].children[2];
button.events.click(); assert.equal(run('state.weeks[1][6]'),1);assert.equal(run('stats(state.weeks[1],20).left'),13.5);
button.events.click(); assert.equal(run('stats(state.weeks[1],20).left'),13);
button.events.click(); assert.equal(run('stats(state.weeks[1],20).left'),14);
get('paint').value='2';button.events.click();assert.equal(run('state.weeks[1][6]'),2);
assert.equal(run('state.weeks[2][6]'),0);
get('undo').onclick();assert.equal(run('state.weeks[1][6]'),0);
get('mother17').onclick();assert.equal(run('stats(state.weeks[0],20).left'),3);assert.equal(run('stats(state.weeks[0],20).ordinary'),0);
assert.equal(run('coverage(state,10)'),'one');
get('birth').value='2026-12-18';get('birth').events.change();assert.equal(run('state.birth'),'2026-12-18');assert.equal(run('iso(day(state.birth)+42)'),'2027-01-29');
assert.equal(run('state.weeks[0][16]'),2);
get('scenarioName').value='Prueba';get('save').onclick();assert.equal(run('saved.length'),1);
get('reset').onclick();assert.equal(run('stats(state.weeks[0],20).left'),14);
get('savedList').children[0].children[0].events.click();assert.equal(run('stats(state.weeks[0],20).left'),3);
assert.equal(run('stats(Array(52).fill(2),20).left'),-32);
assert.equal(run('stats(state.weeks[0],19).reserve'),2);
assert.equal(run('csv(state).split("\\n").length'),53);
assert.match(run('csv(state)'),/Sant Vicent Màrtir/);
assert.equal(run('validDate("2027-02-29")'),false);
assert.equal(run('validDate("2028-02-29")'),true);
assert.equal(JSON.parse(data['papaplanner-weekly-v1']).saved.length,1);
console.log('PASS: 52 rows, mandatory lock, holiday dates, half/full/cycle, separate jobs, undo, quick fill, birth shift, save/load, reset, balances, CSV, date validation, persistence');
