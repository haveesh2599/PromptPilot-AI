import test from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/optimize.js'
import {defaults,template,score} from '../src/core.js'
const input={...defaults,prompt:'ನನಗೆ ಸಹಾಯ ಮಾಡಿ'}
async function call(body=input,method='POST'){
 const res={setHeader(){},status(n){this.code=n;return this},json(data){this.data=data}}
 await handler({body,method,headers:{'content-type':'application/json'}},res)
 return res
}
test('rejects invalid input and GET',async()=>{
 for(const prompt of [' ',null,'a'.repeat(3001)])assert.equal((await call({...input,prompt})).code,400)
 assert.equal((await call({...input,target:'bad'})).code,400)
 assert.equal((await call(input,'GET')).code,405)
})
test('handles missing key',async()=>{
 delete process.env.SARVAM_API_KEY
 assert.equal((await call()).code,503)
})
test('passes multilingual input and returns only the prompt',async t=>{
 process.env.SARVAM_API_KEY='test-key'
 t.mock.method(globalThis,'fetch',async(url,req)=>{
  assert.equal(req.headers['api-subscription-key'],'test-key')
  assert.equal(JSON.parse(req.body).messages[1].content,input.prompt)
  return Response.json({choices:[{message:{content:' Improved '}}]})
 })
 assert.deepEqual((await call()).data,{result:'Improved'})
})
test('handles throttling, truncated, and malformed responses',async t=>{
 process.env.SARVAM_API_KEY='test-key'
 let r=new Response('',{status:429})
 t.mock.method(globalThis,'fetch',async()=>r)
 assert.equal((await call()).code,429)
 r=Response.json({choices:[{finish_reason:'length',message:{content:'partial'}}]})
 assert.equal((await call()).code,502)
 for(const payload of [null,{},[],{choices:{}},{choices:[null]},{choices:[{}]},{choices:[{message:{content:42}}]},{choices:[{message:{content:'  '}}]}]){
  r=Response.json(payload)
  const res=await call()
  assert.equal(res.code,502,JSON.stringify(payload))
  assert.match(res.data.error,/invalid response|Incomplete reply/i)
 }
 r=new Response('not-json',{status:200,headers:{'Content-Type':'application/json'}})
 assert.equal((await call()).code,502)
})
test('templates preserve original and scoring uses four signals',()=>{
 assert.ok(template(input).includes(input.prompt))
 assert.equal(score('Build 3 examples for students').value,100)
 assert.equal(score('').value,0)
})
