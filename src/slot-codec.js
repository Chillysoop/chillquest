// Keep small saves as v3 JSON. Pack larger snapshots into 15-bit code units
// for synchronous browser storage. No surrogate, quote or control characters.
// Backups use the original portable JSON format, independent of this codec.
import {gzipSync,gunzipSync} from 'three/examples/jsm/libs/fflate.module.js'
const limit=16*1024*1024
function crc(data){
  let h=2166136261
  for(let i=0;i<data.length;i++)h=Math.imul(h^data[i],16777619)
  return h>>>0
}
function store(data){
  const codes=new Uint16Array(Math.ceil(data.length*8/15))
  let bits=0,word=0,n=0
  for(const b of data){
    word|=b<<bits
    bits+=8
    if(bits>=15){
      codes[n++]=256+(word&32767)
      word>>>=15
      bits-=15
    }
  }
  if(bits)codes[n]=256+word
  let text=''
  for(let i=0;i<codes.length;i+=8192)text+=String.fromCharCode(...codes.subarray(i,i+8192))
  return text
}
function restore(str,size){
  if(!Number.isInteger(size)||size<18||size>limit||str.length!==Math.ceil(size*8/15))throw Error('Invalid save length')
  const data=new Uint8Array(size)
  let bits=0,word=0,n=0
  for(let i=0;i<str.length;i++){
    const v=str.charCodeAt(i)-256
    if(v<0||v>32767)throw Error('Invalid save data')
    word|=v<<bits
    bits+=15
    while(bits>=8){data[n++]=word&255;word>>>=8;bits-=8}
  }
  return data
}
export function encodeSlot(state){
  return packText(JSON.stringify(state),state.savedAt)
}
export function packText(raw,savedAt,threshold=64000){
  if(raw.length<threshold)return raw
  const bytes=new TextEncoder().encode(raw)
  if(bytes.length>limit)return raw
  const data=gzipSync(bytes,{level:6,mtime:0})
  return JSON.stringify({version:3,savedAt,format:'cq-gz1',bytes:data.length,check:crc(data),packed:store(data)})
}
export function decodeSlot(raw){
  const state=JSON.parse(raw)
  if(state?.format!=='cq-gz1')return state
  const data=restore(state.packed,state.bytes)
  const length=new DataView(data.buffer).getUint32(data.length-4,true)
  if(crc(data)!==state.check||length>limit)throw Error('Invalid campaign')
  const unpacked=gunzipSync(data,{out:new Uint8Array(length)})
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(unpacked))
}

