'use strict';
/* LENTERA: what things are made of: weathered wood, plaited bamboo, stone, thatch, lit paper, hair and painted skin */
Object.assign(CLOTH, { wood: 8, plait: 9, stone: 10, paper: 11, hair: 12, raya: 13, sekar: 14, made: 15, linen: 16, culm: 17, rope: 18, poleng: 19, fibre: 20, lurik: 21, skin: 22, sari: 23, louvre: 24 });

// Each material gives a colour, a height in metres (so light catches the relief), a gloss and a self-shadow.
const MATTER_GLSL = `
struct Mat{vec3 c;float h;float gloss;float ao;};
float rnd1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}

// Faces are painted, the way a wayang golek head is: p is in tenths of a metre, y up from the collar.
vec3 paintFace(vec3 c,vec2 p,int who){
 float w=max(fwidth(p.x)+fwidth(p.y),.004);bool man=who==15,old=who==23;
 vec3 ink=vec3(.022,.011,.010);vec2 e=vec2(abs(p.x)-.455,p.y-1.485);float t=e.x/.235;
 float open=who==14?1.08:man?.74:old?.72:1.;
 float up=(.150*open)*(1.-t*t)*(1.+.12*t)+.034*t,lo=-.074*(1.-t*t)+.034*t;
 c*=1.-.20*exp(-dot(e*vec2(2.6,5.),e*vec2(2.6,5.)));                              // the lid sits in shade
 c=mix(c,c*vec3(1.16,.70,.58),.34*exp(-pow(length(vec2(abs(p.x)-.66,p.y-1.17))/.24,2.)));   // cheeks
 float in_=edge(max(max(e.y-up,lo-e.y),abs(e.x)-.235),w);
 vec3 eye=mix(vec3(.62,.55,.46),vec3(.30,.24,.20),smoothstep(-.02,.10,e.y));
 float r=length(e-vec2(-.012,.030));eye=mix(eye,vec3(.070,.028,.012),edge(r-.112,w));eye=mix(eye,ink*.4,edge(r-.060,w));
 eye+=vec3(.85)*edge(length(e-vec2(-.012+.030*sign(p.x),.074))-.022,w*.7);
 c=mix(c,eye,in_);
 float tail=smoothstep(.85,1.45,t),lash=edge(abs(e.y-up-tail*.045)-mix(.017,.004,tail)*(man?.6:1.15),w)*step(-1.02,t)*step(t,1.42);c=mix(c,ink,lash);
 c=mix(c,c*.55,.5*edge(abs(e.y-up-.050)-.005,w)*step(abs(t),.9));                    // fold of the lid
 float bt=(e.x+.01)/.30,by=.285+.060*(1.-bt*bt)+(man?-.012:who==14?.004:.034)*bt+(man?-.02:who==14?0.:-.018);c=mix(c,man?vec3(.085,.075,.070):old?vec3(.16,.145,.135):ink*1.6,edge(abs(e.y-by)-(man?.040:.026)*(1.-.75*smoothstep(-.5,1.,bt)),w)*step(abs(bt),1.)*.92);
 c=mix(c,c*.50,.65*edge(length((vec2(abs(p.x)-.070,p.y-1.010))*vec2(1.,1.7))-.030,w*2.));  // nostrils
 float mw=man?.27:.235,mx=p.x/mw,mid=.800+(man?.030:who==14?.044:.058)*mx*mx,q=p.y-mid;            // mouth
 vec3 lip=c*(who==14?vec3(1.02,.40,.34):man||old?vec3(.84,.60,.54):vec3(.98,.52,.44));
 float ul=.052*(1.-mx*mx)*(1.-.35*exp(-mx*mx*40.)),ll=-.070*(1.-mx*mx*1.25);
 c=mix(c,lip,edge(max(q-ul,ll-q),w)*step(abs(mx),1.)*.9);c=mix(c,c*.28,edge(abs(q)-.007,w)*step(abs(mx),1.06));
 c=mix(c,c*.72,.55*exp(-pow((q+.105)/.030,2.)-pow(p.x/.12,2.)));
 if(old){float a=abs(p.x);c=mix(c,c*.62,.75*edge(abs(length(vec2(a-.10,(p.y-1.02)*.9))-.27)-.007,w)*step(.22,a)*step(p.y,1.08)*step(.80,p.y));   // years of smiling
  for(int k=0;k<3;k++){float f=float(k);c=mix(c,c*.70,.55*edge(abs(e.y+.010-(f-1.)*(.05+.22*(e.x-.25)))-.005,w)*step(.255,e.x)*step(e.x,.40));c=mix(c,c*.74,.50*edge(abs(p.y-1.94-f*.085-.02*cos(p.x*5.+f))-.005,w)*step(a,.44-.05*f));}
  c=mix(c,c*.70,.55*edge(abs(e.y+.115-.05*t*t)-.006,w)*step(abs(t),.95));}
 if(man){vec3 grey=vec3(.17,.155,.145);float sx=abs(p.x)/.30,sy=p.y-.905+.085*sx*sx;c=mix(c,grey,edge(abs(sy)-.040*(1.-sx*.75),w)*step(sx,1.));  // moustache
  c=mix(c,c*.66,.7*edge(abs(length(vec2(abs(p.x)-.10,(p.y-1.02)*.9))-.26)-.006,w)*step(.22,abs(p.x))*step(p.y,1.05)*step(.86,p.y));
  for(int k=0;k<2;k++)c=mix(c,c*.72,.55*edge(abs(p.y-1.96-float(k)*.09-.02*cos(p.x*5.))-.006,w)*step(abs(p.x),.45));}
 return c;}

Mat matter(vec3 c,vec3 q){
 int id=int(q.z+.5);Mat m=Mat(c,0.,0.,1.);if(id==0)return m;vec2 p=q.xy;
 vec2 su=id==8?vec2(.055,.62):id==20?vec2(1.9,.10):id==12?vec2(2.6,.10):id==17?vec2(.9,.10):id==10?vec2(.33):vec2(.45);
 vec4 N=texture(NT,p*su),M=texture(NT,p*su*3.7+.31);float w=clamp(length(fwidth(p))*.8,.0005,1.);float near=1.-smoothstep(.02,.10,w);
 if(id<8){m.c=batik(c,q);if(id==4){vec2 g=fract(p)-.5;float r=length(g),a=atan(g.y,g.x);m.h=.016*smoothstep(.10,.28,abs(fract(r*5.-a*.31831)-.5))*step(r,.43);m.ao=.75;}
  else if(id==7){vec2 g=vec2(p.x+.5*mod(floor(p.y),2.),p.y),f=fract(g);m.h=.014*smoothstep(0.,.10,min(min(f.x,1.-f.x),min(f.y,1.-f.y)))+.010*M.g;m.c*=.8+.4*N.r;}
  else m.c*=.90+.20*M.g;return m;}
 if(id==8){float s=M.g,k=smoothstep(.07,.0,abs(N.g-.52))*smoothstep(.35,.6,N.r);m.c=c*mix(.66,1.22,s)*(.80+.42*N.r);float l=dot(m.c,vec3(.3,.6,.1));m.c=mix(m.c,vec3(l)*vec3(1.08,1.0,.90),.38*smoothstep(.45,.75,N.r));m.c*=1.-.62*k;m.h=.0022*s-.0022*k;m.gloss=.05;return m;}
 if(id==9){vec2 g=floor(p),f=fract(p)-.5;float o=mod(g.x+g.y,2.);float a=o>.5?f.y:f.x,b=o>.5?f.x:f.y;float s=o>.5?rnd1(vec2(g.y,3.)):rnd1(vec2(g.x,9.));float pr=1.-4.*a*a,bd=1.-3.2*b*b;m.c=c*mix(.92,(.46+.62*pr*(.4+.6*bd))*(.76+.44*s),near);m.h=.0040*pr*bd*near;m.gloss=.10;return m;}
 if(id==10){float pit=smoothstep(.40,.28,M.g);m.c=c*(.62+.70*N.r)*(1.-.35*pit);m.h=.026*N.r+.010*M.g;m.ao=.95;return m;}
 if(id==11){float f=fract(p.y),rib=edge(min(f,1.-f)-.045,max(w,.01));m.c=mix(c*(.88+.22*N.g),c*.34,rib*.85);m.h=.010*(1.-pow(abs(f-.5)*2.,3.));return m;}
 if(id==12){m.c=c*(.55+.95*M.g);m.h=.0009*N.g;m.gloss=.42*M.g;return m;}
 if(id>=13&&id<=15||id==23){m.c=paintFace(c*(.97+.06*N.r),p,id);m.gloss=.16;return m;}
 if(id==16){m.c=c*(.86+.28*N.r)*(.96+.08*M.g);m.h=.0004*M.g;return m;}
 if(id==17){float n=fract(p.y),nd=edge(abs(n-.5)-.020,w*1.5);m.c=c*(.74+.46*M.g)*mix(.86,1.08,smoothstep(.5,.0,abs(n-.5)));m.c=mix(m.c,c*.42,nd);m.h=.010*exp(-pow((n-.5)/.03,2.));m.gloss=.22;return m;}
 if(id==18){float s=abs(fract(p.x+p.y)-.5)*2.;m.c=c*mix(.8,.42+.72*s,near)*(.85+.3*M.g);m.h=.007*s*near;return m;}
 if(id==19){vec2 g=mod(floor(p),2.);float v=(g.x+g.y)*.5;vec3 o=mix(vec3(.030,.026,.030),vec3(.66,.60,.50),v>.75?1.:v>.25?.26:0.);m.c=mix(o,vec3(.22,.20,.18),smoothstep(.25,.8,w))*(.88+.22*M.g);m.h=.0004*M.g;return m;}
 if(id==20){float rag=(M.r-.5)*.55+(N.g-.5)*.35,row=p.y+rag,f=fract(row);float lip=smoothstep(.0,.16,f)*smoothstep(1.02,.80,f);float s=M.g*.6+N.g*.4;m.c=c*mix(.38,1.,lip)*(.52+.98*s);m.c=mix(m.c,vec3(.20,.165,.12)*(.6+.8*s),.40*smoothstep(.52,.78,N.r));m.h=.040*f+.026*s;m.ao=mix(.6,1.,lip);return m;}
 if(id==21){float x=fract(p.x),k=edge(abs(x-.5)-.10,w)+edge(abs(x-.22)-.022,w)+edge(abs(x-.78)-.022,w),r=edge(abs(x-.02)-.035,w);vec3 o=mix(c,vec3(.50,.42,.29),clamp(k,0.,1.)*.62);o=mix(o,vec3(.30,.055,.030),r*.8);m.c=mix(o,mix(c,vec3(.40,.33,.23),.24),smoothstep(.2,.7,w))*(.90+.20*M.g);m.h=.0004*M.g;return m;}
 if(id==24){float f=fract(p.y),s=smoothstep(.0,.10,f)*smoothstep(1.,.62,f);m.c=mix(vec3(.018,.013,.010),vec3(.10,.070,.045)*(.6+.8*M.g),mix(s,.6,smoothstep(.3,.9,w)));m.h=.02*f;m.ao=.8;return m;}
 m.c=c*(.96+.08*N.r);m.gloss=.14;return m;}

// Tilt the normal by the slope of the height field, measured on screen.
`;

// Relief from a height in metres, using only what the neighbouring pixels see.
const EMBOSS_GLSL = `
vec3 emboss(vec3 n,vec3 P,float h){vec3 a=dFdx(P),b=dFdy(P),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);float m=length(g),lim=abs(d)*.42;if(m>lim)g*=lim/m;return normalize(abs(d)*n-g);}
`;
