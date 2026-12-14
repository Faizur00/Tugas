import * as S from './shaders.js';
import * as M from './matriks.js';
import { LABIRIN } from './peta.js';
import { pemain, pasangInput, gerak, ulang } from './input.js';

const canvas = document.getElementById('c');
const gl = canvas.getContext('webgl2');
if(!gl) throw alert('Browser tidak mendukung WebGL 2');

function program(vs,fs){
  const p = gl.createProgram();
  for(const [jenis,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const s = gl.createShader(jenis); gl.shaderSource(s,src); gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(p,s);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  return p;
}
const adegan = program(S.vsAdegan,S.fsAdegan), petaProg = program(S.vsPeta,S.fsPeta);
const U = Object.fromEntries(['uMVP','uModel','uTex','uMata','uWarna','uPolos'].map(n=>[n,gl.getUniformLocation(adegan,n)]));
const uKotak = gl.getUniformLocation(petaProg,'uKotak');

// Kubus satuan: 6 sisi x 2 segitiga, format x,y,z,u,v
const data = [];
const sisi = [ // titik asal, sumbu u, sumbu v
  [[0,0,1],[1,0,0],[0,1,0]], [[1,0,0],[-1,0,0],[0,1,0]],
  [[1,0,1],[0,0,-1],[0,1,0]], [[0,0,0],[0,0,1],[0,1,0]],
  [[0,1,1],[1,0,0],[0,0,-1]], [[0,0,0],[1,0,0],[0,0,1]]];
for(const [o,a,b] of sisi)
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])
    data.push(...o.map((n,i)=>n+a[i]*u+b[i]*v), u, v);
const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);

// S3: tekstur dari berkas gambar tim
async function tekstur(url){
  const img = new Image(); img.src = url; await img.decode();
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}
const [tDinding,tLantai,tKeluar] = await Promise.all(['dinding','lantai','keluar'].map(n=>tekstur(`aset/${n}.png`)));

// S4: framebuffer untuk peta mini (dipegang anggota B)
const UKURAN = 512;
const tPeta = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tPeta);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,UKURAN,UKURAN,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,UKURAN,UKURAN);
const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tPeta,0);
gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('FBO gagal');

function kubus(vp,model,tex,warna=[1,1,1],polos=0){
  gl.uniformMatrix4fv(U.uMVP,false,M.kali(vp,model));
  gl.uniformMatrix4fv(U.uModel,false,model);
  gl.uniform3fv(U.uWarna,warna); gl.uniform1f(U.uPolos,polos);
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.drawArrays(gl.TRIANGLES,0,36);
}
function dunia(vp){
  LABIRIN.forEach((baris,z)=>[...baris].forEach((k,x)=>{
    if(k==='#') kubus(vp,M.geser(x,0,z),tDinding);
    else kubus(vp,M.kali(M.geser(x,-0.1,z),M.skala(1,0.1,1)),k==='E'?tKeluar:tLantai);
  }));
}

pasangInput(canvas);
const status = document.getElementById('s');
let lalu = performance.now(), mulai = lalu, selesai = false;

function bingkai(kini){
  const dt = Math.min((kini-lalu)/1000,0.05); lalu = kini;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if(canvas.width!==w || canvas.height!==h){ canvas.width=w; canvas.height=h; }
  gerak(dt);
  const diKeluar = LABIRIN[Math.floor(pemain.z)][Math.floor(pemain.x)]==='E';
  if(diKeluar && !selesai) selesai = (kini-mulai)/1000;
  if(pemain.x===1.5 && pemain.z===1.5 && selesai){ selesai=false; mulai=kini; }
  status.textContent = selesai ? `Berhasil keluar dalam ${selesai.toFixed(1)} detik! Tekan R.` : `Waktu: ${((kini-mulai)/1000).toFixed(0)} detik`;

  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(adegan); gl.bindVertexArray(vao);
  gl.uniform1i(U.uTex,0);

  // Pass 1: peta tampak atas ke framebuffer
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo); gl.viewport(0,0,UKURAN,UKURAN);
  gl.clearColor(0,0,0,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const atas = M.kali(M.ortho(0,11,-11,0,0.1,20), M.kali(M.putarX(Math.PI/2), M.geser(0,-10,0)));
  gl.uniform3f(U.uMata,5.5,3,5.5);
  dunia(atas);
  // penanda pemain: badan merah dan ujung kuning (arah hadap)
  const badan = M.kali(M.geser(pemain.x,1.2,pemain.z), M.putarY(pemain.yaw));
  kubus(atas, M.kali(badan,M.kali(M.geser(-0.2,0,-0.2),M.skala(0.4,0.1,0.4))), tLantai,[1,0.2,0.2],1);
  kubus(atas, M.kali(badan,M.kali(M.geser(-0.08,0,-0.55),M.skala(0.16,0.1,0.35))), tLantai,[1,0.9,0],1);

  // Pass 2: pandangan orang pertama ke layar
  gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,w,h);
  gl.clearColor(0.08,0.1,0.18,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const vp = M.kali(M.perspektif(Math.PI/3,w/h,0.05,50), M.pandangan(pemain.x,0.55,pemain.z,pemain.yaw));
  gl.uniform3f(U.uMata,pemain.x,0.55,pemain.z);
  dunia(vp);

  // Pass 3: tempel tekstur framebuffer sebagai peta mini
  if(pemain.peta){
    gl.disable(gl.DEPTH_TEST); gl.useProgram(petaProg);
    gl.bindTexture(gl.TEXTURE_2D,tPeta);
    const s = Math.min(w,h)*0.35, lx = s/w*2, ly = s/h*2;
    gl.uniform4f(uKotak, 0.97-lx, 0.95-ly, lx, ly);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }
  requestAnimationFrame(bingkai);
}
requestAnimationFrame(bingkai);
