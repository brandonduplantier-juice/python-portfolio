import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resourceGate,publicationGate} from '../studio/intelligence-models.mjs';
test('resource admission refuses missing authority, dependencies and capacity',()=>{
  const input={available:10,requested:6,dependency:true,permission:true};
  assert.equal(resourceGate(input).state,'eligible');
  for(const override of [{permission:false},{dependency:false},{requested:11}])assert.equal(resourceGate({...input,...override}).state,'held');
  assert.equal(resourceGate({...input,requested:10}).state,'eligible');
  assert.throws(()=>resourceGate({...input,available:null}),RangeError);
});
test('private and invalidated claims override an old approval',()=>{
  const input={evidence:true,approval:true,privateRecord:false,outdated:false};
  assert.equal(publicationGate(input).state,'proposal');
  assert.equal(publicationGate({...input,privateRecord:true}).state,'private');
  assert.equal(publicationGate({...input,outdated:true}).state,'held');
  assert.equal(publicationGate({...input,evidence:false}).state,'candidate');
  assert.equal(publicationGate({...input,approval:false}).state,'review');
});
