export const VERTEX_SHADER = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

const NOISE = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*nz(p);p=p*2.03+7.1;a*=.5;}return v;}`;

// Paper: R = permeability, G = capillary threshold, B = fibre orientation, A = long fibres
export const PAPER_SHADER = `#version 300 es
precision highp float;uniform vec2 uSz;out vec4 o;${NOISE}
void main(){vec2 p=gl_FragCoord.xy;
float low=fbm(p/uSz.y*3.2+3.1)*.7+fbm(p*.06)*.3;
float t=.3*h(p)+.4*fbm(p*.3)+.3*fbm(p*.06);float an=fbm(p/uSz.y*2.2+11.);
float aa=an*9.;vec2 q=vec2(cos(aa)*p.x+sin(aa)*p.y,-sin(aa)*p.x+cos(aa)*p.y);
float fb=nz(q*vec2(.03,.7))*.6+nz(q*vec2(.07,1.7))*.4;
o=vec4(low,t,clamp(an,0.,1.),fb);}`;

// Permeability: paper channels become (permeability, threshold, cos(angle), sin(angle)).
export const PERMEABILITY_SHADER = `#version 300 es\nprecision highp float;uniform sampler2D uP;out vec4 o;\nuniform float uThr,uHet,uFib,uFL;\nvoid main(){vec4 t=texelFetch(uP,ivec2(gl_FragCoord.xy),0);\nfloat perm=clamp(mix(1.,.08+2.2*smoothstep(.25,.7,t.r),uHet)*max(mix(1.,.1+1.8*smoothstep(.3,.7,t.a),uFL),.03),.004,1.);\nfloat thr=uThr*mix(1.,.3+1.4*t.g,uFib);\nfloat ang=t.b*9.;\no=vec4(perm,thr,cos(ang),sin(ang));}`;

// White rays modulate the baked permeability so the simulation steps read one texture per neighbour.
export const RAY_FACTOR_SHADER = `#version 300 es\nprecision highp float;uniform sampler2D uPK,uRayT;out vec4 o;\nvoid main(){vec4 p=texelFetch(uPK,ivec2(gl_FragCoord.xy),0);float rb=texelFetch(uRayT,ivec2(gl_FragCoord.xy),0).r;\no=vec4(p.r*(1.-.97*rb),p.g*(1.+4.*rb),p.ba);}`;

// Simulation: water enters a neighbour pixel when its pressure passes the paper threshold.
export const UPDATE_SHADER = `#version 300 es
precision highp float;uniform sampler2D uS,uPK;uniform vec2 uSz;
uniform float uRate,uEvap,uFade,uAni,uMob;uniform vec4 uDrop;uniform vec2 uDB;uniform vec3 uCa,uCb;out vec4 o;${NOISE}
ivec2 sz;
vec4 S(ivec2 q){return texelFetch(uS,clamp(q,ivec2(0),sz-1),0);}
vec4 Q(ivec2 q){return texelFetch(uPK,clamp(q,ivec2(0),sz-1),0);}
const ivec2 O[8]=ivec2[8](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1),ivec2(1,1),ivec2(-1,1),ivec2(1,-1),ivec2(-1,-1));
void main(){sz=ivec2(uSz);ivec2 ip=ivec2(gl_FragCoord.xy);
vec4 s=S(ip);vec4 pc=Q(ip);float w=s.a;vec3 pig=s.rgb,dp=pig;float dw=w;
for(int i=0;i<8;i++){ivec2 q=ip+O[i];vec4 sn=S(q);vec4 pn=Q(q);
vec2 dv=normalize(vec2(O[i]));float c1=dot(dv,pc.ba),c2=dot(dv,pn.ba);
float ke=.5*(pc.x+pn.x)*(i<4?1.:.5)*uRate*mix(1.,.05+1.35*.5*(c1*c1+c2*c2),uAni);
float fin=ke*max(sn.a-w,0.)*step(pc.y,sn.a);
float fout=ke*max(w-sn.a,0.)*step(pn.y,w);
dw+=fin-fout;
dp+=uMob*(fin*sn.rgb/max(sn.a,1e-5)-fout*pig/max(w,1e-5));}
w=dw*(1.-uEvap);pig=max(dp,0.)*(1.-uFade);
if(uDrop.w>0.){vec2 pp=gl_FragCoord.xy-uDrop.xy;
float d=length(pp)*(1.+1.1*(fbm(pp*.1+3.)-.5));
float g=smoothstep(uDrop.z,uDrop.z*.5,d),g2=smoothstep(uDrop.z*1.1,0.,length(pp-uDB));
float gg=max(g,g2*.8);w+=uDrop.w*gg;pig+=uDrop.w*gg*mix(uCa,uCb,clamp(g2*1.2,0.,1.));}
o=vec4(pig,max(w,0.));}`;

// Display: paper base, grain + fibre lines, soft stain edge, pigment density.
export const DISPLAY_SHADER = `#version 300 es
precision highp float;uniform sampler2D uS,uP;uniform vec2 uSz,uRes;
uniform float uThr,uInt,uGrain,uFib,uMin,uFL,uOp,uSoft,uDark,uWash;uniform vec3 uPaper;out vec4 o;${NOISE}
vec4 B(vec2 sp){sp-=.5;ivec2 i=ivec2(floor(sp));vec2 f=fract(sp);ivec2 m=ivec2(uSz)-1;
vec4 a=texelFetch(uS,clamp(i,ivec2(0),m),0),b=texelFetch(uS,clamp(i+ivec2(1,0),ivec2(0),m),0);
vec4 c=texelFetch(uS,clamp(i+ivec2(0,1),ivec2(0),m),0),d=texelFetch(uS,clamp(i+ivec2(1,1),ivec2(0),m),0);
return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
void main(){vec2 fc=gl_FragCoord.xy,uv=fc/uRes,uh=fc/uRes.y;
vec3 col=uPaper;
float gr=nz(uh*420.)*.05+nz(uh*vec2(70.,500.))*.035+fbm(uh*14.)*.05;
col-=uGrain*gr;
vec2 r1=vec2(uh.x*.825+uh.y*.565,-uh.x*.565+uh.y*.825);
vec2 r2=vec2(uh.x*.622-uh.y*.783,uh.x*.783+uh.y*.622);
vec2 r3=vec2(-uh.x*.505+uh.y*.863,-uh.x*.863-uh.y*.505);
float fibr=nz(r1*vec2(35.,700.))*.4+nz(r2*vec2(28.,600.))*.35+nz(r3*vec2(40.,800.))*.25;
col-=.03*uGrain*min(uFL,1.5)*(fibr-.5);
vec2 sp=uv*uSz+(vec2(nz(fc*.4),nz(fc*.4+9.))-.5)*uFib*3.2;
vec3 pig=B(sp).rgb;float mc=max(pig.r,max(pig.g,pig.b));
float e=uThr*.03*(.6+.8*nz(fc*.5));
float m=smoothstep(e*(1.-.8*uSoft),e*(1.8+4.*uSoft),mc);
float dn=(uMin+(1.-uMin)*(1.-exp(-mc*1.6*uInt/uThr)))*m*(.88+.24*nz(fc*.7))
 *mix(1.,.2+1.6*texture(uP,uv).a,clamp(uFL*.75,0.,1.))*mix(1.,.4+1.2*fibr,clamp(uFL*.35,0.,.9))*uOp;
vec3 hv=pig/max(mc,1e-5);
if(uDark>.5){col=mix(col,1.-hv,clamp(dn*uWash,0.,uWash));}else{col*=1.-clamp(dn*hv*.55,0.,.95);}
o=vec4(col,1.);}`;

export const RAY_SHADER = `#version 300 es
precision highp float;uniform vec2 uC;uniform float uRm,uSeed,uRay,uDen,uR0;out vec4 o;${NOISE}
void main(){vec2 pp=gl_FragCoord.xy-uC;float d=length(pp);vec2 dir=pp/max(d,1e-4);
float lo=.8-.25*uDen,lo2=.86-.2*uDen;
float b=max(smoothstep(lo,lo+.1,nz(dir*18.+uSeed*3.)),.85*smoothstep(lo2,lo2+.1,nz(dir*5.+uSeed)));
float len=.5+.9*nz(dir*9.+uSeed*7.);
b*=smoothstep(uR0*.9,uR0*1.5,d)*(1.-smoothstep(uRm*(len-.15),uRm*len,d));
o=vec4(b*uRay,0.,0.,1.);}`;

export const DECAY_SHADER = `#version 300 es
precision highp float;uniform float uK;out vec4 o;void main(){o=vec4(uK);}`;
