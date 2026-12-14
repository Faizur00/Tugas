// S1: shader GLSL (dipegang anggota A)
export const vsAdegan = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec2 aUV;
uniform mat4 uMVP;
uniform mat4 uModel;
out vec2 vUV;
out vec3 vDunia;
void main(){
  vUV = aUV;
  vDunia = (uModel * vec4(aPos,1.0)).xyz;
  gl_Position = uMVP * vec4(aPos,1.0);
}`;
export const fsAdegan = `#version 300 es
precision highp float;
in vec2 vUV; in vec3 vDunia;
uniform sampler2D uTex;
uniform vec3 uMata;
uniform vec3 uWarna;
uniform float uPolos;   // 1 = warna polos (penanda peta), 0 = tekstur
out vec4 warna;
void main(){
  if(uPolos > 0.5){ warna = vec4(uWarna,1.0); return; }
  float kabut = clamp(1.0 - distance(vDunia,uMata)/14.0, 0.25, 1.0);
  warna = vec4(texture(uTex,vUV).rgb * uWarna * kabut, 1.0);
}`;
// Persegi layar untuk menampilkan isi framebuffer (peta mini)
export const vsPeta = `#version 300 es
uniform vec4 uKotak; // x, y, lebar, tinggi (NDC)
out vec2 vUV;
void main(){
  vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vUV = p;
  gl_Position = vec4(uKotak.xy + p*uKotak.zw, 0.0, 1.0);
}`;
export const fsPeta = `#version 300 es
precision highp float;
in vec2 vUV;
uniform sampler2D uTex;
out vec4 warna;
void main(){
  vec2 tepi = min(vUV, 1.0-vUV);
  if(min(tepi.x,tepi.y) < 0.02) warna = vec4(1.0);
  else warna = texture(uTex,vUV);
}`;
