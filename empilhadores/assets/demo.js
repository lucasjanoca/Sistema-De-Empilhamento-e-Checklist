/* Modo de execução do sistema.
 * O sistema abre direto, sem crachá nem senha: tudo em memória, com dados inventados; nada sai do navegador.
 * Para ligar a operação real de um cliente, troque `demo` para false e volte a carregar shared/supabase-accounts.js.
 */
(() => {
  'use strict';
  const demo = true;
  function memory(){
    const items = new Map();
    return {
      getItem:key=>items.has(key)?items.get(key):null, setItem:(key,value)=>{items.set(key,String(value));},
      removeItem:key=>{items.delete(key);}, key:index=>[...items.keys()][index]??null, get length(){return items.size;}
    };
  }
  globalThis.EmpMode = {
    demo, local:demo || location.protocol==='file:',
    storage:demo?memory():globalThis.localStorage, session:demo?memory():globalThis.sessionStorage,
    exit(){ location.reload(); }
  };
  if(!demo) return;

  const MIN=60000, now=Date.now(), DAY=24*60*MIN;
  const people=[['1001','Rafael Moura','encarregado'],['1002','Bianca Torres','empilhador'],['1003','Diego Sales','empilhador'],['1004','Carla Nunes','empilhador'],['1000','Suporte InfoTech','ti']]
    .map(([matricula,nome,role])=>({matricula,nome,role,active:true,senhaHash:'',createdAt:now-90*DAY}));
  const devices=['Empilhadeira 01','Empilhadeira 02','Empilhadeira 03','Tablet 01','Tablet 02'].map((name,i)=>({id:'demo-'+i,name,active:true,type:'tablet',locked:false,createdAt:now-60*DAY}));
  const number=(time,who)=>{const d=new Date(time),p=v=>String(v).padStart(2,'0');return `REQ-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${who.matricula}`;};
  const history=[], production=[];
  let id=1;
  const event=(time,address,action,direction,who,device,req)=>history.push({id:id++,address,action,direction,operator:who.nome,operatorMatricula:who.matricula,requestNumber:req.number,tabletName:device.name,time});
  const request=(time,who,device,open)=>{const item={id:id++,number:number(time,who),userMatricula:who.matricula,userName:who.nome,tabletName:device.name,startedAt:time,endedAt:open?null:time+7*60*MIN,status:open?'open':'closed',downCount:0,upCount:0};production.push(item);return item;};
  const spots=['01-012-1','02-034-2','04-008-1','05-021-3','07-015-2','09-002-1','11-040-2','14-019-1','A-006-2','D-011-1'];
  // Seis dias anteriores, para o gráfico semanal.
  for(let day=6;day>=1;day--) [1,2,3].forEach(p=>{
    const base=new Date(now-day*DAY);base.setHours(8,p*7,0,0);
    const req=request(base.getTime(),people[p],devices[p-1],false), amount=3+(day*2+p)%4;
    for(let i=0;i<amount;i++){
      const address=spots[(day*3+p+i)%spots.length], start=base.getTime()+(i*48+10)*MIN;
      event(start,address,'Palet desceu e foi confirmado pelo sistema','down',people[p],devices[p-1],req);req.downCount++;
      if(i%4!==3){event(start+100*MIN,address,'Palet subiu e movimentação foi concluída pelo sistema','up',people[p],devices[p-1],req);req.upCount++;}
    }
  });
  const open=[0,1,2].map(p=>request(now-(130+p*9)*MIN,people[p],devices[p],true));
  [[118,'03-018-2',1,'down'],[104,'08-027-1',2,'down'],[88,'12-005-3',0,'up'],[73,'B-014-1',1,'up'],[51,'06-031-2',2,'up'],[36,'10-009-1',0,'down'],[24,'C-003-2',1,'up']].forEach(([ago,address,p,dir])=>{
    event(now-ago*MIN,address,dir==='down'?'Palet desceu e foi confirmado pelo sistema':'Palet subiu e movimentação foi concluída pelo sistema',dir,people[p],devices[p],open[p]);
    open[p][dir==='down'?'downCount':'upCount']++;
  });
  const pallet=(address,corridor,status,ago,p,extra={})=>{
    const who=people[p], req=open[p];
    const item={id:id++,address,corridor,operator:who.nome,requestedByName:who.nome,requestedByMatricula:who.matricula,originRequestId:req.id,originRequestNumber:req.number,status,createdAt:now-ago*MIN,isPic:false,sourceType:'MANUAL',...extra};
    if(status!=='waiting'){
      item.createdAt-=9*MIN;item.loweredAt=now-ago*MIN;
      Object.assign(item,{lastHandledByName:who.nome,lastHandledByMatricula:who.matricula,lastHandledTablet:devices[p].name,lastHandledAt:item.loweredAt,lastMovementRequestNumber:req.number});
      event(item.loweredAt,address,'Palet desceu e foi confirmado pelo sistema','down',who,devices[p],req);req.downCount++;
    }
    if(status==='ready') item.unlockedAt=item.isPic?item.loweredAt:item.loweredAt+90*MIN;
    return item;
  };
  const requests=[
    pallet('01-015-2','1-2','waiting',3,1),pallet('02-008-1','1-2','waiting',12,2),pallet('04-022-3','3-4','waiting',6,1),
    pallet('07-011-1','7-8','waiting',2,0),pallet('A-009-2','A-B','waiting',5,2,{isPic:true,sourceType:'PIC'}),pallet('13-030-1','13-14','waiting',8,1),
    pallet('03-018-2','3-4','floor',62,1),pallet('08-027-1','7-8','floor',41,2),pallet('10-009-1','9-10','floor',17,0),
    pallet('05-004-1','5-6','ready',97,0),pallet('11-016-2','11-12','ready',112,2),pallet('B-002-1','A-B','ready',4,1,{isPic:true,sourceType:'PIC'})
  ];
  history.sort((a,b)=>b.time-a.time);production.sort((a,b)=>b.startedAt-a.startedAt);
  const user=people[0];
  const state={
    version:'2.0',meta:{updatedAt:now,createdAt:now-90*DAY},requests,history,productionRequests:production,registeredDevices:devices,
    auditLog:history.slice(0,60).map(h=>({id:h.id,time:h.time,action:h.action,details:`Palet ${h.address}. Requisição ${h.requestNumber}.`,category:'operacao',actorName:h.operator,actorMatricula:h.operatorMatricula,actorRole:people.find(p=>p.matricula===h.operatorMatricula).role,severity:'info'})),
    notifications:[{id:1,title:'Palet liberado',message:'05-004-1 completou 1 hora e 30 minutos e está pronto para subir.',type:'success',time:now-7*MIN,read:false,link:'operacao'}],nextNotificationId:2,
    tabletAssignments:[0,1,2].map(p=>({id:p+1,tabletName:devices[p].name,deviceId:devices[p].id,userMatricula:people[p].matricula,userName:people[p].nome,userRole:people[p].role,createdAt:now-130*MIN,loginAt:now-130*MIN,lastSeen:now,active:true,endedAt:null}))
  };
  EmpMode.storage.setItem('empilhamento_2_0_state_entrega_v2',JSON.stringify(state));
  EmpMode.storage.setItem('empilhamento_2_0_users_secure_v3',JSON.stringify(people));
  EmpMode.session.setItem('empilhamento_2_0_user_entrega_v2',JSON.stringify({matricula:user.matricula,nome:user.nome,role:user.role}));
  EmpMode.session.setItem('empilhamento_2_0_tablet_entrega_v2',JSON.stringify({id:devices[0].id,name:devices[0].name,selectedAt:now}));
  document.documentElement.classList.add('demo-mode');
  document.addEventListener('DOMContentLoaded',()=>{
    const bar=document.createElement('div');bar.className='demo-bar';
    bar.innerHTML='<span>Demonstração com dados inventados</span><nav><a href="../checklist/">Ver o Checklist</a><a class="demo-cta" target="_blank" rel="noopener noreferrer" href="https://wa.me/5515997696477?text=Ol%C3%A1%2C%20InfoTech%21%20Testei%20a%20demonstra%C3%A7%C3%A3o%20do%20Sistema%20de%20Empilhadores%20e%20quero%20algo%20parecido.">Quero algo parecido</a></nav>';
    document.body.prepend(bar);
    const out=document.getElementById('logoutButton');if(out){out.textContent='Recomeçar';out.title='Volta a demonstração ao início';}
  });
})();
