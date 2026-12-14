// S5: keyboard dan mouse (dipegang anggota A)
import { dinding } from './peta.js';
export const pemain = { x:1.5, z:1.5, yaw:Math.PI, peta:true };
const tombol = {};
export function ulang(){ Object.assign(pemain,{x:1.5,z:1.5,yaw:Math.PI}); }
export function pasangInput(canvas){
  addEventListener('keydown', e=>{
    tombol[e.code]=true;
    if(e.code==='KeyM' && !e.repeat) pemain.peta=!pemain.peta;
    if(e.code==='KeyR') ulang();
    if(e.code.startsWith('Arrow')) e.preventDefault();
  });
  addEventListener('keyup', e=>tombol[e.code]=false);
  addEventListener('blur', ()=>{ for(const k in tombol) tombol[k]=false; });
  canvas.addEventListener('pointerdown', e=>canvas.setPointerCapture(e.pointerId));
  canvas.addEventListener('pointermove', e=>{ if(e.buttons&1) pemain.yaw -= e.movementX*0.005; });
}
const bebas = (x,z,r=0.2) =>
  ![[-r,-r],[r,-r],[-r,r],[r,r]].some(([a,b])=>dinding(x+a,z+b));
export function gerak(dt){
  const t = k => tombol[k]?1:0;
  pemain.yaw += (t('ArrowLeft')-t('ArrowRight'))*2.2*dt;
  const maju = Math.min(1,t('KeyW')+t('ArrowUp')) - Math.min(1,t('KeyS')+t('ArrowDown'));
  const samping = t('KeyD')-t('KeyA');
  const s=Math.sin(pemain.yaw), c=Math.cos(pemain.yaw), v=2.4*dt;
  const dx = (-s*maju + c*samping)*v, dz = (-c*maju - s*samping)*v;
  // diperiksa per sumbu supaya bisa meluncur di sepanjang dinding
  if(bebas(pemain.x+dx, pemain.z)) pemain.x+=dx;
  if(bebas(pemain.x, pemain.z+dz)) pemain.z+=dz;
}
