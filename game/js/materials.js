'use strict';
/* LENTERA: what things are made of: weathered wood, plaited bamboo, stone, thatch, lit paper, hair and painted skin */
Object.assign(CLOTH, { wood: 8, plait: 9, stone: 10, paper: 11, hair: 12, raya: 13, sekar: 14, made: 15, linen: 16, culm: 17, rope: 18, poleng: 19, fibre: 20, lurik: 21, skin: 22, sari: 23, louvre: 24 });

// Each material gives a colour, a height in metres (so light catches the relief), a gloss and a self-shadow.
const MATTER_GLSL = `
struct Mat{vec3 c;float h;float gloss;float ao;};
float rnd1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}

// Faces are painted, the way a wayang golek head is: p is in tenths of a metre, y up from the collar.
// FACE holds what the face is doing right now, packed by face() in figures.js: gaze, lids, smile, speech, brows.
float FACE=0.;
vec3 paintFace(vec3 c,vec2 p,int who,out vec2 relief){
 float w=max(fwidth(p.x)+fwidth(p.y),.004),near=1.-smoothstep(.03,.12,w);bool man=who==15,old=who==23,lass=who==14;
 float k=floor(FACE+.5);vec2 gaze;gaze.x=mod(k,32.)/15.-1.;k=floor(k/32.);gaze.y=mod(k,8.)/3.-1.;k=floor(k/8.);float shut=mod(k,8.)/7.;k=floor(k/8.);float grin=mod(k,8.)/7.;k=floor(k/8.);float say=mod(k,8.)/7.;k=floor(k/8.);float brow=mod(k,8.)/3.-1.;
 vec3 ink=vec3(.022,.011,.010);float sd=p.x<0.?-1.:1.;vec2 e=vec2(abs(p.x)-.455,p.y-1.485);float t=e.x/.235,arc=max(1.-t*t,0.);
 float open=lass?.98:man?.74:old?.68:.90,slant=.034*t;
 float top=.150*open*arc*(1.+.12*t)+slant,lo=(-.074+.022*grin)*arc+slant,up=mix(top,lo+.008*arc,shut),fold=top+(old?.030:.046)*(.45+.55*arc);
 c*=1.-.15*exp(-dot(e*vec2(2.6,5.),e*vec2(2.6,5.)));                                          // the lid sits in shade
 c=mix(c,c*vec3(1.16,.70,.58),(.28+.14*grin)*exp(-pow(length(vec2(abs(p.x)-.66,p.y-1.17-.03*grin))/.24,2.)));   // cheeks
 float lid=edge(max(e.y-fold,up-e.y),w*2.)*smoothstep(1.12,.92,abs(t));c=mix(c,c*vec3(.90,.80,.74),lid*.7);       // the lid itself, a little rosier
 /* the eye: shaded white, a ringed iris that catches light at the bottom, and a wet glint */
 float in_=edge(max(max(e.y-up,lo-e.y),abs(e.x)-.235),w),veil=smoothstep(.075,.0,up-e.y);
 vec3 eye=mix(vec3(.56,.49,.40),vec3(.42,.34,.27),smoothstep(.45,1.,abs(t)));eye=mix(eye,vec3(.40,.15,.11),.75*smoothstep(-.76,-.98,t));
 vec2 io=e-vec2(-.010+gaze.x*sd*.060,.024+gaze.y*.032);float r=length(io),ir=lass?.112:.107;
 vec3 iris=mix(vec3(.060,.024,.011),vec3(.185,.082,.030),near*smoothstep(.055,-.085,io.y)*smoothstep(.040,.075,r));
 eye=mix(eye,iris,edge(r-ir-.4*w*(1.-near),w));eye=mix(eye,ink,.80*edge(abs(r-ir+.008)-.010,w));eye=mix(eye,ink*.35,edge(r-.050,w));eye*=1.-.55*veil;
 eye+=vec3(.80)*mix(.45,1.,near)*edge(length(io-vec2(.032*sd,.046))-.021,w*.7)+vec3(.22,.20,.17)*edge(length(io+vec2(.036*sd,.046))-.012,w);
 c=mix(c,eye,in_);
 /* lashes, the crease and the lower rim */
 float tail=smoothstep(.85,1.40,t),lash=edge(abs(e.y-up-tail*.040)-mix(.016,.003,tail)*(man?.62:old?.70:1.05)*(.62+.38*smoothstep(-1.,-.2,t)),w)*step(-1.03,t)*step(t,man?1.10:1.38);c=mix(c,ink,lash*.96);
 c=mix(c,c*.52,.50*edge(abs(e.y-lo)-.004,w)*smoothstep(-.6,.5,t)*step(t,1.));
 c=mix(c,c*.48,.55*edge(abs(e.y-fold)-.004,w)*smoothstep(1.06,.80,abs(t)));
 /* brows: drawn hair by hair, lifting and falling with the mood */
 float bt=(e.x+.01)/.305,by=.288+.056*(1.-bt*bt)+(man?-.016:lass?-.004:old?-.026:.010)*bt+(man?-.018:0.)+.046*brow*(1.-.25*bt),bw=(man?.042:old?.026:.028)*(1.-.78*smoothstep(-.4,1.,bt))*(.55+.45*smoothstep(-1.,-.70,bt));
 float hair=rnd1(vec2(floor((e.x+e.y*.55)*90.),4.)),bm=edge(abs(e.y-by)-bw*(.80+.34*hair*near),w)*step(abs(bt),1.);c=mix(c,man?vec3(.085,.075,.070):old?vec3(.16,.145,.135):ink*1.8,bm*(.80+.14*hair));
 c=mix(c,c*.50,.60*edge(length((vec2(abs(p.x)-.070,p.y-1.010))*vec2(1.,1.7))-.028,w*2.));      // nostrils
 c*=1.-.13*exp(-pow((p.y-.955)/.050,2.)-pow(p.x/.15,2.));                                        // under the nose
 /* the mouth: two lips that part when speaking; a smile widens it and lifts the corners */
 float mw=(man?.262:.236)*(1.+.13*grin-.10*say),mx=p.x/mw,m2=mx*mx,q=p.y-(.800-.012*grin)-((man?.026:.036)+.042*grin)*m2,gap=say*.086*max(1.-m2*1.12,0.),ql=q+gap,on=step(abs(mx),1.);
 vec3 lip=c*(lass?vec3(1.04,.44,.37):man||old?vec3(.86,.62,.55):vec3(1.0,.55,.46));
 float ul=.052*(1.-m2)*(1.-.34*exp(-m2*42.)),ll=-.070*(1.-m2*1.15);
 c=mix(c,lip*.92,edge(max(q-ul,-q),w)*on*.92);c=mix(c,lip*(1.+.22*exp(-pow((ql+.034)/.016,2.)-m2*4.)),edge(max(ql,ll-ql),w)*on*.92);
 c=mix(c,mix(vec3(.045,.012,.010),vec3(.42,.35,.28),edge(-q-.020,w)*step(.35,say)*step(abs(mx),.62)),edge(max(q,-ql),w)*on*step(.02,gap));
 c=mix(c,c*.26,edge(abs(q)-.006*(1.-.5*m2),w)*step(abs(mx),1.05)*(1.-.6*say));
 c=mix(c,c*.62,.55*grin*exp(-pow(length(vec2(abs(p.x)-mw*1.09,q-.004))/.026,2.)));                // the tuck at each corner
 c=mix(c,c*.76,.50*exp(-pow((ql+.105)/.030,2.)-pow(p.x/.12,2.)));
 if(old){float a=abs(p.x);c=mix(c,c*.66,.60*edge(abs(length(vec2(a-.10,(p.y-1.02)*.9))-.27)-.006,w)*step(.22,a)*step(p.y,1.08)*step(.80,p.y));   // years of smiling
  for(int i=0;i<3;i++){float f=float(i);c=mix(c,c*.70,.50*edge(abs(e.y+.010-(f-1.)*(.05+.22*(e.x-.25)))-.004,w)*step(.255,e.x)*step(e.x,.40));c=mix(c,c*.76,.45*edge(abs(p.y-1.94-f*.085-.02*cos(p.x*5.+f))-.004,w)*step(a,.44-.05*f));}
  c=mix(c,c*.72,.50*edge(abs(e.y+.112-.05*t*t)-.005,w)*step(abs(t),.95));}
 if(man){vec3 grey=vec3(.17,.155,.145);float sx=abs(p.x)/.30,sy=p.y-.908-.02*grin*sx+.080*sx*sx,mh=rnd1(vec2(floor(p.x*80.),7.));c=mix(c,grey*(.8+.5*mh),edge(abs(sy)-.040*(1.-sx*.80)*(.82+.36*mh*near),w)*step(sx,1.));  // moustache
  c=mix(c,c*.68,.60*edge(abs(length(vec2(abs(p.x)-.10,(p.y-1.02)*.9))-.26)-.005,w)*step(.22,abs(p.x))*step(p.y,1.05)*step(.86,p.y));
  for(int i=0;i<2;i++)c=mix(c,c*.74,.50*edge(abs(p.y-1.96-float(i)*.09-.02*cos(p.x*5.))-.005,w)*step(abs(p.x),.45));}
 /* carved relief: round lids, a rim over the eye, full lips */
 float round_=1.-smoothstep(.45,1.15,length(vec2(e.x/.27,(e.y-.030)/.165))),lips=max(1.-m2,0.);
 relief.x=near*(.0040*round_+.0014*lid+.0008*bm+lips*(.0030*exp(-pow((q-.024)/.026,2.))+.0036*exp(-pow((ql+.034)/.028,2.))));relief.y=mix(.13,.34,in_*near)+.10*lips*edge(max(q-ul,ll-ql),w);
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
 if(id>=13&&id<=15||id==23){vec2 r;m.c=paintFace(c*(.97+.06*N.r),p,id,r);m.h=r.x;m.gloss=r.y;return m;}
 if(id==16){m.c=c*(.88+.24*N.r)*(.96+.08*M.g);m.h=.0004*M.g+.0055*texture(NT,p*vec2(.030,.085)+.17).r;return m;}
 if(id==17){float n=fract(p.y),nd=edge(abs(n-.5)-.020,w*1.5);m.c=c*(.74+.46*M.g)*mix(.86,1.08,smoothstep(.5,.0,abs(n-.5)));m.c=mix(m.c,c*.42,nd);m.h=.010*exp(-pow((n-.5)/.03,2.));m.gloss=.22;return m;}
 if(id==18){float s=abs(fract(p.x+p.y)-.5)*2.;m.c=c*mix(.8,.42+.72*s,near)*(.85+.3*M.g);m.h=.007*s*near;return m;}
 if(id==19){vec2 g=mod(floor(p),2.);float v=(g.x+g.y)*.5;vec3 o=mix(vec3(.030,.026,.030),vec3(.66,.60,.50),v>.75?1.:v>.25?.26:0.);m.c=mix(o,vec3(.22,.20,.18),smoothstep(.25,.8,w))*(.88+.22*M.g);m.h=.0004*M.g;return m;}
 if(id==20){float rag=(M.r-.5)*.55+(N.g-.5)*.35,row=p.y+rag,f=fract(row);float lip=smoothstep(.0,.16,f)*smoothstep(1.02,.80,f);float s=M.g*.6+N.g*.4;m.c=c*mix(.38,1.,lip)*(.52+.98*s);m.c=mix(m.c,vec3(.20,.165,.12)*(.6+.8*s),.40*smoothstep(.52,.78,N.r));m.h=.040*f+.026*s;m.ao=mix(.6,1.,lip);return m;}
 if(id==21){float x=fract(p.x),k=edge(abs(x-.5)-.10,w)+edge(abs(x-.22)-.022,w)+edge(abs(x-.78)-.022,w),r=edge(abs(x-.02)-.035,w);vec3 o=mix(c,vec3(.50,.42,.29),clamp(k,0.,1.)*.62);o=mix(o,vec3(.30,.055,.030),r*.8);m.c=mix(o,mix(c,vec3(.40,.33,.23),.24),smoothstep(.2,.7,w))*(.90+.20*M.g);m.h=.0004*M.g+.0055*texture(NT,p*vec2(.030,.085)+.17).r;return m;}
 if(id==24){float f=fract(p.y),s=smoothstep(.0,.10,f)*smoothstep(1.,.62,f);m.c=mix(vec3(.018,.013,.010),vec3(.10,.070,.045)*(.6+.8*M.g),mix(s,.6,smoothstep(.3,.9,w)));m.h=.02*f;m.ao=.8;return m;}
 m.c=c*(.96+.08*N.r);m.gloss=.14;return m;}

// Tilt the normal by the slope of the height field, measured on screen.
`;

// Relief from a height in metres, using only what the neighbouring pixels see.
const EMBOSS_GLSL = `
vec3 emboss(vec3 n,vec3 P,float h){vec3 a=dFdx(P),b=dFdy(P),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);float m=length(g),lim=abs(d)*.42;if(m>lim)g*=lim/m;return normalize(abs(d)*n-g);}
`;
