// SPDX-License-Identifier: GPL-3.0-only WITH GPL-3.0-linking-exception
// Build the web preview first, then run node --test tests/drum-grid.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const wasm = path.join(__dirname, '../build/web/simulator.wasm');

function setup(source) {
  const c = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(wasm))).exports;
  c.sim_boot(1);
  assert.equal(c.sim_select(0, source), 0);
  assert.equal(c.sim_open(1), 0);
  const state = () => new Uint8Array(c.memory.buffer, c.sim_state(), 225).slice();
  const tick = (n=60) => { while (n--) c.sim_render(); };
  function tap(index, kind=0) {
    c.sim_control(kind, index, 1);
    c.sim_control(kind, index, 0);
    tick();
  }
  // Read actual LCD cell interiors, including simultaneous hits.
  function grid() {
    tick();
    const pixels = new Uint16Array(c.memory.buffer, c.sim_pixels(), 240*240);
    const pads = c.sim_pads(0), h = Math.floor(112/pads);
    return Array.from({length:pads}, (_,r) => {
      let mask = 0;
      for (let i=0;i<16;i++)
        if (pixels[(71+r*h)*240+44+i*12] === 0x3c9f) mask |= 1<<i;
      return mask;
    });
  }
  function apply(tool) {
    const revision = c.sim_edit_revision();
    assert.equal(c.sim_open(12), 0);
    c.sim_control(2, 0, tool);
    tap(9);
    assert.equal(state()[1], 12);
    assert.equal(c.sim_edit_revision(), revision);
    tap(9);
    assert.equal(state()[1], 1);
  }
  return {c,state,tick,tap,grid,apply};
}

for (const [source,pads,hat] of [[2,11,10],[5,8,6]]) {
  test('Drum grid and tools for source '+source, () => {
    const {c,state,tick,tap,grid,apply} = setup(source);
    assert.equal(c.sim_pads(0),pads);
    assert.equal(c.sim_step(0,1,pads+1),-1);
    c.sim_control(2,3,1);
    assert.equal(state()[3],1);
    c.sim_control(2,4,1);
    assert.equal(state()[2],1);
    for (const [r,key] of [1,3,5,8,10,13,15,17,20,22,25].slice(0,pads).entries()) {
      tap(key,1);
      assert.equal(state()[3],r);
      tap(0,1);
    }
    assert.deepEqual(grid(),Array(pads).fill(1));
    assert.equal(c.sim_step(0,1,pads),0);
    assert.equal(grid()[pads-1],0);
    assert.equal(grid()[0],1);
    apply(0); // BEAT
    const beat = grid();
    assert.equal(beat[0],0x1111);
    assert.equal(beat[1],0x1010);
    assert.equal(beat[hat],0x5555);
    assert.deepEqual([...state().slice(20,28)],Array(8).fill(0x55));
    c.sim_control(0,11,1);
    tick(600);
    assert.equal(state()[1],12);
    tap(12,1); // eighth white key: EUCLID
    c.sim_control(0,11,0);
    c.sim_control(2,2,-2); // 3 hits
    c.sim_control(2,3,-8); // cycle of 8
    c.sim_control(2,4,1);  // rotation +1
    tap(9); tap(9);
    const eu = grid();
    assert.equal(eu[pads-1],0x9292);
    assert.deepEqual(eu.slice(0,-1),beat.slice(0,-1));
    c.sim_open(12);
    c.sim_control(2,0,-6);
    tap(9); // undo entire tool
    c.sim_open(1);
    assert.deepEqual(grid(),beat);
    apply(1); // RANDOM
    const random=grid();
    assert.ok(random[0]&1);
    assert.equal(random[1],0x1010);
    apply(2); // COOK
    assert.ok(grid()[0]&1);
    tap(1); // OCT+
    assert.equal(c.sim_step_first(),16);
    assert.equal(c.sim_step(63,1,1),0);
    assert.equal(c.sim_step_first(),48);
  });
}
test('Melodic step editor keeps its original layout and knobs', () => {
  const {c,state,tap} = setup(0);
  assert.equal(c.sim_pads(0),0);
  c.sim_control(2,3,2);
  assert.equal(state()[2],2);
  tap(0,1);
  assert.equal(state()[20],1);
  assert.equal(c.sim_step(0,1,1),-1);
});
