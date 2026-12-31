'use strict';
const assert = require('node:assert/strict');
const {Network, prepare} = require('../engine');
function near(a, b, tolerance = 1e-12) {
  assert(Math.abs(a-b) < tolerance, a+' differs from '+b);
}

// Differentiate the actual training objective, before batch averaging and L2.
let checked = 0, worst = 0;
for (const binary of [true,false]) for (const act of ['ReLU','Sigmoid','Tanh']) {
  const net = new Network([2,3,2,1], act, binary);
  const x = [.7,-.4], y = binary ? 1 : -.3;
  for (const {w,n,out} of net.layers) {
    for (let i=0;i<w.length;i++) {
      if (i%(n+1)===n) {
        assert.equal(w[i],0);
        w[i] = i===n ? 1.2 : -.2; // Move away from ReLU corners.
      } else assert(Math.abs(w[i]) <= Math.sqrt(6/(n+out)));
    }
  }
  const loss = () => {
    const p = net.forward(x);
    return binary ? -Math.log(p) : (p-y)**2/2;
  };
  net.forward(x);
  net.backward(x,y);
  const h = 1e-5;
  for (const {w,g} of net.layers) for (let i=0;i<w.length;i++) {
    const old = w[i];
    w[i] = old+h;
    const plus = loss();
    w[i] = old-h;
    const minus = loss();
    w[i] = old;
    const estimate = (plus-minus)/(2*h);
    near(estimate,g[i],1e-7);
    worst = Math.max(worst,Math.abs(estimate-g[i]));
    checked++;
  }
}
console.log({checked,worst});

const linear = new Network([1,1],'Tanh',false);
const layer = linear.layers[0];
layer.w.set([2,1]);
near(linear.forward([3]),7);
const pair = [{x:[0],y:0},{x:[1],y:1}];
const s = linear.score(pair,2);
near(s.loss,10);
near(s.rmse,Math.sqrt(10));
near(s.mae,3);
near(s.r2,-9);
assert.equal(linear.score(pair.slice(0,1),1).r2,null);
linear.epoch(Array(3).fill(pair[0]),{batch:2,opt:'SGD',l2:.5,lr:.1});
assert.equal(linear.step,2);
near(layer.w[0],2*.95**2);
near(layer.w[1],.9**2);

const bin = new Network([1,1],'Tanh',true);
const l = bin.layers[0];
l.w.set([Math.log(3),0]);
near(bin.forward([1]),.75);
near(bin.score(pair,1).loss,-Math.log(.5*.75)/2);
near(bin.score(pair,1).accuracy,.5);
l.w[0] = 100;
console.log('Wrong-class loss at logit 100',bin.score([{x:[1],y:0}],1).loss);
l.w.fill(0);
for (const g of [2,-1]) {
  l.g[0] = g;
  bin.update(1,{opt:'Adam',lr:.1,l2:0});
  assert.equal(l.g[0],0);
}
near(l.w[0],-.1*(2/(2+1e-8)+(.8/1.9)/(Math.sqrt(4.996/1.999)+1e-8)));

const data = {headers:['x','group','y'], rows:Array.from({length:40},(_,i)=>[i,'a',i])};
const fit = () => prepare(data,[0,1],2,.8,false);
const first = fit();
const held = Math.round(first.valid[0].y*first.sd+first.mu);
data.rows[held] = [1e6,'unseen',1e6];
const next = fit();
assert.deepEqual(first.train,next.train);
assert.deepEqual(first.names,next.names);
near(first.mu,next.mu);
near(first.sd,next.sd);
near(next.valid[0].x[1],0);
near(next.train.reduce((sum,r)=>sum+r.x[0]**2,0)/32,1);
console.log('Reference tests passed');
