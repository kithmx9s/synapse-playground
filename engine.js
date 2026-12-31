"use strict";
// Small dense networks. All stochastic choices use reproducible random streams.
function rng(seed) {
  let x=seed>>>0;
  return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296);
}
function shuffle(a,rand) {
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function sample(name,noise){
  const r=rng(182);
  const rows=Array.from({length:800},()=>{
    const x=2*r()-1,y=2*r()-1,e=noise*(r()+r()+r()-1.5);
    const z=name==='Rings'? +(x*x+y*y+e<.43): name==='XOR'? +(x*y+e>0):
      name==='Saddle'? x*y+e: Math.sin(3*x)*Math.cos(3*y)+e;
    return [x,y,z];
  });
  return {headers:['X₁','X₂','Target'],rows,task:['Rings','XOR'].includes(name)?'Binary':'Regression'};
}
function parseCSV(text){
  const rows=[];let row=[],s='',q=false;
  text=text.replace(/^\uFEFF/,'')+'\n';
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='"'){
      if(q&&text[i+1]==='"'){s+='"';i++}else q=!q;
    }else if(!q&&(c===','||c==='\n'||c==='\r')){
      row.push(s.trim());s='';
      if(c!==','){
        if(row.some(Boolean))rows.push(row);
        row=[];
        if(rows.length>10001)throw Error('Choose a sample of at most 10,000 rows.');
      }
    }else s+=c;
  }
  const headers=rows.shift()||[];
  if(q||headers.length<2||headers.length>33||headers.some(h=>!h)||new Set(headers).size!==headers.length||
     rows.length<30||rows.some(r=>r.length!==headers.length))throw Error('Check CSV format. Use unique headers, 2–33 columns and 30–10,000 complete rows.');
  return {headers,rows,task:'Regression'};
}
function prepare(data,cols,target,fraction,binary){
  if(!cols.length)throw Error('Choose at least one input.');
  if(cols.includes(target))throw Error('Target cannot be an input.');
  const rows=shuffle(data.rows.slice(),rng(42));
  const split=Math.floor(rows.length*fraction),tr=rows.slice(0,split);
  if(rows.some(r=>[...cols,target].some(i=>r[i]===''||r[i]==null)))throw Error('Fill missing values in the selected columns.');
  if(rows.some(r=>!Number.isFinite(+r[target])||(binary&&![0,1].includes(+r[target]))))throw Error(binary?'Binary targets must be 0 and 1.':'Select a numeric target.');
  const stats=i=>{
    const m=tr.reduce((s,r)=>s+Number(r[i])/split,0);
    const sd=Math.sqrt(tr.reduce((s,r)=>s+(r[i]-m)**2/split,0));
    if(!Number.isFinite(sd))throw Error('Check numeric range and types.');
    return [m,sd];
  };
  let [mu,sd]=stats(target);
  if(sd<1e-12)throw Error('Training target must vary.');
  if(binary){mu=0;sd=1}
  let names=[],functions=[];
  for(const col of cols){
    const key=data.headers[col];
    if(tr.every(r=>Number.isFinite(+r[col]))){
      const [m,s]=stats(col);
      names.push(key);functions.push(r=>(+r[col]-m)/(s||1));
    }else{
      const levels=[...new Set(tr.map(r=>r[col]))].sort();
      if(levels.length>24)throw Error('Exclude IDs or categories with over 24 levels.');
      for(const a of levels){names.push(key+' = '+a);functions.push(r=>+(r[col]===a))}
    }
    if(names.length>64)throw Error('Reduce inputs to 64 encoded columns or fewer.');
  }
  const items=rows.map(r=>({x:functions.map(f=>f(r)),y:(+r[target]-mu)/sd}));
  if(items.some(d=>!d.x.every(Number.isFinite)||!Number.isFinite(d.y)))throw Error('Inconsistent numeric values.');
  return {train:items.slice(0,split),valid:items.slice(split),names,mu,sd,binary};
}
class Network {
  constructor(dims,activation,binary){
    this.dims=dims;this.act=activation;this.binary=binary;this.rand=rng(123);this.step=0;
    this.layers=dims.slice(1).map((out,k)=>{
      const n=dims[k],size=(n+1)*out, zeros=()=>new Float64Array(size);
      const w=zeros();
      for(let i=0;i<size;i++)if(i%(n+1)!==n)w[i]=(2*this.rand()-1)*Math.sqrt(6/(n+out));
      return {n,out,w,g:zeros(),m:zeros(),v:zeros(),a:new Float64Array(out),delta:new Float64Array(out)};
    });
  }
  forward(x){
    for(let k=0;k<this.layers.length;k++){
      const {n,out,w,a}=this.layers[k];
      for(let j=0;j<out;j++){
        const p=j*(n+1);let z=w[p+n];
        for(let i=0;i<n;i++)z+=w[p+i]*x[i];
        a[j]=k===this.layers.length-1?(this.binary?1/(1+Math.exp(-z)):z):
          this.act==='ReLU'?Math.max(0,z):this.act==='Tanh'?Math.tanh(z):1/(1+Math.exp(-z));
      }
      x=a;
    }
    return x[0];
  }
  backward(x,y){
    const L=this.layers;
    // Half squared error with a linear output, or cross-entropy with a sigmoid.
    L.at(-1).delta[0]=L.at(-1).a[0]-y;
    for(let k=L.length-1;k>=0;k--){
      const {n,out,w,g,delta}=L[k],prev=k?L[k-1].a:x;
      const back=k?L[k-1].delta:null;
      if(back)back.fill(0);
      for(let j=0;j<out;j++){
        const p=j*(n+1),d=delta[j];
        for(let i=0;i<n;i++){g[p+i]+=d*prev[i];if(back)back[i]+=w[p+i]*d}
        g[p+n]+=d;
      }
      if(back)for(let i=0;i<n;i++){
        const a=prev[i];back[i]*=this.act==='ReLU'?+(a>0):this.act==='Tanh'?1-a*a:a*(1-a);
      }
    }
  }
  update(count,{lr,opt,l2}){
    const t=++this.step,b=1-.9**t,c=1-.999**t;
    for(const {n,w,g,m,v} of this.layers){
      for(let j=0;j<w.length;j++){
        const d=g[j]/count+(j%(n+1)===n?0:l2*w[j]);
        if(opt==='Adam'){
          m[j]=.9*m[j]+.1*d;v[j]=.999*v[j]+.001*d*d;
          w[j]-=lr*(m[j]/b)/(Math.sqrt(v[j]/c)+1e-8);
        }else w[j]-=lr*d;
        g[j]=0;
      }
    }
  }
  epoch(items,config){
    let count=0;
    for(const {x,y} of shuffle(items.slice(),this.rand)){
      this.forward(x);this.backward(x,y);
      if(++count===config.batch){this.update(count,config);count=0}
    }
    if(count)this.update(count,config);
  }
  score(items,sd){
    let loss=0,mae=0,correct=0,mean=0;
    for(const {x,y} of items){
      const p=this.forward(x),e=(p-y)*sd;
      loss+=this.binary?-Math.log(Math.max(1e-15,y?p:1-p)):e*e;
      mae+=Math.abs(e);correct+=+(y===+(p>=.5));mean+=y/items.length;
    }
    loss/=items.length;
    const variance=items.reduce((a,r)=>a+((r.y-mean)*sd)**2,0)/items.length;
    return {loss,mae:mae/items.length,rmse:Math.sqrt(loss),r2:variance?1-loss/variance:null,accuracy:correct/items.length};
  }
}
if(typeof module!=='undefined')module.exports={Network,sample,prepare,parseCSV};
