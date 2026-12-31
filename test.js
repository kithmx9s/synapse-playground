const assert=require('node:assert/strict');
const {Network,sample,prepare,parseCSV}=require('./engine');
function train(name){
  const data=sample(name,.1);
  const d=prepare(data,[0,1],2,.8,data.task==='Binary');
  assert.equal(d.train.length,640);
  const net=new Network([2,8,4,1],'ReLU',d.binary);
  const start=net.score(d.valid,d.sd).loss;
  for(let i=0;i<50;i++)net.epoch(d.train,{lr:.01,batch:32,opt:'Adam',l2:.0001});
  const end=net.score(d.valid,d.sd).loss;
  assert(end<start);
  return end;
}
for(const name of ['Waves','Saddle','Rings','XOR']){
  const loss=train(name);assert.equal(train(name),loss);console.log(name,loss);
}
const csv=parseCSV('id,"road,type",y\r\n'+Array.from({length:50},(_,i)=>[i,i%2?'"a,b"':'"c""d"',i/50].join(',')).join('\r\n'));
const d=prepare(csv,[0,1],2,.8,false);
assert.equal(d.names.length,3);
assert(Math.abs(d.train.reduce((s,row)=>s+row.x[0],0))<1e-9);
assert.throws(()=>prepare(csv,[0,2],2,.8,false));
assert.throws(()=>prepare(csv,[0],2,.8,true));
assert.throws(()=>parseCSV('x,x\n1,1'));
const big=new Network([20,64,32,1],'ReLU',false);
assert.equal(big.layers.reduce((s,l)=>s+l.w.length,0),3457);
for(const act of ['ReLU','Tanh','Sigmoid']){
  const net=new Network([3,4,1],act,false);
  net.epoch(d.train,{opt:'SGD',lr:.001,l2:0,batch:16});
  assert(Number.isFinite(net.score(d.valid,d.sd).loss));
}
console.log('Engine tests passed');
