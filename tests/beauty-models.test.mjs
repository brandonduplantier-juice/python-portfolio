import {test} from 'node:test';import assert from 'node:assert/strict';
import {validateCatalog,previewState} from '../studio/beauty-models.mjs';
test('fictional catalog rejects missing and invalid numeric values',()=>{
 assert.equal(validateCatalog({sku:'DEMO',price:'18.50',stock:'0'}).valid,true);
 for(const value of ['',null,'NaN','-1','1.5'])assert.equal(validateCatalog({sku:'DEMO',price:'1',stock:value}).valid,false);
 for(const value of ['',null,'Infinity','-1'])assert.equal(validateCatalog({sku:'DEMO',price:value,stock:'2'}).valid,false);
 assert.equal(validateCatalog({sku:' ',price:'0',stock:'2'}).valid,false);
});
test('independent colour state rejects unsafe values',()=>{assert.deepEqual(previewState('#AC5D7C','70'),{colour:'#ac5d7c',intensity:70});for(const value of [-1,101,Infinity])assert.throws(()=>previewState('#ac5d7c',value));assert.throws(()=>previewState('red;url(x)',50));});
