import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {sample,cursorAt,chapters,sections,closed} from '../src/sequence.js'

test('the four metal levels correspond to the four experience articles',()=>{
 const html=readFileSync(new URL('../docs/index.html',import.meta.url),'utf8')
 const experience=html.split('id="experience">')[1].split('</section>')[0]
 const companies=Array.from(experience.matchAll(/<h3>(.*?)<\/h3>/g),m=>m[1])
 assert.deepEqual(companies,['Astera Labs','University of Toronto Robotics Association','University of Toronto','OMNIVISION'])
 companies.forEach((_,i)=>{
  assert.equal(sections[chapters[i+2]],'experience')
  assert.equal(sample(i+2).focus[i+1],1)
 })
})

test('varying text heights retain each reading stop and reverse deterministically',()=>{
 for(const stops of [[0,580,1160,1540,1920,2200,2800,3380,3960,4620],[0,285,690,1128,1689,2100,2695,3055,3360,3897]]){
  stops.forEach((s,i)=>assert.equal(cursorAt(stops,s),i))
  const frames=Array.from({length:501},(_,i)=>cursorAt(stops,stops.at(-1)*i/500))
  for(let i=1;i<frames.length;i++)assert.ok(frames[i]>=frames[i-1])
  assert.deepEqual(frames.map(sample),frames.slice().reverse().map(sample).reverse())
 }
})

test('all layers stay ordered during disassembly and reassembly',()=>{
 for(let i=0;i<=900;i++){
  const pose=sample(i/100)
  assert.ok(pose.heights.every((y,j,a)=>Number.isFinite(y)&&(!j||y<a[j-1])))
  assert.ok(pose.zoom>0&&pose.width>0)
  assert.ok([...pose.focus,...pose.linkScale,pose.detail,pose.reveal].every(x=>x>=0&&x<=1))
 }
 assert.equal(sample(6).via,1)
 assert.equal(sample(7).focus[5],1)
 assert.equal(sample(8).focus[6],1)
 for(const t of [0,9]){
  assert.equal(sample(t).reveal,0)
  assert.ok(sample(t).offsets.every(v=>v===0))
  assert.deepEqual(sample(t).heights,closed)
 }
})
