import test from 'node:test'
import assert from 'node:assert/strict'
import {validate} from '../api/workflow.js'
test('Only evidence fields are accepted, never a client identity or role',()=>{
 const input={reference:'A',count:'3',observed:'2025-09-02',evidence:'Example'}
 assert.deepEqual(validate('submit',{...input,duty:'approver',actor:'another user',org:'different'}),input)
 for(const bad of [{observed:'2025-02-31'},{count:'-3'},{count:'1.25'},{reference:' '},{evidence:''}])
  assert.throws(()=>validate('submit',{...input,...bad}))
})
test('Require reasons for both positive and negative transitions',()=>{
 for(const key of ['verify','return','approve','reject','unknown'])assert.throws(()=>validate(key,{}))
})
