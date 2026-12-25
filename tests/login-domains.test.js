'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('shared/supabase-accounts.js','utf8');
function client(valid){
  const asked=[],store=new Map();
  const reply=(status,body)=>({ok:status<400,status,json:async()=>body});
  const ctx={sessionStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},console,Date,JSON,Number,String,Boolean,Set,Error,Math,location:{protocol:'https:'},
    fetch:async(url,opt)=>{const body=JSON.parse(opt.body);
      if(url.includes('grant_type=password')){asked.push(body.email);return body.email.endsWith(valid)?reply(200,{access_token:'t',refresh_token:'r',expires_in:3600}):reply(400,{message:'Credenciais inválidas'});}
      return reply(200,{ok:true,user:{matricula:'1001',nome:'Pessoa',role:'ti'}});}};
  ctx.globalThis=ctx;ctx.window=ctx;vm.runInNewContext(source,ctx);
  return {api:ctx.InfoTechSupabaseAccounts,asked};
}
test('conta nova entra de primeira',async()=>{const c=client('infotech-io.com.br');await c.api.login('1001','x'.repeat(8));assert.equal(c.asked.length,1);});
test('conta antiga ainda entra',async()=>{const c=client('.local');await c.api.login('1001','x'.repeat(8));assert.equal(c.asked.length,2);});
test('senha errada é recusada',async()=>{const c=client('nenhum');await assert.rejects(c.api.login('1001','x'.repeat(8)));});
