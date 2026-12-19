import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createQuotation,quotationReducer as act} from './state.ts';

const initial=()=>createQuotation({},'2026-12-19');
const consistent=s=>{assert.ok(s.draft.plans.length>=1);assert.ok(s.activePlan>=0&&s.activePlan<s.draft.plans.length);for(const row of s.draft.rows)assert.equal(row.length,s.draft.plans.length+1)};

test('add and duplicate keep comparison values associated with each plan',()=>{
 let s=initial();s=act(s,{type:'fieldEdited',row:0,column:2,value:'Eco-specific'});
 s=act(s,{type:'planDuplicated',index:1});
 assert.equal(s.draft.rows[0][4],'Eco-specific');assert.equal(s.draft.plans[3].name,'Eco copy');assert.equal(s.activePlan,3);consistent(s);
 s=act(s,{type:'planAdded'});assert.equal(s.draft.rows[0][5],'');assert.equal(s.activePlan,4);consistent(s);
});
test('delete plan and undo restore exactly its values and selection',()=>{
 const before=act(initial(),{type:'planSelected',index:1});
 let s=act(before,{type:'planRemoved',index:1});
 assert.deepEqual(s.draft.rows[0],['360° sprinkler guarantee','20 years','3 months']);consistent(s);
 s=act(s,{type:'undoRequested'});assert.deepEqual(s,before);consistent(s);
});
test('last plan cannot be removed and invalid commands are harmless',()=>{
 let s=initial();s=act(s,{type:'planRemoved',index:2});s=act(s,{type:'planRemoved',index:1});
 assert.equal(act(s,{type:'planRemoved',index:0}),s);
 for(const a of [{type:'planRemoved',index:-1},{type:'planSelected',index:9},{type:'planDuplicated',index:99},{type:'fieldEdited',row:0,column:7,value:'bad'},{type:'termMoved',index:0,direction:-1}])assert.equal(act(s,a),s);
 consistent(s);
});
test('reset clears deletion history and cannot resurrect an older quote',()=>{
 let s=act(initial(),{type:'planEdited',index:0,field:'name',value:'Old quote'});
 s=act(s,{type:'planRemoved',index:1});
 s=act(s,{type:'reset',date:'2026-12-20'});
 assert.equal(s.undo,null);assert.equal(s.draft.date,'2026-12-20');assert.equal(s.draft.plans[0].name,'Premium');
 assert.equal(act(s,{type:'undoRequested'}),s);
});
test('editing after deletion invalidates stale undo rather than erasing newer work',()=>{
 for(const edit of [{type:'planEdited',index:0,field:'name',value:'New edit'},{type:'fieldEdited',row:0,column:1,value:'New value'},{type:'planAdded'},{type:'planDuplicated',index:0},{type:'fieldAdded'}]){
  let s=act(initial(),{type:'planRemoved',index:1});s=act(s,edit);
  assert.equal(s.undo,null);assert.equal(act(s,{type:'undoRequested'}),s);consistent(s);
 }
});
test('field removal can be undone without replacing unrelated customer edits',()=>{
 const before=initial();let s=act(before,{type:'fieldRemoved',index:2});
 s=act(s,{type:'customerEdited',field:'name',value:'Current customer'});
 s=act(s,{type:'panelsEdited',value:'12'});
 s=act(s,{type:'undoRequested'});
 assert.deepEqual(s.draft.rows,before.draft.rows);assert.equal(s.draft.customer.name,'Current customer');assert.equal(s.draft.panels,'12');
});
test('new deletion replaces the previous undo and dismissing removes it',()=>{
 let s=act(initial(),{type:'fieldRemoved',index:0});
 const beforeSecond=s.draft.rows;
 s=act(s,{type:'fieldRemoved',index:0});s=act(s,{type:'undoRequested'});assert.deepEqual(s.draft.rows,beforeSecond);
 s=act(s,{type:'planRemoved',index:0});s=act(s,{type:'undoDismissed'});assert.equal(s.undo,null);
});
test('terms edit, move, delete and add preserve order',()=>{
 let s=initial();s=act(s,{type:'termEdited',index:0,value:'First'});
 s=act(s,{type:'termMoved',index:0,direction:1});assert.equal(s.draft.terms[1],'First');
 s=act(s,{type:'termRemoved',index:1});assert.ok(!s.draft.terms.includes('First'));
 s=act(s,{type:'termAdded'});assert.equal(s.draft.terms.at(-1),'');
});
test('existing draft format round-trips without changing valid saved values',()=>{
 let s=initial();s=act(s,{type:'planDuplicated',index:2});s=act(s,{type:'fieldAdded'});
 const restored=createQuotation(JSON.parse(JSON.stringify(s.draft)));
 assert.deepEqual(restored.draft,s.draft);assert.equal(restored.undo,null);consistent(restored);
});
test('malformed saved values are normalized to safe aligned state',()=>{
 for(const value of [null,[],{plans:[]},{plans:{}},{plans:[null],rows:[['name',null,'extra'],null],terms:[false,'valid'],customer:{name:3}}]){
  const s=createQuotation(value);consistent(s);assert.equal(typeof s.draft.customer.name,'string');assert.ok(s.draft.terms.every(t=>typeof t==='string'));
 }
});
test('separate quotations own their defaults and reducer never mutates its input',()=>{
 const a=initial(),b=initial();a.draft.rows[0][1]='changed';assert.equal(b.draft.rows[0][1],'20 years');
 const s=initial(),snapshot=JSON.stringify(s);
 for(const action of [{type:'planRemoved',index:0},{type:'planDuplicated',index:1},{type:'fieldAdded'},{type:'termMoved',index:1,direction:-1}])act(s,action);
 assert.equal(JSON.stringify(s),snapshot);
});
