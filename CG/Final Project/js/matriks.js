// S2: matriks 4x4 column-major (dipegang anggota B)
export function kali(a,b){
  const h = new Float32Array(16);
  for(let k=0;k<4;k++) for(let b_=0;b_<4;b_++)
    for(let i=0;i<4;i++) h[k*4+b_] += a[i*4+b_]*b[k*4+i];
  return h;
}
export function perspektif(fovy,aspek,dekat,jauh){
  const f = 1/Math.tan(fovy/2), r = 1/(dekat-jauh);
  return new Float32Array([f/aspek,0,0,0, 0,f,0,0, 0,0,(dekat+jauh)*r,-1, 0,0,2*dekat*jauh*r,0]);
}
export function ortho(l,r,b,t,n,f){
  return new Float32Array([2/(r-l),0,0,0, 0,2/(t-b),0,0, 0,0,-2/(f-n),0,
    -(r+l)/(r-l), -(t+b)/(t-b), -(f+n)/(f-n), 1]);
}
export const geser = (x,y,z) => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]);
export const skala = (x,y,z) => new Float32Array([x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1]);
export function putarY(a){
  const c=Math.cos(a), s=Math.sin(a);
  return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]);
}
export function putarX(a){
  const c=Math.cos(a), s=Math.sin(a);
  return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]);
}
// view = kebalikan transformasi kamera
export const pandangan = (x,y,z,yaw) => kali(putarY(-yaw), geser(-x,-y,-z));
