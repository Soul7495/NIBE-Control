import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

function fixture({ventilation=false,hide=false,unavailable=false,evcc=false}={}){
 const classes=new Map();vm.runInNewContext(readFileSync(new URL('../dist/nibe-control.js',import.meta.url),'utf8'),{
  HTMLElement:class{},window:{},Intl,setTimeout,clearTimeout,
  customElements:{get:name=>classes.get(name),define:(name,value)=>classes.set(name,value)}
 });
 const card=new (classes.get('nibe-control-card'))(),nav={hidden:true},hint={hidden:false},vent={hidden:true},tabs=[{hidden:true},{hidden:true}];
 const buttons=['heatpump','ventilation'].map(plant=>({dataset:{plant},setAttribute(key,value){this[key]=value;}}));
 card.shadowRoot={querySelector:s=>s==='nav'?nav:hint,getElementById:()=>vent,
  querySelectorAll:s=>s==='[data-plant]'?buttons:s==='.tab'?tabs:[]};
 card.config={feature_visibility:{ventilation:hide?'hide':'auto'}};card.mapping={};card.registry=[];card._hass={states:{}};
 if(ventilation){card.mapping.ventilationSupply='sensor.fan';card._hass.states['sensor.fan']={state:unavailable?'unavailable':'40'};}
 if(evcc){card.mapping.evccEnabled='binary_sensor.evcc';card._hass.states['binary_sensor.evcc']={state:'on'};}
 return {card,nav,hint,vent,tabs,buttons};
}
test('heatpump-only dashboard immediately opens the heatpump details and hides the choice hint',()=>{
 const f=fixture();f.card.initializePlantView();
 assert.equal(f.card.selectedPlant,'heatpump');assert.equal(f.nav.hidden,false);
 assert.equal(f.hint.hidden,true);assert.ok(f.tabs.every(t=>!t.hidden));
 assert.equal(f.buttons[0]['aria-pressed'],'true');assert.equal(f.vent.hidden,true);
});
test('EVCC is an energy area, not another plant requiring a selection',()=>{
 const {card}=fixture({evcc:true});card.initializePlantView();assert.equal(card.selectedPlant,'heatpump');
});
test('heatpump and visible ventilation retain the explicit plant selection screen',()=>{
 const f=fixture({ventilation:true});f.card.initializePlantView();
 assert.equal(f.card.selectedPlant,undefined);assert.equal(f.nav.hidden,true);assert.equal(f.hint.hidden,false);
 assert.ok(f.tabs.every(t=>t.hidden));
});
test('manually hidden ventilation leaves one visible plant which opens immediately',()=>{
 const f=fixture({ventilation:true,hide:true});f.card.initializePlantView();assert.equal(f.card.selectedPlant,'heatpump');
});
test('an installed but unavailable ventilation system still counts as a second plant',()=>{
 const {card}=fixture({ventilation:true,unavailable:true});card.initializePlantView();assert.equal(card.selectedPlant,undefined);
});
test('reinitializing the view preserves an existing plant selection',()=>{
 const f=fixture({ventilation:true});f.card.selectPlant('ventilation');f.card.initializePlantView();
 assert.equal(f.card.selectedPlant,'ventilation');assert.equal(f.buttons[1]['aria-pressed'],'true');assert.equal(f.vent.hidden,false);
});
