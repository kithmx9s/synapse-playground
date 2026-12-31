'use strict';
const $=id=>document.getElementById(id), val=id=>$(id).value, put=(id,v)=>$(id).textContent=v;
const fmt=v=>v==null?'—':Math.abs(v)>999? v.toExponential(2):v.toFixed(4);
const cfg=()=>({batch:+val('batch'),opt:val('opt'),lr:+val('lr'),l2:+val('l2')});
let data,net,ds,custom,cols,widths=[8,4],historyRows=[],timer,focus=null,pos=[.5,.5],dots=[],limits,filename='';
function pause(state='Paused'){
  clearTimeout(timer);timer=null;put('play','▶　Train');put('state',state);
}
function fail(e){
  pause('Check settings');$('error').hidden=false;put('error',e.message);
  net=null;
  for(const id of ['play','step','pin','csv'])$(id).disabled=true;
  for(const id of ['net','plot','map'])$(id).getContext('2d').clearRect(0,0,$(id).width,$(id).height);
  for(const id of ['stats','params','counts','axes','best','probe','hover','lo','hi'])put(id,'');
}
function load(){
  const fromFile=val('source')==='Custom CSV';
  $('custom').hidden=!fromFile;$('noiseBox').hidden=fromFile;
  data=fromFile?custom:sample(val('source'),+val('noise'));
  $('target').replaceChildren(...data.headers.map((h,i)=>new Option(h,i)));
  $('target').selectedIndex=data.headers.length-1;$('task').value=data.task;
  features();
}
function features(){
  $('checks').replaceChildren();
  data.headers.forEach((h,i)=>{
    if(i===+val('target'))return;
    const l=document.createElement('label'),b=document.createElement('input');
    b.type='checkbox';b.checked=!/^(id|index)$/i.test(h);b.value=i;b.onchange=reset;
    l.append(b,document.createTextNode(h));$('checks').append(l);
  });
  reset();
}
function sizes(){
  $('widths').replaceChildren();
  widths.forEach((w,i)=>{
    const label=document.createElement('label'),s=document.createElement('select');
    label.textContent='H'+(i+1);
    for(const k of [1,2,3,4,5,6,7,8,10,12,16,24,32,48,64])s.add(new Option(k,k));
    s.value=w;s.onchange=()=>{widths[i]=+s.value;reset()};
    label.append(s);$('widths').append(label);
  });
  $('plus').disabled=widths.length>=4;$('minus').disabled=widths.length<=1;
}
function reset(){
  pause('Ready');historyRows=[];focus=null;pos=[.5,.5];put('epoch',0);
  $('error').hidden=true;
  put('ratio',val('split')+'%');put('noiseValue',val('noise'));
  put('summary',(data===custom?filename+' · ':'')+data.rows.length+' rows');
  cols=[...$('checks').querySelectorAll('input:checked')].map(b=>+b.value);
  try{
    ds=prepare(data,cols,+val('target'),val('split')/100,val('task')==='Binary');
    net=new Network([ds.names.length,...widths,1],val('act'),ds.binary);
    put('params',net.layers.reduce((a,l)=>a+l.w.length,0).toLocaleString()+' parameters');
    put('mode',val('task'));put('counts',ds.train.length+' training · '+ds.valid.length+' validation');
    put('lossName',ds.binary?'Log loss':'MSE');
    limits=[0,1].map(i=>{
      const x=ds.train.map(d=>d.x[i]??0);
      return [Math.min(...x),Math.max(...x)];
    });
    put('axes','Horizontal · '+ds.names[0]+(ds.names.length>1?'   /   Vertical · '+ds.names[1]:'')+(ds.names.length>2?' · Other inputs fixed at one training row.':''));
    $('play').disabled=$('step').disabled=false;measure();draw();
  }catch(e){fail(e)}
}
function measure(){
  const t=net.score(ds.train,ds.sd),v=net.score(ds.valid,ds.sd);
  if(!Number.isFinite(t.loss+v.loss+t.mae+v.mae)||t.loss>1e25)throw Error('Training diverged. Lower the learning rate and reset.');
  historyRows.push({epoch:historyRows.length,training:t.loss,validation:v.loss,...(ds.binary?{accuracy:v.accuracy}:{rmse:v.rmse,mae:v.mae,r2:v.r2}),...cfg()});
}
function tick(running){
  try{
    const limit=+val('limit');
    if(!Number.isInteger(limit)||limit<1||limit>2000){pause('Set limit 1–2000');return}
    if(historyRows.length<=limit){
      net.epoch(ds.train,cfg());measure();draw()
    }
    if(historyRows.length>limit)pause('Complete');
    else if(running)timer=setTimeout(()=>tick(true),65);
    else pause();
  }catch(e){fail(e)}
}
const color=k=>getComputedStyle(document.body).getPropertyValue('--'+k).trim();
function canvas(id){
  const c=$(id),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
  ctx.font='17px system-ui';ctx.fillStyle=color('muted');return ctx;
}
function point(a,b){
  const x=ds.train[0].x.slice();
  [a,1-b].forEach((v,i)=>{if(i<x.length)x[i]=limits[i][0]+v*(limits[i][1]-limits[i][0])});
  return x;
}
function map(){
  const ctx=canvas('map'),N=36,values=[];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)values.push(net.forward(point((i+.5)/N,(j+.5)/N))*ds.sd+ds.mu);
  const low=ds.binary?0:Math.min(...values),high=ds.binary?1:Math.max(...values);
  values.forEach((v,i)=>{
    const p=2*(v-low)/(high-low||1)-1;
    const c=p<0?[236,118,56]:[44,101,218];
    ctx.fillStyle='rgb('+c.map((q,k)=>Math.round([253,248,239][k]*(1-Math.abs(p))+q*Math.abs(p))).join(',')+')';
    ctx.fillRect((i%N)*10,Math.floor(i/N)*10,10,10);
  });
  put('lo',fmt(low));put('hi',fmt(high));
  const [a,b]=pos;ctx.beginPath();ctx.arc(a*360,b*360,6,0,Math.PI*2);
  ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#202038';ctx.fill();
  put('probe','At cursor · '+fmt(net.forward(point(a,b))*ds.sd+ds.mu)+(ds.binary?' probability of class 1':' predicted'));
}
function network(){
  const ctx=canvas('net'),dims=net.dims;
  const input=point(...pos);net.forward(input);
  const activations=[input,...net.layers.map(l=>l.a)];
  dots=dims.map((n,k)=>Array.from({length:Math.min(n,14)},(_,i)=>({
    x:85+790*k/(dims.length-1),y:224+(i-(Math.min(n,14)-1)/2)*Math.min(55,338/Math.max(1,Math.min(n,14)-1)),i,k
  })));
  for(let k=1;k<dims.length;k++){
    const layer=net.layers[k-1];
    for(const a of dots[k-1])for(const b of dots[k]){
      const w=layer.w[b.i*(layer.n+1)+a.i];
      const selected=focus===null||[a,b].some(p=>p.k===focus.k&&p.i===focus.i);
      ctx.strokeStyle=w>=0?'#357de2':'#ef8040';ctx.globalAlpha=selected?Math.min(.87,.19+Math.abs(w)*.65):.035;
      ctx.lineWidth=.65+Math.min(5,Math.abs(w)*3.7);ctx.beginPath();ctx.moveTo(a.x,a.y);
      const mid=(a.x+b.x)/2;ctx.bezierCurveTo(mid,a.y,mid,b.y,b.x,b.y);ctx.stroke();
    }
  }
  ctx.globalAlpha=1;ctx.textAlign='center';
  dots.forEach((list,k)=>{
    const name=k===0?'Inputs':k===dims.length-1?'Output':'Hidden '+k;
    ctx.fillStyle=color('ink');ctx.fillText(name+' · '+dims[k],list[0].x,26);
    if(dims[k]>14)ctx.fillText('First 14',list[0].x,424);
    list.forEach(p=>{
      const a=activations[k][p.i];ctx.beginPath();ctx.arc(p.x,p.y,list.length>9?9:14,0,2*Math.PI);
      ctx.fillStyle=color('card');ctx.fill();ctx.globalAlpha=Math.min(1,.15+Math.abs(a)*.65);
      ctx.fillStyle=a>=0?'#367ae7':'#f38545';ctx.fill();ctx.globalAlpha=1;
      ctx.strokeStyle=focus&&focus.i===p.i&&focus.k===k?color('ink'):color('card');ctx.lineWidth=3;ctx.stroke();
    });
  });
  put('hover',focus?(focus.k?'Layer '+focus.k+' · unit '+(focus.i+1):ds.names[focus.i])+' · activation '+fmt(activations[focus.k][focus.i])+' · click blank space to clear':'Select a neuron to isolate connections. Wide layers show the first 14 units.');
}
function plot(){
  const c=canvas('plot'),rows=historyRows,end=rows.length-1;
  const max=Math.max(1e-9,...rows.flatMap(d=>[d.training,d.validation]))*1.04;
  c.font='16px monospace';c.textAlign='right';
  for(let i=0;i<=4;i++){
    const y=16+52*i;c.fillStyle=color('muted');c.fillText((max*(4-i)/4).toPrecision(3),94,y+5);
    c.strokeStyle=color('line');c.lineWidth=1;c.beginPath();c.moveTo(105,y);c.lineTo(845,y);c.stroke();
  }
  c.textAlign='left';c.fillText('0',103,251);c.textAlign='right';c.fillText('Epoch '+end,846,251);
  for(const key of ['training','validation']){
    c.beginPath();c.strokeStyle=c.fillStyle=key==='training'?color('accent'):'#ee8040';c.lineWidth=3;
    rows.forEach((d,i)=>{const x=105+740*i/(end||1),y=224-208*d[key]/max;c.lineTo(x,y);if(i===end)c.fillRect(x-4,y-4,8,8)});
    c.stroke();
  }
}
function draw(){
  if(!net)return;
  const cur=historyRows.at(-1),best=historyRows.reduce((a,b)=>a.validation<b.validation?a:b);
  put('epoch',cur.epoch);put('best','Best validation loss '+fmt(best.validation)+' at epoch '+best.epoch+' · Epoch 0 is before training.');
  $('csv').disabled=$('pin').disabled=false;
  const scores=ds.binary?{'Log loss':cur.validation,Accuracy:(cur.accuracy*100).toFixed(1)+'%'}:{RMSE:cur.rmse,MAE:cur.mae,MSE:cur.validation,'R²':cur.r2};
  $('stats').replaceChildren();
  for(const [k,v] of Object.entries(scores)){
    const box=document.createElement('div'),num=document.createElement('strong');
    box.textContent=k;num.textContent=typeof v==='string'?v:fmt(v);box.append(num);$('stats').append(box);
  }
  map();network();plot();
}
$('play').onclick=()=>{if(timer)pause();else{put('state','Training');put('play','Ⅱ　Pause');tick(true)}};
$('reset').onclick=reset;$('step').onclick=()=>{pause();tick(false)};
$('source').onchange=load;$('target').onchange=features;
for(const k of ['task','act','opt','split','l2'])$(k).onchange=reset;
$('noise').onchange=()=>{data=sample(val('source'),+val('noise'));reset()};
$('plus').onclick=()=>{widths.push(4);sizes();reset()};$('minus').onclick=()=>{widths.pop();sizes();reset()};
$('theme').onclick=()=>{document.body.classList.toggle('dark');draw()};
$('guide').onclick=()=>$('help').showModal();$('close').onclick=()=>$('help').close();
$('upload').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  pause();
  try{
    if(file.size>5000000)throw Error('Use a CSV sample under 5 MB.');
    custom=parseCSV(await file.text());filename=file.name;$('local').disabled=false;$('source').value='Custom CSV';load();
  }catch(err){alert(err.message)}
  e.target.value='';
};
function coordinates(e){const b=e.currentTarget.getBoundingClientRect();return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]}
$('map').onpointermove=e=>{if(net){pos=coordinates(e);map();network()}};
$('net').onclick=e=>{if(net){const [x,y]=coordinates(e);focus=dots.flat().find(p=>Math.hypot(x*960-p.x,y*430-p.y)<16)||null;network()}};
$('pin').onclick=()=>{
  const r=historyRows.at(-1),p=document.createElement('p');
  const varied=historyRows.slice(1).some(x=>x.lr!==r.lr||x.batch!==r.batch);
  p.textContent=[data===custom?filename:val('source')+' noise '+val('noise'),val('task'),data.headers[+val('target')],cols.map(i=>data.headers[i]).join(', '),val('split')+'%',net.dims.join('→'),val('act'),r.opt,'η '+r.lr,'batch '+r.batch,varied?'mixed schedule':'','L2 '+r.l2,'epoch '+r.epoch,ds.binary?'accuracy '+fmt(r.accuracy):'RMSE '+fmt(r.rmse),'loss '+fmt(r.validation)].filter(Boolean).join(' · ');
  if(!$('runs').dataset.used)$('runs').replaceChildren();
  $('runs').dataset.used='1';$('runs').prepend(p);
};
$('clear').onclick=()=>$('runs').replaceChildren();
$('csv').onclick=()=>{
  const keys=Object.keys(historyRows[0]),a=document.createElement('a');
  const contents=[keys.join(','),...historyRows.map(r=>keys.map(k=>r[k]).join(','))].join('\n');
  const u=URL.createObjectURL(new Blob([contents],{type:'text/csv'}));a.href=u;a.download='synapse-history.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
};
sizes();load();
