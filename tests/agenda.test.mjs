import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

function agenda() {
  const nodes=new Map();
  function element(id) {
    if(!nodes.has(id)) nodes.set(id,{innerHTML:'',addEventListener(){},setAttribute(){},removeAttribute(){}});
    return nodes.get(id);
  }
  const storage=new Map();
  const env=vm.createContext({
    document:{getElementById:element,querySelector:element,querySelectorAll:()=>[],addEventListener(){},setAttribute(){},removeAttribute(){}},
    window:{scrollTo(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    URL,AbortSignal,setTimeout:()=>0,clearTimeout:()=>{},fetch:()=>new Promise(()=>{}),
    Date:class extends Date {constructor(value='2027-01-01T22:00:00Z'){super(value)}}
  });
  const run=code=>vm.runInContext(code,env);
  for(const name of ['core','winter-places','map','plan','app']) run(readFileSync(name+'.js','utf8'));
  const base={category:'Музеи',place:'Музей',name:'Выставка',date:'2027-01-02',price3:0,price4:0};
  env.rows=[{...base,id:0,technology:true,range_start:base.date,range_end:'2027-01-10'},
    {...base,id:2,name:'Концерт',date:'2027-01-03',registration:'По записи'},
    {...base,id:5,date:null,name:'Парк'}];
  run('setRecords(rows);render()');
  return {run,html:id=>element(id).innerHTML};
}

test('one agenda, Moscow day, three weeks, filtered counts and undated events',()=>{
  const {run,html}=agenda();
  assert.equal(run('day'),33);
  assert.equal(html('nav').match(/<button/g).length,4);
  assert.equal(html('dates').match(/data-day=/g).length,21);
  run('selectDay(34)');
  assert.equal(html('dates').match(/data-day=/g).length,21);
  assert.match(html('view'),/Концерт/);
  run('fil=[1];render()');
  assert.doesNotMatch(html('view'),/Концерт/);
  assert.match(html('dates'),/3 янв, вс, вариантов 1/);
  run('fil=[];selectDay(-1)');
  assert.match(html('view'),/Парк/);
  assert.doesNotMatch(html('view'),/Выставка/);
});

test('plan, comparison and filters survive navigation with a recurring event',()=>{
  const {run,html}=agenda();
  run('fil=[1];selectDay(41);plan(0);pick(0);switchTab(3)');
  assert.equal(run('loadState().edit[0].d'),41);
  assert.match(html('view'),/10 янв/);
  run('switchTab(2)');
  assert.match(html('view'),/Концерт/);
  run('switchTab(0)');
  assert.equal(run('day'),41);
  assert.equal(run('fil[0]'),1);
  assert.equal(run('cmp[0]'),0);
  assert.match(html('dates'),/в плане 1/);
  run('byVenue=true;render()');
  assert.match(html('view'),/Выставка/);
});


test('recurring event remains visible on every public day while plan marker belongs to visit date',()=>{
 const {run,html}=agenda();
 run('selectDay(41);plan(0);selectDay(34)');
 assert.match(html('view'),/Выставка/);
 assert.match(html('dates'),/10 янв, вс, вариантов 1, в плане 1/);
 assert.match(html('dates'),/3 янв, вс, вариантов 2, в плане 0/);
 assert.match(html('view'),/В плане: 10 янв/);
 run('switchTab(3);selectDay(34)');
 assert.doesNotMatch(html('view'),/Выставка/);
 run('selectDay(41)');assert.match(html('view'),/Выставка/);
 run('switchTab(0);byVenue=true;selectDay(34)');
 assert.match(html('view'),/class="entry"/);
});

test('same event across days is grouped, without merging sessions or different venues',()=>{
 const {run,html}=agenda();
 run("setRecords([{...rows[1],id:2},{...rows[1],id:7,date:'2027-01-04'},{...rows[1],id:8,place:'Другой музей'}]);selectDay(0)");
 assert.equal(run('groupEvents(all(false)).length'),2);
 assert.equal(run('groupEvents(all(false))[0].length'),2);
 assert.match(html('view'),/class="event-group"/);
 assert.match(html('view'),/detail\(2\)/);
 assert.match(html('view'),/detail\(7\)/);
 assert.match(html('view'),/detail\(8\)/);
 run('selectDay(35)');
 assert.doesNotMatch(html('view'),/detail\(2\)/);
 assert.match(html('view'),/detail\(7\)/);
});
