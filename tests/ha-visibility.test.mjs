import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {settingSnapshot,featureVisibility} from '../src/settings.js';

function components(){
 const classes=new Map();
 vm.runInNewContext(readFileSync(new URL('../dist/nibe-control.js',import.meta.url),'utf8'),{
  HTMLElement:class{},window:{},Intl,setTimeout,clearTimeout,
  customElements:{get:name=>classes.get(name),define:(name,value)=>classes.set(name,value)}
 });
 return {Strategy:classes.get('ll-strategy-dashboard-nibe-control'),Card:classes.get('nibe-control-card')};
}
const settings={type:'custom:nibe-control',profile:'auto',config_entry_id:'installation',mappings:{room:'sensor.room'},visibility:{water:'auto',ventilation:'hide',evcc:'auto'},setup_complete:true};

test('generated panel card reserves visibility for HA conditions, preserving existing strategy settings',async()=>{
 const {Strategy}=components();const original=JSON.stringify(settings);
 const dashboard=await Strategy.generate(settings);
 const card=dashboard.views[0].cards[0];
 // HA 2026.12 treats a visibility mapping as one condition. A feature map
 // has no entity/condition, remains unknown, and hides hui-card entirely.
 assert.equal(Object.hasOwn(card,'visibility'),false,'feature settings must never become native HA visibility conditions');
 assert.equal(JSON.stringify(card.feature_visibility),JSON.stringify(settings.visibility));
 assert.equal(card.config_entry_id,settings.config_entry_id);
 assert.equal(JSON.stringify(card.mappings),JSON.stringify(settings.mappings));
 assert.equal(card.setup_complete,true);assert.equal(dashboard.views[0].type,'panel');
 assert.equal(JSON.stringify(settings),original);
});

test('new dashboards also omit native visibility instead of supplying an empty condition mapping',async()=>{
 const {Strategy}=components();const card=(await Strategy.generate({})).views[0].cards[0];
 assert.equal(Object.hasOwn(card,'visibility'),false);
 assert.equal(JSON.stringify(card.feature_visibility),'{}');
});

test('generated feature preferences still control only optional NIBE areas',async()=>{
 const {Strategy,Card}=components();const card=new Card();
 card.config=(await Strategy.generate(settings)).views[0].cards[0];
 card.mapping={hotWaterTop:'sensor.water',ventilationSupply:'sensor.fan',evccEnabled:'binary_sensor.evcc'};
 card.registry=[];card._hass={states:{'sensor.water':{state:'45'},'sensor.fan':{state:'40'},'binary_sensor.evcc':{state:'on'}}};
 assert.equal(card.feature('water').visible,true);
 assert.equal(card.feature('ventilation').visible,false);
 assert.equal(card.feature('ventilation').label,'Manuell ausgeblendet');
 assert.equal(card.feature('evcc').visible,true);
});

test('settings conflict checks compare strategy preferences with generated card preferences',async()=>{
 const {Strategy}=components();const card=(await Strategy.generate(settings)).views[0].cards[0];
 assert.equal(settingSnapshot(card),settingSnapshot({strategy:settings}));
 const withNativeConditions={...card,visibility:[{condition:'user',users:['local-user']}]};
 assert.equal(settingSnapshot(withNativeConditions),settingSnapshot(card));
});

test('native card conditions are never interpreted as optional feature preferences',()=>{
 const native=[{condition:'user',users:['local-user']}];
 assert.deepEqual(featureVisibility({visibility:native}),{});
 assert.deepEqual(featureVisibility({visibility:native,feature_visibility:{evcc:'hide'}}),{evcc:'hide'});
 assert.deepEqual(featureVisibility({visibility:settings.visibility}),settings.visibility);
});

test('card configuration retains native conditions without mutating HA configuration',()=>{
 const {Card}=components();const card=new Card();card.shadowRoot={};
 const config={profile:'auto',visibility:[{condition:'user',users:['local-user']}],feature_visibility:{ventilation:'hide'}};
 const original=JSON.stringify(config);card.setConfig(config);
 assert.equal(JSON.stringify(config),original);
 assert.equal(card.config.visibility,config.visibility);
 assert.equal(card.settingsBaseline,settingSnapshot({profile:'auto',visibility:{ventilation:'hide'}}));
});
