import test from 'node:test';
import assert from 'node:assert/strict';
import { kioskSession, kioskPaymentAvailable } from '../storefront/kiosk-session.js';
import { scopeIds } from '../storefront/fulfillment-service.js';

function newBrowser() {
 const values = new Map();
 return {sessionStorage:{getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)}};
}

test('kiosk identity survives payment return and does not switch to another station',()=>{
 const browser=newBrowser(),site='https://shop.example/';
 const first=kioskSession(site+'?screen=kiosk&device_id=401&shop_id=146#choose',browser,scopeIds);
 assert.equal(first.scope,'device_id=401&shop_id=146');
 const restored=kioskSession(site+'#payment?order=one',browser,scopeIds);
 assert.equal(restored.scope,first.scope);
 assert.equal(new URL(restored.url).hash,'#payment?order=one');
 assert.equal(kioskSession(site+'?screen=kiosk&device_id=402&shop_id=147',browser,scopeIds).scope,first.scope);
 assert.equal(kioskSession(site+'#payment?order=one',newBrowser(),scopeIds).active,false);
});

test('only configured live checkout or explicit isolated simulation enables kiosk payment',()=>{
 for(const provider of ['airwallex','stripe']){
  assert.equal(kioskPaymentAvailable({provider,mode:'live',available:true},false),true);
  assert.equal(kioskPaymentAvailable({provider,mode:'test',available:true},false),false);
 }
 const free={provider:'free',mode:'test',available:true,zero_price_test:true};
 assert.equal(kioskPaymentAvailable(free,true),true);
 assert.equal(kioskPaymentAvailable(free,false),false);
 assert.equal(kioskPaymentAvailable({...free,localMock:true},true),false);
});
