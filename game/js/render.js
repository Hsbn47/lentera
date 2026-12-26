'use strict';
/* LENTERA: hand-written WebGL2 renderer: shadows, HDR, bloom, sky, water, grass, particles. */
const G = { w: 0, h: 0, scale: 1, tier: 2, lights: [], partN: 0, dirty: true };
let gl;
const FRAME = `layout(std140) uniform F{mat4 VP;mat4 SM;vec4 cam;vec4 sunD;vec4 sunC;vec4 ambS;vec4 ambG;vec4 skyT;vec4 skyH;vec4 misc;vec4 plr;vec4 misc2;vec4 sunP;vec4 LP[8];vec4 LC[8];};\n`;
// misc: time, wind, wet, night | misc2: nLights, cloud, shadowRadius, gloom
const HEAD = `#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n` + FRAME + `uniform sampler2D NT;uniform sampler2D HT;uniform sampler2D ST;uniform sampler2D BT;uniform sampler2DShadow SH;
vec2 hUV(vec2 p){return ((p+640.)/2.5+.5)/513.;} vec2 wUV(vec2 p){return p/1280.+.5;}
vec2 h22(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}
const vec3 MOON=vec3(-.4320,.3000,-.8505);
vec3 skyBase(vec3 d){float y=max(d.y,0.);vec3 c=mix(skyH.rgb,skyT.rgb,1.-exp(-y*mix(3.4,6.2,skyH.w)));float s0=dot(d,sunP.xyz),s=max(s0,0.);c+=vec3(1.,.40,.12)*(pow(s,6.)*.10+pow(s,48.)*.35)*sunP.w;float wide=s0*.5+.5;wide*=wide*wide;c+=vec3(.95,.42,.13)*wide*wide*.20*sunP.w*smoothstep(.2,1.,skyH.w)*exp(-y*4.5);float g=max(dot(d,MOON),0.);c+=vec3(1.,.42,.10)*(pow(g,18.)*.055+pow(g,200.)*.22)*(.10+.90*misc.w)*(.2+.8*sunC.w);return c;}
vec3 grassCol(vec2 p,vec4 b){float n=texture(NT,p*.006).r,m=texture(NT,p*.031).g;vec3 c=mix(vec3(.030,.068,.028),vec3(.094,.132,.044),smoothstep(.3,.7,n));c=mix(c,vec3(.225,.195,.075),smoothstep(.55,.8,m)*.50);c=mix(c,vec3(.060,.112,.044),b.g*.75);c=mix(c,mix(vec3(.345,.262,.108),vec3(.235,.225,.085),m),b.b*.85);c=mix(c,vec3(.09,.075,.08),b.r);return c;}
float shadow(vec3 p,vec3 n){vec4 q=SM*vec4(p+n*(.10+.22*(1.-max(dot(n,sunD.xyz),0.))),1.);vec3 s=q.xyz*.5+.5;float f=smoothstep(.98,.8,max(abs(q.x),abs(q.y)));if(f<=0.)return 1.;float t=1./float(textureSize(SH,0).x),r=0.;
 r+=texture(SH,vec3(s.xy+vec2(-.6,-1.1)*t,s.z));r+=texture(SH,vec3(s.xy+vec2(1.1,-.6)*t,s.z));r+=texture(SH,vec3(s.xy+vec2(.6,1.1)*t,s.z));r+=texture(SH,vec3(s.xy+vec2(-1.1,.6)*t,s.z));return mix(1.,r*.25,f);}
float cloudSh(vec2 p){return 1.-.45*misc2.y*smoothstep(.48,.68,texture(NT,p*.0011+misc.x*vec2(.0016,.0007)).r);}
vec3 lamps(vec3 p,vec3 n,float w){vec3 c=vec3(0.);int k=int(misc2.x);for(int i=0;i<k;i++){vec3 d=LP[i].xyz-p;float l=length(d),a=clamp(1.-l/LP[i].w,0.,1.);c+=LC[i].rgb*a*a*(w+(1.-w)*max(dot(n,d/max(l,.01)),0.));}return c;}
float shd=1.;
// the same lamps mirrored in water: a narrow broken streak, not a pool
vec3 glints(vec3 p,vec3 r){vec3 c=vec3(0.);int k=int(misc2.x);for(int i=0;i<k;i++){vec3 d=LP[i].xyz-p;float l=length(d),a=clamp(1.-l/(LP[i].w*1.5),0.,1.),m=max(dot(r,d/max(l,.01)),0.);c+=LC[i].rgb*a*a*(pow(m,26.)*.42+pow(m,140.)*1.6+.018);}return c;}
vec3 shade(vec3 a,vec3 n,vec3 p,float ao,float tr){float s=shadow(p,n)*cloudSh(p.xz);shd=s;float d=dot(n,sunD.xyz);d=mix(smoothstep(-.12,.95,d),.35+.65*clamp(d*.5+.5,0.,1.),tr);vec3 l=sunC.rgb*d*s+mix(ambG.rgb,ambS.rgb,n.y*.5+.5)*ao;l+=sunC.rgb*.075*(.5-.5*dot(n,sunD.xyz))*ao*(1.-.6*max(n.y,0.));l+=lamps(p,n,.35);return a*l;}
// Distance kept for the ink pass. Under water it is the distance to the surface, so nothing below gets an outline.
float ground(vec3 P){float h=max(P.y-texture(HT,hUV(P.xz)).r,0.),e=cam.y-P.y;return length(P-cam.xyz)*(e>0.?min(1.+h/e,1.6):1.6);} // where the eye would meet the soil behind a blade of grass
float reach(vec3 P,float s){float d=length(P-cam.xyz);return P.y<0.&&cam.y>0.?d*cam.y/(cam.y-P.y):d*s;}
vec3 fog(vec3 c,vec3 p){vec3 v=p-cam.xyz;float d=length(v);v/=d;float k=skyT.w;float hf=mix(1.,.45,clamp((p.y+cam.y)*.004,0.,1.));float f=1.-exp(-pow(d*k*hf,1.35));vec3 fc=skyBase(normalize(vec3(v.x,max(v.y,.0)*.35+.015,v.z)));float low=skyH.w*smoothstep(24.,1.5,p.y+(texture(NT,p.xz*.006+misc.x*.002).r-.5)*22.)*(1.-exp(-d*.0075))*.26;c=mix(c,fc*.45+vec3(.16,.050,.022),low);return mix(c,fc,clamp(f,0.,1.));}
`;
const SRC = {
  terrain: [`layout(location=0) in vec3 a;uniform vec3 base;out vec3 P;void main(){ivec2 g=ivec2(base.xy)+ivec2(a.xy);float h=texelFetch(HT,clamp(g,ivec2(0),ivec2(512)),0).r;P=vec3(vec2(g)*2.5-640.,0.).xzy;P.y=h-a.z*base.z;gl_Position=VP*vec4(P,1.);}`,
    EMBOSS_GLSL + `in vec3 P;out vec4 o;void main(){
 vec4 T=texture(HT,hUV(P.xz)),S=texture(ST,wUV(P.xz)),B=texture(BT,wUV(P.xz));vec3 n=vec3(T.y,0.,T.z);n.y=sqrt(max(0.05,1.-dot(n.xz,n.xz)));
 vec4 a=texture(NT,P.xz*.045),b=texture(NT,P.xz*.19);float dt=(b.g-.5);
 vec3 c=grassCol(P.xz,B)*(.78+dt*.7);
 float volc=B.r;float rk=smoothstep(.80,.66,n.y+(a.g-.5)*.22);
 // Cliffs: beds of stone seen from the side, as if cut with a chisel. Every bed has its own tone, a lit lip and a dark seam.
 float wx=smoothstep(.30,.70,n.x*n.x/max(dot(n.xz,n.xz),.001));vec4 w1=mix(texture(NT,P.xy*vec2(.014,.022)),texture(NT,P.zy*vec2(.014,.022)),wx),w2=mix(texture(NT,P.xy*vec2(.075,.22)),texture(NT,P.zy*vec2(.075,.22)),wx);
 float bed=P.y*.30+w1.r*3.4+w1.g*.5,bw=clamp(fwidth(bed),.001,1.),bf=fract(bed),bi=fract(sin(floor(bed)*91.7)*437.5),seam=1.-smoothstep(.05,.11+bw,min(bf,(1.-bf)*2.2)),lip=smoothstep(.10,.42,bf)*smoothstep(1.,.86,bf),grain=.5+.5*sin(bed*39.+w2.g*5.),fine=1.-smoothstep(.03,.12,bw);
 vec3 rock=mix(vec3(.150,.112,.090),vec3(.285,.212,.158),clamp(w2.r*.42+bi*.62-.02,0.,1.));rock=mix(rock,vec3(.070,.053,.056)+vec3(.085,.052,.042)*(w2.r*.6+bi*.6),volc);rock*=(1.-.58*seam*(1.-smoothstep(.25,.8,bw))*(1.-.45*smoothstep(90.,420.,length(P-cam.xyz))))*(.86+.20*lip)*(1.-.13*grain*fine);
 rock=mix(rock,vec3(.082,.108,.046),smoothstep(.55,.75,a.r)*(1.-volc)*.60*smoothstep(.25,.9,bf));
 float lift=(.30*lip-.10*seam)*rk*exp(-length(P-cam.xyz)*.03);c=mix(c,rock,rk);
 vec3 ash=mix(vec3(.040,.034,.040),vec3(.105,.075,.066),a.g*.7+b.g*.3);c=mix(c,ash,volc*(1.-rk)*.85);float vein=smoothstep(.035,.0,abs(texture(NT,vec2(P.x+P.z*.6,P.y*.9+P.z*.5)*.013).r-.5))*smoothstep(78.,128.,P.y)*volc*mix(.10,1.,misc.w)*(1.-smoothstep(.05,.3,S.r));
 float sn=smoothstep(2.9,1.7,P.y+(a.g-.5)*2.);vec3 sand=mix(vec3(.335,.250,.160),vec3(.50,.405,.275),b.g*.6+a.r*.4);sand*=mix(.55,1.,smoothstep(-.15,.75,P.y+sin(misc.x*.6)*.12));c=mix(c,sand,sn*(1.-rk*.8));
 float pt=smoothstep(.3,.62,S.r+(b.g-.5)*.5);vec3 dirt=mix(vec3(.225,.150,.092),vec3(.355,.255,.165),b.g*.8+.1);float peb=smoothstep(.70,.78,texture(NT,P.xz*.55).g);dirt=mix(dirt,vec3(.33,.28,.225),peb*.45);dirt=mix(dirt,vec3(.24,.19,.17),volc*.6);c=mix(c,dirt,pt*(1.-rk*.6));
 c*=mix(1.,.62,misc.z*.8);{float nr=exp(-length(P-cam.xyz)*.03);vec2 rr=(b.ba-.5)*.9+(texture(NT,P.xz*.62).ba-.5)*.7;n=normalize(n+vec3(rr.x,0.,rr.y)*nr*mix(.28,.22,rk));}if(rk>.02)n=emboss(n,P,lift);
 vec3 col=shade(c,n,P,S.a,0.)*mix(1.,S.a,.35);
 vec3 V=normalize(cam.xyz-P);
 float pw=smoothstep(.35,.6,S.g);
 if(pw>0.){vec2 w=(texture(NT,P.xz*.12+misc.x*.01).ba-.5)*.12;vec3 N=normalize(vec3(w.x,1.,w.y));vec3 R=reflect(-V,N);float fr=.12+.75*pow(1.-max(dot(V,N),0.),4.);vec3 wc=mix(shade(vec3(.16,.15,.07),vec3(0,1,0),P,S.a,0.),skyBase(R)*mix(1.,.6,1.-S.a),fr);wc+=sunC.rgb*pow(max(dot(R,sunD.xyz),0.),180.)*1.2+lamps(P+vec3(0,.3,0),R,0.)*.25;col=mix(col,wc,pw);}
 if(P.y<0.){float dp=-P.y;float ca=texture(NT,P.xz*.11+misc.x*vec2(.012,.008)).a*texture(NT,P.xz*.13-misc.x*vec2(.01,.013)).a;col*=exp(-dp*vec3(.95,.16,.13));col+=col*smoothstep(.22,.42,ca)*exp(-dp*.3)*.55;}
 if(misc.z>.0&&P.y>0.){vec3 R=reflect(-V,n);col+=skyBase(R)*misc.z*.10*smoothstep(.5,.65,a.r)*n.y;}
 col+=vec3(1.5,.32,.04)*vein*(.7+.3*sin(misc.x*.8+P.y*.1));o=vec4(fog(col,P),reach(P,1.));}`],
  inst: [`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 c;layout(location=3) in vec2 es;layout(location=4) in vec4 r0;layout(location=5) in vec4 r1;layout(location=6) in vec4 r2;layout(location=7) in vec4 t;layout(location=8) in vec3 bq;out vec3 P,N,C,Q;out vec2 E;flat out float Mood;
 void main(){Mood=t.w;vec4 q=vec4(p,1.);P=vec3(dot(r0,q),dot(r1,q),dot(r2,q));N=vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));if(es.y>0.){float w=misc.y,ph=r0.w*.13+r2.w*.17;P.xz+=es.y*w*vec2(sin(misc.x*1.7+ph+P.y*.35)+.45*sin(misc.x*4.3+P.x*1.3),cos(misc.x*1.35+ph)*.6+.3*sin(misc.x*3.7+P.z*1.7));}C=c*t.rgb;Q=bq;E=vec2(es.x*t.w,es.y);gl_Position=VP*vec4(P,1.);}`,
    BATIK_GLSL + MATTER_GLSL + EMBOSS_GLSL + `uniform vec2 fx;in vec3 P,N,C,Q;in vec2 E;flat in float Mood;out vec4 o;void main(){FACE=Mood;vec3 n=normalize(N),V=normalize(cam.xyz-P);float dist=length(P-cam.xyz);
 if(fx.y>.5){vec3 K=batik(C,Q);float up=clamp(-dot(V,vec3(0,1,0)),0.,1.),rim=.55+.45*abs(dot(n,V));vec3 sk=skyBase(-V);K=mix(sk*1.06+vec3(.012,.013,.016),K*(.35+.9*E.x),clamp(E.x*rim,0.,1.)*.92);o=vec4(K+sk*.0*up,dist);return;}
 Mat m=matter(C,Q);if(m.h!=0.)n=emboss(n,P,m.h*exp(-dist*.035));float tr=E.y>.015?.55:0.;float g=P.y-texture(HT,hUV(P.xz)).r,ao=.94*m.ao*mix(.52,1.,smoothstep(-.05,.75,g));
 vec3 col=shade(m.c,n,P,ao,tr);col+=ambS.rgb*m.c*pow(1.-max(dot(n,V),0.),3.)*.55*ao;{int q=int(Q.z+.5);if(q==13||q==14||q==15||q==22||q==23)col+=m.c*(ambS.rgb*.55+ambG.rgb*1.1);}if(tr>0.)col+=m.c*sunC.rgb*.28*pow(max(dot(-V,sunD.xyz),0.),3.);
 if(m.gloss>0.){vec3 H=normalize(V+sunD.xyz);col+=sunC.rgb*shd*m.gloss*pow(max(dot(n,H),0.),34.)*.55+skyH.rgb*m.gloss*pow(1.-max(dot(n,V),0.),4.)*.35;}
 if(E.x>0.){float face=max(dot(n,V),0.);if(int(Q.z+.5)==11)col+=m.c*mix(vec3(.95,.34,.10),vec3(1.10,.72,.36),pow(face,1.5))*E.x*(.34+1.05*face*face);else if(int(Q.z+.5)==24)col+=C*E.x*misc.w*mix(.75,.42+.9*smoothstep(.62,.80,fract(Q.y)),smoothstep(.9,.3,length(fwidth(Q.xy))));else col+=C*C*E.x*1.1+C*E.x*.35;}
 o=vec4(fog(col,P),reach(P,fx.x));}`],
  shad: [`layout(location=0) in vec3 p;layout(location=3) in vec2 es;layout(location=4) in vec4 r0;layout(location=5) in vec4 r1;layout(location=6) in vec4 r2;void main(){vec4 q=vec4(p,1.);gl_Position=SM*vec4(dot(r0,q),dot(r1,q),dot(r2,q),1.);}`, `void main(){}`],
  shadT: [`layout(location=0) in vec3 a;uniform vec3 base;void main(){ivec2 g=ivec2(base.xy)+ivec2(a.xy);float h=texelFetch(HT,clamp(g,ivec2(0),ivec2(512)),0).r;gl_Position=SM*vec4(vec2(g)*2.5-640.,h-a.z*base.z,1.).xzyw;}`, `void main(){}`],
  grass: [`layout(location=0) in vec3 a;uniform vec4 gp;out vec3 P,C;out vec3 N;out float K;void main(){int G=int(gp.x);vec2 g=vec2(gl_InstanceID%G,gl_InstanceID/G)-gp.x*.5;vec2 cell=floor(gp.zw/gp.y)+g;vec2 h=h22(cell);vec2 xz=(cell+h)*gp.y;
 vec4 T=textureLod(HT,hUV(xz),0.),S=textureLod(ST,wUV(xz),0.),B=textureLod(BT,wUV(xz),0.);float ny=sqrt(max(0.,1.-dot(T.yz,T.yz)));float dc=length(xz-cam.xz),R=gp.x*gp.y*.5;
 float pad=smoothstep(.35,.6,S.g);float k=smoothstep(.8,.88,ny)*smoothstep(1.9,3.,T.r+h.y*.5)*smoothstep(.42,.12,S.r)*(1.-smoothstep(.25,.6,B.r));k*=mix(.55+.6*textureLod(NT,xz*.02,0.).g,1.,pad);k*=smoothstep(R*1.75,R*.9,dc)*smoothstep(R,R*.86,max(abs(xz.x-gp.z),abs(xz.y-gp.w)));
 if(k<.08){gl_Position=vec4(2.,2.,2.,1.);return;}
 float hh=mix(.46+.38*h.x+B.b*.3,.85+.2*h.x,pad)*k;float an=h.x*40.+a.z*2.39996;vec2 d=vec2(cos(an),sin(an));vec2 off=vec2(-d.y,d.x)*(.06+.045*a.z)*(1.+h.y)*mix(1.,.6,pad);float w=mix(.034,.024,pad)*(1.+dc*.018);
 vec3 p=vec3(xz.x+off.x,T.r-.04,xz.y+off.y);float y=a.y;float gust=texture(NT,xz*.012-misc.x*vec2(.035,.02)).r;vec2 b=vec2(-d.y,d.x)*(.22+.2*h.y)*y*y*hh+vec2(.8,.45)*y*y*misc.y*(gust-.32)*.95*hh+vec2(sin(misc.x*2.6+xz.x*1.1),cos(misc.x*2.1+xz.y))*.03*y*misc.y;
 vec2 pd=xz-plr.xz;float pl=length(pd);b+=pd/max(pl,.1)*smoothstep(1.1,.2,pl)*y*.45*step(abs(T.r-plr.y),1.);
 p.xz+=d*a.x*w+b;p.y+=y*hh*(1.-.35*smoothstep(1.1,.2,pl));P=p;vec3 gn=normalize(vec3(T.y,ny,T.z));N=normalize(gn+vec3(-d.y,0.,d.x)*.18);
 vec3 c=grassCol(xz,B)*(.82+.4*h.y);c=mix(c,mix(vec3(.112,.215,.052),vec3(.36,.285,.095),(.25+.75*h.y)*.85*smoothstep(.42,.66,textureLod(NT,xz*.009,0.).r)),pad);C=c*mix(.42,1.45,y)*mix(.6,1.,S.a);C+=vec3(.05,.045,.0)*smoothstep(.5,.7,gust)*y;K=S.a;gl_Position=VP*vec4(p,1.);}`,
    `in vec3 P,C,N;in float K;out vec4 o;void main(){vec3 n=normalize(N);vec3 V=normalize(cam.xyz-P);vec3 c=shade(C,n,P,K,.3);c+=C*sunC.rgb*.45*pow(max(dot(-V,sunD.xyz),0.),4.);o=vec4(fog(c,P),ground(P));}`],
  flower: [`layout(location=0) in vec3 a;uniform vec4 gp;out vec3 P,C;void main(){int G=int(gp.x);vec2 g=vec2(gl_InstanceID%G,gl_InstanceID/G)-gp.x*.5;vec2 cell=floor(gp.zw/gp.y)+g;vec2 h=h22(cell+71.);vec2 xz=(cell+h)*gp.y;vec4 T=textureLod(HT,hUV(xz),0.),S=textureLod(ST,wUV(xz),0.),B=textureLod(BT,wUV(xz),0.);float ny=sqrt(max(0.,1.-dot(T.yz,T.yz)));
 float f=textureLod(NT,xz*.013,0.).g;float k=step(.60-h.x*.12,f)*step(fract(h.y*7.7),smoothstep(.50,.66,f))*step(.86,ny)*step(2.6,T.r)*step(S.r,.12)*step(S.g,.05)*step(B.r,.2);if(k<.5||B.g>.6&&h.y>.3){gl_Position=vec4(2.,2.,2.,1.);return;}
 float hh=.40+.34*h.y,dc=length(xz-cam.xz);hh*=smoothstep(gp.x*gp.y*.95,gp.x*gp.y*.6,dc);vec3 p=vec3(xz.x,T.r,xz.y);vec2 sw=vec2(sin(misc.x*1.9+xz.x),cos(misc.x*1.5+xz.y))*.07*misc.y;
 if(a.z<.5){p+=vec3(a.x*.22,a.y*hh,0.);p.xz+=sw*a.y;C=vec3(.075,.125,.040);}else{float t=a.x*1.2566+h.x*6.;vec2 d=vec2(cos(t),sin(t)),e=vec2(-d.y,d.x);float s=.044+.026*h.y;vec2 q=a.y<.5?vec2(0.):a.y<1.5?d*.75*s+e*.45*s:a.y<2.5?d*1.25*s:d*.75*s-e*.45*s;p+=vec3(q.x,hh+(a.y>.5?.05:0.),q.y);p.xz+=sw;float z=fract(h.x*7.3+f*3.);C=z<.3?vec3(.46,.07,.04):z<.55?vec3(.62,.34,.08):z<.8?vec3(.70,.62,.46):vec3(.24,.17,.40);if(a.y<.5)C=vec3(1.,.55,.05);}
 P=p;gl_Position=VP*vec4(p,1.);}`, `in vec3 P,C;out vec4 o;void main(){o=vec4(fog(shade(C,vec3(0,1,0),P,1.,.3),P),ground(P));}`],
  water: [`layout(location=0) in vec2 a;out vec3 P;out float D;void main(){vec2 xz=a+floor(cam.xz/4.)*4.;float r=length(a);D=max(abs(xz.x),abs(xz.y))>630.?17.:-textureLod(HT,hUV(xz),0.).r;float t=misc.x;float A=smoothstep(0.,6.,D)*smoothstep(900.,60.,r)*(1.+misc.z);float y=(sin(xz.x*.11+t*.9)+sin(xz.y*.14-t*.75+xz.x*.05)+.6*sin((xz.x-xz.y)*.23+t*1.4))*.13*A;P=vec3(xz.x,y,xz.y);gl_Position=VP*vec4(P,1.);}`,
    `in vec3 P;in float D;out vec4 o;void main(){vec2 u=P.xz;float t=misc.x;float d=max(abs(u.x),abs(u.y))>630.?17.:-texture(HT,hUV(u)).r+P.y;float dist=length(P-cam.xyz);
 vec2 w=(texture(NT,u*.021+t*vec2(.006,.004)).ba-.5)*1.1+(texture(NT,u*.083-t*vec2(.011,-.013)).ba-.5)*.9+(texture(NT,u*.31+t*vec2(-.03,.02)).ba-.5)*.5*exp(-dist*.02);w*=mix(1.,.35,smoothstep(80.,600.,dist))*(.55+.5*misc.z);vec3 n=normalize(vec3(w.x*.42,1.,w.y*.42));vec3 V=normalize(cam.xyz-P);float fr=.03+.97*pow(1.-max(dot(n,V),0.),5.);
 float sh=cloudSh(u)*mix(1.,shadow(P,vec3(0,1,0)),.6);vec3 L=sunC.rgb*sh*(.35+.4*sunD.y)+ambS.rgb*.85;
 vec3 deep=vec3(.007,.026,.115),mid=vec3(.010,.115,.235),shal=vec3(.030,.31,.29);vec3 c=mix(shal,mid,smoothstep(.3,5.,d));c=mix(c,deep,smoothstep(4.,16.,d));c*=L;c+=vec3(.02,.3,.26)*sunC.rgb*max(w.x*.5+P.y*.6,0.)*.35;
 vec3 R=reflect(-V,n);R.y=abs(R.y);vec3 sk=skyBase(R);float cl=texture(NT,R.xz/(R.y+.25)*.12+t*.0015).r;sk+=mix(vec3(0.),sunC.rgb*.16+ambS.rgb*.25,smoothstep(.45,.7,cl)*misc2.y);sk=min(sk,vec3(1.15,1.05,.92));c=mix(c,sk,clamp(fr,0.,1.)*.85);
 c+=sunC.rgb*sh*(pow(max(dot(R,sunD.xyz),0.),260.)*3.5+pow(max(dot(R,sunD.xyz),0.),40.)*.12);c+=glints(P,R);{vec3 g=vec3(0.);float a=max(dot(normalize(R*vec3(1.,.55,1.)),normalize(MOON*vec3(1.,.55,1.))),0.);g+=vec3(1.,.40,.08)*(pow(a,90.)*.5+pow(a,1100.)*3.)*(.10+.9*misc.w)*(.2+.8*sunC.w);float tw=mix(1.,.35,misc.w)*smoothstep(.60,.74,texture(NT,u*.9+t*vec2(.05,.03)).g)*smoothstep(.55,.70,texture(NT,u*.47-t*vec2(.03,.05)).g);g+=(sunC.rgb*pow(max(dot(R,sunD.xyz),0.),9.)*1.3*sh+vec3(1.,.45,.12)*pow(a,16.)*1.6*misc.w)*tw*exp(-dist*.006);c+=g;}
 float nf=texture(NT,u*.16+t*vec2(.01,.02)).g,wv=sin(d*3.2+t*1.15+nf*5.);float foam=smoothstep(.62,.05,d)*smoothstep(.62,.95,wv*.45+nf*.8)*.7+smoothstep(.20,.02,d+(nf-.5)*.18)*.9;foam+=smoothstep(.74,.84,texture(NT,u*.035+t*.004).r+P.y*.35)*smoothstep(.5,.7,nf)*.3*smoothstep(1.,4.,d);foam=clamp(foam,0.,1.);c=mix(c,(sunC.rgb*sh*.62+ambS.rgb)*.92,foam*.85);
 float al=clamp(1.-exp(-max(d,0.)*.95)+fr*.7,0.,1.);al=max(al,foam*.9)*smoothstep(-.02,.06,d);o=vec4(fog(c,P),al);}`],
  sky: [`out vec2 v;void main(){v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,1.,1.);}`,
    CLOUD_GLSL + `in vec2 v;uniform mat4 IV;out vec4 o;void main(){vec4 q=IV*vec4(v,1.,1.);vec3 d=normalize(q.xyz/q.w-cam.xyz);vec3 c=skyBase(d);float N=misc.w,up=smoothstep(-.02,.08,d.y);
 float s=dot(d,sunP.xyz);c+=vec3(1.,.8,.5)*smoothstep(.9992,.9996,s)*14.*sunP.w*(1.-.7*misc.z);
 if(N>.02){vec2 g=vec2(atan(d.z,d.x)*60.,d.y*95.);vec2 id=floor(g),h=h22(id);vec2 f=fract(g)-.2-h*.6;float st=smoothstep(.09,.0,length(f))*step(.84,h.x)*(.25+1.1*h22(id+7.).y*h22(id+7.).y);c+=vec3(.8,.9,1.)*st*N*up*1.3*(1.-misc.z);float band=texture(NT,vec2(d.x+d.y*.6,d.z-d.y*.3)*.35).r;c+=vec3(.010,.015,.026)*smoothstep(.45,.75,band)*N*up;
 }
 if(d.y>.0){float glow=pow(max(s,0.),5.)*.5*sunP.w;vec3 lit=sunC.rgb*.26+ambS.rgb*.70+skyH.rgb*.26+vec3(.9,.22,.05)*glow+vec3(.8,.24,.05)*pow(max(dot(d,MOON),0.),22.)*.05*N,dk=ambS.rgb*.40+skyT.rgb*.80+skyH.rgb*.12;vec4 m=clouds(d,lit,dk);c=mix(c,m.rgb*mix(1.,.55,misc.z),m.a);}
 o=vec4(c,cam.y>0.&&d.y<0.?min(3000.,cam.y/max(-d.y,.0001)):3000.);}`],
  part: [`layout(location=0) in vec2 q;layout(location=1) in vec4 a;layout(location=2) in vec4 b;layout(location=3) in vec4 c;out vec2 U;out vec4 C;out float T,L;uniform vec3 R,Q;void main(){U=q;T=a.w;L=b.w;C=c;vec3 r=R,u=Q;if(T>1.5&&T<3.5){u=vec3(0,1,0);r=normalize(cross(u,cam.xyz-a.xyz+vec3(.001,0,0)));if(T>2.5)u=normalize(vec3(.12,1.,.05));}if(T>4.5&&T<5.5||T>7.5){r=vec3(1,0,0);u=vec3(0,0,1);}float s=sin(b.z),k=cos(b.z);vec2 z=vec2(k*q.x-s*q.y,s*q.x+k*q.y)*b.xy;if(T>3.5&&T<4.5)z*=smoothstep(1.5,5.,length(a.xyz-cam.xyz));gl_Position=VP*vec4(a.xyz+r*z.x+u*z.y,1.);}`,
    `in vec2 U;in vec4 C;in float T,L;out vec4 o;void main(){float d=length(U),a;vec4 c=C;if(T<.5){a=pow(max(0.,1.-d),2.2);}else if(T<1.5){vec2 p=U;p.x*=1.+max(p.y,0.)*1.6;p.y=p.y*.8+.1;float n=texture(NT,vec2(U.x*.12+L,U.y*.10-misc.x*.55+L)).g;a=smoothstep(.95,.1,length(p)+(n-.5)*1.1*(U.y+.8));c.rgb=mix(c.rgb,vec3(2.6,2.,.9)*max(c.r,.3),smoothstep(.55,.0,length(p+vec2(0,.35))));}else if(T<2.5){a=pow(max(0.,1.-abs(U.x)),2.)*(1.-smoothstep(-.2,1.,U.y))*smoothstep(-1.,-.97,U.y)*(.75+.25*sin(U.y*30.-misc.x*3.));}else if(T<3.5){a=(1.-abs(U.x))*(1.-abs(U.y));}else if(T<4.5){a=smoothstep(1.,.85,length(U*vec2(1.,1.9))+U.x*.25);}else if(T<5.5){a=smoothstep(.12,.0,abs(d-.85));}else if(T<6.5){float n=texture(NT,U*.16+L).g;a=smoothstep(1.,.2,d+(n-.5)*.9);}else if(T<7.5){vec2 p=abs(U);a=max(0.,1.-(p.x*p.y*22.+d*1.02));a*=a;}else{a=smoothstep(1.,.05,d);}
 a*=1.;o=c*a;if(o.a+o.r+o.g+o.b<.004)discard;}`],
  down: [`FS`, `in vec2 v;uniform sampler2D A;uniform vec3 px;out vec4 o;void main(){vec2 u=v*.5+.5,e=px.xy;vec3 c=texture(A,u+e*vec2(-1,-1)).rgb+texture(A,u+e*vec2(1,-1)).rgb+texture(A,u+e*vec2(-1,1)).rgb+texture(A,u+e).rgb;c*=.25;c=min(c,vec3(12.));if(px.z>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(px.z,px.z*2.2,l);}o=vec4(c,1.);}`],
  up: [`FS`, `in vec2 v;uniform sampler2D A;uniform vec3 px;out vec4 o;void main(){vec2 u=v*.5+.5,e=px.xy;vec3 c=texture(A,u).rgb*4.+(texture(A,u+vec2(e.x,0)).rgb+texture(A,u-vec2(e.x,0)).rgb+texture(A,u+vec2(0,e.y)).rgb+texture(A,u-vec2(0,e.y)).rgb)*2.+texture(A,u+e).rgb+texture(A,u-e).rgb+texture(A,u+vec2(e.x,-e.y)).rgb+texture(A,u+vec2(-e.x,e.y)).rgb;o=vec4(c/16.,1.);}`],
  comp: [`FS`, `in vec2 v;uniform sampler2D A;uniform sampler2D B;` + INK_GLSL + `uniform vec4 k;uniform vec4 sunS;out vec4 o;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 u=v*.5+.5;vec2 px=1./vec2(textureSize(A,0));vec3 c=texture(A,u).rgb;
 vec3 n=texture(A,u+vec2(0,px.y)).rgb,s=texture(A,u-vec2(0,px.y)).rgb,e=texture(A,u+vec2(px.x,0)).rgb,w=texture(A,u-vec2(px.x,0)).rgb;const vec3 Y=vec3(.3,.6,.1);
 #define TL(x) (dot(x,Y)/(1.+dot(x,Y)))
 float lc=TL(c),ln=TL(n),ls=TL(s),le=TL(e),lw=TL(w),mn=min(lc,min(min(ln,ls),min(le,lw))),mx=max(lc,max(max(ln,ls),max(le,lw)));if(k.w>.5&&mx-mn>max(.03,mx*.12)){vec2 dr=vec2(-(ln+lw)+(ls+le)*1.,(ln+le)-(ls+lw));dr=vec2(abs(ln-ls)>abs(le-lw)?1.:0.,abs(ln-ls)>abs(le-lw)?0.:1.)*px;c=c*.4+(texture(A,u+dr*.75).rgb+texture(A,u-dr*.75).rgb)*.3;}
 else c=max(c*1.16-(n+s+e+w)*.04,0.);
 c*=crease(u);
 c=mix(c,vec3(.020,.013,.014),inkLine(u)*.58);vec3 b=texture(B,u).rgb;c+=b*k.x;if(sunS.z>0.){vec3 g=vec3(0.);vec2 st=(sunS.xy-u)/18.;vec2 q=u;float a=1.;for(int i=0;i<18;i++){q+=st;g+=texture(B,q).rgb*a;a*=.93;}g*=sunS.z*.018;c+=g*.2/(.2+max(g.r,max(g.g,g.b)));}
 c=aces(c*k.y*1.1);float l=dot(c,vec3(.3,.59,.11));float hi=max(c.r,max(c.g,c.b)),pale=1.-(hi-min(c.r,min(c.g,c.b)))/max(hi,.001);c=mix(vec3(l),c,.96+.62*pale);c=mix(c*vec3(.94,1.,1.07),c*vec3(1.015,1.,.98),smoothstep(.02,.55,l));c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.50);vec2 z=v*vec2(.62,.72);c*=1.-.42*dot(z,z)*dot(z,z)*k.z;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.;o=vec4(c,1.);}`]
};
const PR = {}; const VSQ = `out vec2 v;void main(){v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,0.,1.);}`;
function mkProg(n) {
  const p = gl.createProgram(); const sh = [];
  [[gl.VERTEX_SHADER, SRC[n][0] === 'FS' ? VSQ : SRC[n][0]], [gl.FRAGMENT_SHADER, SRC[n][1]]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, HEAD + s); gl.compileShader(o); gl.attachShader(p, o); sh.push(o); });
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(n + ': ' + sh.map(o => gl.getShaderInfoLog(o)).join('\n') + gl.getProgramInfoLog(p));
  const b = gl.getUniformBlockIndex(p, 'F'); if (b !== gl.INVALID_INDEX) gl.uniformBlockBinding(p, b, 0); gl.useProgram(p); const u = { p }; ['NT', 'HT', 'ST', 'BT', 'SH', 'A', 'B'].forEach((k, i) => { const l = gl.getUniformLocation(p, k); if (l) gl.uniform1i(l, i); });
  for (const k of ['base', 'gp', 'IV', 'R', 'Q', 'px', 'k', 'sunS', 'fx']) u[k] = gl.getUniformLocation(p, k); PR[n] = u;
}
const mkTex = (unit, w, h, ifmt, fmt, type, data, filt, wrap, mip) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; };

const BATCH = {}; // name -> {vao,n,ni,buf,cnt,sb,sc}
let instBuf, ubo, terr = {}, waterV, grassV, flowerV, partV, partB, partData, shFB, shTex, hdr = {}, bloom = [];
const UB = new Float32Array(16 * 2 + 11 * 4 + 64), NL = 8;
function glInit(cv) {
  gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true }); if (!gl) return false;
  G.hf = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
  const di = gl.getExtension('WEBGL_debug_renderer_info'), rn = di ? String(gl.getParameter(di.UNMASKED_RENDERER_WEBGL)) : ''; G.soft = /swiftshader|llvmpipe|software|basic render/i.test(rn); G.tier = G.soft ? 0 : 2; G.renderer = rn; return true;
}
const TIER = [{ sh: 1024, g: 108, sp: .48, ms: 0, fl: 50, near: 44 }, { sh: 1536, g: 130, sp: .42, ms: 0, fl: 56, near: 48 }, { sh: 2048, g: 200, sp: .38, ms: 4, fl: 70, near: 62 }];
function glWorld() {
  // tileable noise: r fbm, g fine fbm, b/a wave slopes (a doubles as caustics)
  const N = 256, d = new Uint8Array(N * N * 4), pv = (x, y, p, s) => { const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const h = (a, b) => hash2((a % p + p) % p + s * 131, (b % p + p) % p + s * 57); const A = h(xi, yi), B = h(xi + 1, yi), C = h(xi, yi + 1), D = h(xi + 1, yi + 1); return A + (B - A) * u + (C - A) * v + (A - B - C + D) * u * v; };
  const F = (x, y, p, o, s) => { let r = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { r += a * pv(x * p, y * p, p, s + i); n += a; a *= .5; p *= 2; } return r / n; };
  const wv = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) wv[j * N + i] = F(i / N, j / N, 8, 3, 40);
  const st = (v, k) => clamp((v - .5) * k + .5, 0, 1) * 255; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = (j * N + i) * 4; d[q] = st(F(i / N, j / N, 4, 5, 1), 1.55); d[q + 1] = st(F(i / N, j / N, 16, 3, 20), 1.35); d[q + 2] = clamp(.5 + (wv[j * N + (i + 1) % N] - wv[j * N + (i + N - 1) % N]) * 3.2, 0, 1) * 255; d[q + 3] = clamp(.5 + (wv[(j + 1) % N * N + i] - wv[(j + N - 1) % N * N + i]) * 3.2, 0, 1) * 255; }
  mkTex(0, N, N, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, d, gl.LINEAR, gl.REPEAT, 1);
  const ht = new Float32Array(HS * HS * 4); for (let j = 0; j < HS; j++) for (let i = 0; i < HS; i++) { const q = (j * HS + i) * 4, n = vnorm([hAt(i - 1, j) - hAt(i + 1, j), 5, hAt(i, j - 1) - hAt(i, j + 1)]); ht[q] = H[j * HS + i]; ht[q + 1] = n[0]; ht[q + 2] = n[2]; ht[q + 3] = 1; }
  mkTex(1, HS, HS, gl.RGBA16F, gl.RGBA, gl.FLOAT, ht, gl.LINEAR, gl.CLAMP_TO_EDGE); mkTex(2, SN, SN, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, SPL, gl.LINEAR, gl.CLAMP_TO_EDGE); mkTex(3, 256, 256, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, BIO, gl.LINEAR, gl.CLAMP_TO_EDGE);
  for (const n in SRC) mkProg(n);
  ubo = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, ubo); gl.bufferData(gl.UNIFORM_BUFFER, UB.byteLength, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo); instBuf = gl.createBuffer();
  const buf = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  // terrain grid
  { const v = [], id = (i, j) => j * 33 + i; for (let j = 0; j < 33; j++) for (let i = 0; i < 33; i++) v.push(i, j, 0); const sk0 = v.length / 3; const rim = []; for (let i = 0; i < 32; i++) rim.push([i, 0]); for (let i = 0; i < 32; i++) rim.push([32, i]); for (let i = 32; i > 0; i--) rim.push([i, 32]); for (let i = 32; i > 0; i--) rim.push([0, i]); for (const [i, j] of rim) v.push(i, j, 1);
    terr.vao = gl.createVertexArray(); gl.bindVertexArray(terr.vao); buf(gl.ARRAY_BUFFER, new Float32Array(v)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    const ix = []; terr.lod = []; for (const s of [1, 2, 4, 8]) { const st = ix.length; for (let j = 0; j < 32; j += s) for (let i = 0; i < 32; i += s) ix.push(id(i, j), id(i, j + s), id(i + s, j + s), id(i, j), id(i + s, j + s), id(i + s, j)); for (let k = 0; k < 128; k += s) { const a = rim[k], n = (k + s) % 128, b = rim[n]; ix.push(id(...a), id(...b), sk0 + n, id(...a), sk0 + n, sk0 + k); } terr.lod.push([st, ix.length - st]); } buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix));
    terr.ch = []; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { let mx = -99, mn = 999; for (let b = 0; b <= 32; b++) for (let a = 0; a <= 32; a++) { const h = hAt(i * 32 + a, j * 32 + b); mx = Math.max(mx, h); mn = Math.min(mn, h); } if (mx > -13) terr.ch.push({ i: i * 32, j: j * 32, x: i * 80 + 40 - HALF, z: j * 80 + 40 - HALF, y: (mx + mn) / 2, r: 57 + (mx - mn) / 2 }); } }
  // water: polar grid
  { const v = [0, 0], ix = [], ns = 96, nr = 60; for (let r = 1; r <= nr; r++) { const R = 1.2 * r + Math.pow(r / nr, 5) * 3500; for (let s = 0; s < ns; s++) { const a = s / ns * TAU; v.push(Math.sin(a) * R, Math.cos(a) * R); } } for (let s = 0; s < ns; s++) ix.push(0, 1 + s, 1 + (s + 1) % ns); for (let r = 1; r < nr; r++) for (let s = 0; s < ns; s++) { const a = 1 + (r - 1) * ns + s, b = 1 + (r - 1) * ns + (s + 1) % ns; ix.push(a, a + ns, b + ns, a, b + ns, b); } waterV = { vao: gl.createVertexArray(), n: ix.length }; gl.bindVertexArray(waterV.vao); buf(gl.ARRAY_BUFFER, new Float32Array(v)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix)); }
  const small = m => { const o = { vao: gl.createVertexArray(), n: m.i.length }; gl.bindVertexArray(o.vao); buf(gl.ARRAY_BUFFER, new Float32Array(m.v)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.i)); return o; }; grassV = small(MESH._grass); flowerV = small(MESH._flower);
  for (const k in MESH) { const m = MESH[k]; if (k[0] === '_') continue; const b = BATCH[k] = { vao: gl.createVertexArray(), ni: m.i.length, buf: new Float32Array(16 * 16), cnt: 0, ink: INKED.test(k) ? 1 : -1, sky: k.startsWith('moon') ? 1 : 0, sb: new Float32Array(16 * 16), sc: 0 }; gl.bindVertexArray(b.vao); buf(gl.ARRAY_BUFFER, new Float32Array(m.v)); [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 2, 36], [8, 3, 44]].forEach(([l, s, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, STRIDE * 4, o); }); buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.i)); for (let l = 4; l < 8; l++) { gl.enableVertexAttribArray(l); gl.vertexAttribDivisor(l, 1); } m.v = m.i = null; }
  partV = gl.createVertexArray(); gl.bindVertexArray(partV); buf(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); partB = gl.createBuffer(); partData = new Float32Array(12 * 7000); gl.bindBuffer(gl.ARRAY_BUFFER, partB); gl.bufferData(gl.ARRAY_BUFFER, partData.byteLength, gl.DYNAMIC_DRAW); for (let l = 1; l < 4; l++) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, (l - 1) * 16); gl.vertexAttribDivisor(l, 1); } gl.bindVertexArray(null);
}
function glSize(w, h) {
  const T = TIER[G.tier], rw = Math.max(320, Math.round(w * G.scale)), rh = Math.max(120, Math.round(h * G.scale)); G.w = rw; G.h = rh; const cv = gl.canvas; if (cv.width !== rw || cv.height !== rh) { cv.width = rw; cv.height = rh; }
  for (const o of [hdr.fb, hdr.ms]) if (o) gl.deleteFramebuffer(o); for (const o of [hdr.rc, hdr.rd]) if (o) gl.deleteRenderbuffer(o); if (hdr.tex) gl.deleteTexture(hdr.tex); for (const b of bloom) { gl.deleteFramebuffer(b.fb); gl.deleteTexture(b.t); } bloom = [];
  const IF = G.hf ? gl.RGBA16F : gl.RGBA8, TY = G.hf ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, fbo = t => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; };
  hdr.tex = mkTex(5, rw, rh, IF, gl.RGBA, TY, null, gl.LINEAR, gl.CLAMP_TO_EDGE); hdr.fb = fbo(hdr.tex); hdr.rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, hdr.rd);
  let ms = T.ms; if (ms) { const q = gl.getInternalformatParameter(gl.RENDERBUFFER, IF, gl.SAMPLES); ms = q && q.length ? Math.min(ms, q[0]) : 0; } hdr.ms = null; hdr.rc = null;
  if (ms) { gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.DEPTH_COMPONENT24, rw, rh); hdr.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, hdr.ms); hdr.rc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, hdr.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, IF, rw, rh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, hdr.rc); }
  else gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, rw, rh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, hdr.rd);
  let a = rw >> 1, b = rh >> 1; for (let k = 0; k < 6 && a > 6 && b > 6; k++) { const t = mkTex(6, a, b, IF, gl.RGBA, TY, null, gl.LINEAR, gl.CLAMP_TO_EDGE); bloom.push({ t, fb: fbo(t), w: a, h: b }); a >>= 1; b >>= 1; }
  if (G.shs !== T.sh) { G.shs = T.sh; if (shTex) gl.deleteTexture(shTex); shTex = mkTex(4, T.sh, T.sh, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null, gl.LINEAR, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); if (!shFB) shFB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shFB); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0); }
}
const grow = a => { const b = new Float32Array(a.length * 2); b.set(a); return b; };
function draw(name, m, r = 1, g = 1, b = 1, e = 0, shadow = 1) { // queue one dynamic instance this frame
  const B = BATCH[name]; let o = B.cnt * 16; if (o + 16 > B.buf.length) B.buf = grow(B.buf); const a = B.buf; for (let i = 0; i < 12; i++) a[o + i] = m[i]; a[o + 12] = r; a[o + 13] = g; a[o + 14] = b; a[o + 15] = e; B.cnt++;
  if (shadow) { let q = B.sc * 16; if (q + 16 > B.sb.length) B.sb = grow(B.sb); B.sb.set(a.subarray(o, o + 16), q); B.sc++; }
}
function castShadow(name, m) { const B = BATCH[name], q = B.sc * 16; if (q + 16 > B.sb.length) B.sb = grow(B.sb); B.sb.set(m, q); B.sb.fill(1, q + 12, q + 16); B.sc++; } // shadow only, from a lighter model
function part(x, y, z, type, w, h, rot, life, r, g, b, a) { if (G.partN >= 7000) return; const o = G.partN++ * 12, d = partData; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = type; d[o + 4] = w; d[o + 5] = h; d[o + 6] = rot; d[o + 7] = life; d[o + 8] = r; d[o + 9] = g; d[o + 10] = b; d[o + 11] = a; }
const PL = []; function planes(m) { for (let i = 0; i < 5; i++) { const s = i & 1 ? -1 : 1, k = i >> 1; const p = [m[3] + s * m[k], m[7] + s * m[4 + k], m[11] + s * m[8 + k], m[15] + s * m[12 + k]], l = Math.hypot(p[0], p[1], p[2]); PL[i] = p.map(v => v / l); } }
const vis = (x, y, z, r) => { for (let i = 0; i < 4; i++) { const p = PL[i]; if (p[0] * x + p[1] * y + p[2] * z + p[3] < -r) return false; } return true; };

function m4inv(m) { const r = new Array(16), [a, b, c, d, e, f, g, h, i, j, k, l, n, o, p, q] = m, A = a * f - b * e, B = a * g - c * e, C = a * h - d * e, D = b * g - c * f, E = b * h - d * f, F = c * h - d * g, G2 = i * o - j * n, H2 = i * p - k * n, I = i * q - l * n, J = j * p - k * o, K = j * q - l * o, L = k * q - l * p, t = 1 / (A * L - B * K + C * J + D * I - E * H2 + F * G2);
  r[0] = (f * L - g * K + h * J) * t; r[1] = (c * K - b * L - d * J) * t; r[2] = (o * F - p * E + q * D) * t; r[3] = (k * E - j * F - l * D) * t; r[4] = (g * I - e * L - h * H2) * t; r[5] = (a * L - c * I + d * H2) * t; r[6] = (p * C - n * F - q * B) * t; r[7] = (i * F - k * C + l * B) * t; r[8] = (e * K - f * I + h * G2) * t; r[9] = (b * I - a * K - d * G2) * t; r[10] = (n * E - o * C + q * A) * t; r[11] = (j * C - i * E - l * A) * t; r[12] = (f * H2 - e * J - g * G2) * t; r[13] = (a * J - b * H2 + c * G2) * t; r[14] = (o * B - n * D - p * A) * t; r[15] = (i * D - j * B + k * A) * t; return r; }

/* E: environment {sunD,sunC,ambS,ambG,skyT,skyH,sunP,sunG,time,wind,wet,night,cloud,fogK,expo,glow} ; cam {eye,at,fov} */
function renderFrame(E, cam, P) {
  const T = TIER[G.tier], asp = G.w / G.h, proj = m4persp(cam.fov, asp, .15, 3600), view = m4look(cam.eye, cam.at, [0, 1, 0]), VP = m4mul(proj, view); planes(VP);
  const eye = cam.eye, fw = vnorm([cam.at[0] - eye[0], cam.at[1] - eye[1], cam.at[2] - eye[2]]);
  // shadow frustum centred slightly ahead of the focus point, texel-snapped
  const SR = cam.shR || 58, fl = Math.hypot(fw[0], fw[2]) || 1, cx = P.x + fw[0] / fl * SR * .55, cz = P.z + fw[2] / fl * SR * .55, cy = P.y; const Lv = m4look([E.sunD[0], E.sunD[1], E.sunD[2]], [0, 0, 0], [0, 1, .01]); let lx = Lv[0] * cx + Lv[4] * cy + Lv[8] * cz, ly = Lv[1] * cx + Lv[5] * cy + Lv[9] * cz, lz = Lv[2] * cx + Lv[6] * cy + Lv[10] * cz; const tx = 2 * SR / T.sh; lx = Math.round(lx / tx) * tx; ly = Math.round(ly / tx) * tx; Lv[12] = -lx; Lv[13] = -ly; Lv[14] = -lz; const SM = m4mul(m4ortho(SR, SR, -170, 170), Lv);
  // cull static props
  const glow = E.glow, near = T.near, SR2 = SR * 1.35;
  for (const p of W.props) {
    const dx = p.x - eye[0], dz = p.z - eye[2], dy = p.y - eye[1], d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (p.hide || d > p.d + p.s * 20) continue; if (p.g) p.data[15] = glow;
    if (vis(p.x, p.y + p.r * .5, p.z, p.r * 1.15)) { const L = d > (p.m === 'house' ? near * 2.2 : p.m === 'banyan' ? near * 1.6 : near) && BATCH[p.m + '_l'], B = L || BATCH[p.m], o = B.cnt * 16; if (o + 16 > B.buf.length) B.buf = grow(B.buf); B.buf.set(p.data, o); B.cnt++; }
    if (Math.abs(p.x - cx) < SR2 && Math.abs(p.z - cz) < SR2) { const B = (G.tier < 2 || d > 30) && BATCH[p.m + '_l'] || BATCH[p.m], o = B.sc * 16; if (o + 16 > B.sb.length) B.sb = grow(B.sb); B.sb.set(p.data, o); B.sc++; }
  }
  // lights
  const Ls = G.lights; Ls.sort((a, b) => b.w - a.w); const nl = Math.min(G.tier ? NL : 4, Ls.length);
  UB.set(VP, 0); UB.set(SM, 16); let o = 32; const v4 = (a, w) => { UB[o] = a[0]; UB[o + 1] = a[1]; UB[o + 2] = a[2]; UB[o + 3] = w; o += 4; };
  v4(eye, 0); v4(E.sunD, 0); v4(E.sunC, lanternPower()); v4(E.ambS, 0); v4(E.ambG, 0); v4(E.skyT, E.fogK); v4(E.skyH, E.dusk); v4([E.time, E.wind, E.wet], E.night); v4([P.x, P.y, P.z], 0); v4([nl, E.cloud, SR], E.gloom || 0); v4(E.sunP, E.sunG); for (let i = 0; i < 8; i++) { const l = Ls[i]; v4(i < nl ? [l.x, l.y, l.z] : [0, -999, 0], i < nl ? l.r : 1); } for (let i = 0; i < 8; i++) { const l = Ls[i]; v4(i < nl ? l.c.map(c => c * l.i) : [0, 0, 0], 0); }
  gl.bindBuffer(gl.UNIFORM_BUFFER, ubo); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, UB);
  let tot = 0; for (const k in BATCH) tot += BATCH[k].cnt + BATCH[k].sc; gl.bindBuffer(gl.ARRAY_BUFFER, instBuf); gl.bufferData(gl.ARRAY_BUFFER, Math.max(64, tot * 64), gl.STREAM_DRAW); let off = 0; for (const k in BATCH) { const b = BATCH[k]; if (b.cnt) { gl.bufferSubData(gl.ARRAY_BUFFER, off, b.buf, 0, b.cnt * 16); b.o = off; off += b.cnt * 64; } if (b.sc) { gl.bufferSubData(gl.ARRAY_BUFFER, off, b.sb, 0, b.sc * 16); b.so = off; off += b.sc * 64; } }
  const drawI = (b, n, of) => { gl.bindVertexArray(b.vao); for (let l = 0; l < 4; l++) gl.vertexAttribPointer(4 + l, 4, gl.FLOAT, false, 64, of + l * 16); gl.drawElementsInstanced(gl.TRIANGLES, b.ni, gl.UNSIGNED_SHORT, 0, n); };
  /* shadow pass */
  gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, shFB); gl.viewport(0, 0, T.sh, T.sh); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 3); gl.disable(gl.CULL_FACE);
  gl.useProgram(PR.shadT.p); gl.bindVertexArray(terr.vao); for (const c of terr.ch) if (Math.abs(c.x - cx) < SR + 60 && Math.abs(c.z - cz) < SR + 60) { gl.uniform3f(PR.shadT.base, c.i, c.j, 0); gl.drawElements(gl.TRIANGLES, terr.lod[0][1], gl.UNSIGNED_SHORT, terr.lod[0][0] * 2); }
  gl.useProgram(PR.shad.p); for (const k in BATCH) { const b = BATCH[k]; if (b.sc) drawI(b, b.sc, b.so); } gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindTexture(gl.TEXTURE_2D, shTex);
  /* main pass */
  gl.bindFramebuffer(gl.FRAMEBUFFER, hdr.ms || hdr.fb); gl.viewport(0, 0, G.w, G.h); gl.clearColor(0, 0, 0, 3000); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.CULL_FACE);
  gl.useProgram(PR.inst.p); for (const k in BATCH) { const b = BATCH[k]; if (b.cnt) { gl.uniform2f(PR.inst.fx, b.ink, b.sky); drawI(b, b.cnt, b.o); } }
  gl.useProgram(PR.terrain.p); gl.bindVertexArray(terr.vao); for (const c of terr.ch) { if (!vis(c.x, c.y, c.z, c.r)) continue; const d = hyp(c.x - eye[0], c.z - eye[2]) + Math.max(0, eye[1] - c.y - 40), k = d < 130 ? 0 : d < 260 ? 1 : d < 520 ? 2 : 3; gl.uniform3f(PR.terrain.base, c.i, c.j, 3); gl.drawElements(gl.TRIANGLES, terr.lod[k][1], gl.UNSIGNED_SHORT, terr.lod[k][0] * 2); }
  gl.disable(gl.CULL_FACE); const R = T.g * T.sp * .5, gx = eye[0] + fw[0] / fl * R * .82, gz = eye[2] + fw[2] / fl * R * .82;
  if (eye[1] - groundH(eye[0], eye[2]) < 40) { gl.useProgram(PR.grass.p); gl.uniform4f(PR.grass.gp, T.g, T.sp, gx, gz); gl.bindVertexArray(grassV.vao); gl.drawElementsInstanced(gl.TRIANGLES, grassV.n, gl.UNSIGNED_SHORT, 0, T.g * T.g); gl.useProgram(PR.flower.p); gl.uniform4f(PR.flower.gp, T.fl, 1.15, eye[0] + fw[0] / fl * T.fl * .45, eye[2] + fw[2] / fl * T.fl * .45); gl.bindVertexArray(flowerV.vao); gl.drawElementsInstanced(gl.TRIANGLES, flowerV.n, gl.UNSIGNED_SHORT, 0, T.fl * T.fl); }
  gl.depthMask(false); gl.useProgram(PR.sky.p); gl.uniformMatrix4fv(PR.sky.IV, false, m4inv(VP)); gl.bindVertexArray(partV); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.useProgram(PR.water.p); gl.bindVertexArray(waterV.vao); gl.drawElements(gl.TRIANGLES, waterV.n, gl.UNSIGNED_SHORT, 0);
  if (G.partN) { const n = G.partN; gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.useProgram(PR.part.p); gl.uniform3f(PR.part.R, view[0], view[4], view[8]); gl.uniform3f(PR.part.Q, view[1], view[5], view[9]); gl.bindBuffer(gl.ARRAY_BUFFER, partB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, partData, 0, n * 12); gl.bindVertexArray(partV); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
  gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true); G.partN = 0; for (const k in BATCH) BATCH[k].cnt = BATCH[k].sc = 0; Ls.length = 0;
  if (hdr.ms) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, hdr.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, hdr.fb); gl.blitFramebuffer(0, 0, G.w, G.h, 0, 0, G.w, G.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); }
  /* bloom + composite */
  gl.bindVertexArray(partV); const bindA = t => { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, t); }; let src = hdr.tex, sw = G.w, sh = G.h; gl.useProgram(PR.down.p); bloom.forEach((b, i) => { bindA(src); gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb); gl.viewport(0, 0, b.w, b.h); gl.uniform3f(PR.down.px, 1 / sw, 1 / sh, i ? 0 : (E.thr || 1.15)); gl.drawArrays(gl.TRIANGLES, 0, 3); src = b.t; sw = b.w; sh = b.h; });
  gl.useProgram(PR.up.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = bloom.length - 1; i > 0; i--) { const a = bloom[i], b = bloom[i - 1]; bindA(a.t); gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb); gl.viewport(0, 0, b.w, b.h); gl.uniform3f(PR.up.px, 1 / a.w, 1 / a.h, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, G.w, G.h); gl.useProgram(PR.comp.p); bindA(hdr.tex); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, bloom[0].t);
  const S = E.sunP, sv = [0, 1, 3].map(i => VP[i] * S[0] + VP[4 + i] * S[1] + VP[8 + i] * S[2]); let ray = 0; if (sv[2] > 0 && G.tier) ray = smooth(1.9, .7, Math.max(Math.abs(sv[0] / sv[2]), Math.abs(sv[1] / sv[2]))) * E.sunG; gl.uniform4f(PR.comp.sunS, sv[0] / sv[2] * .5 + .5, sv[1] / sv[2] * .5 + .5, ray, 0); gl.uniform4f(PR.comp.k, .055, E.expo, 1, hdr.ms ? 0 : 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
  G.VP = VP; G.fw = fw;
}
