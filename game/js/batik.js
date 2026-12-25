'use strict';
/* LENTERA: batik cloth, carved panels, ink lines and the mega mendung sky, all drawn by shaders */
const CLOTH = { kawung: 1, parang: 2, mendung: 3, carved: 4, thatch: 5, tumpal: 6, brick: 7 };

// c: dyed base colour, q.xy: cloth coordinates, q.z: which motif
const BATIK_GLSL = `
float edge(float d,float w){return smoothstep(w,-w,d);}
vec3 batik(vec3 c,vec3 q){int id=int(q.z+.5);if(id==0)return c;vec2 p=q.xy;float w=clamp(length(fwidth(p))*.8,.004,1.);
 vec3 wax=vec3(.78,.55,.24),ink=c*.16+vec3(.004,.004,.018);float blur=smoothstep(.25,.75,w);
 if(id==1){vec2 g=fract(p)-.5,a=abs(g),r=vec2(a.x+a.y,a.y-a.x)*.7071;float e=length(vec2((r.x-.33)/.27,r.y/.125))-1.;float s=length(vec2((r.x-.33)/.13,r.y/.03))-1.;float k=edge(e,w*5.)*(1.-edge(s,w*9.));k=max(k,edge(length(g)-.045,w));vec3 o=mix(mix(ink,c,.55),wax,k);return mix(o,mix(c,wax,.25),blur);}
 if(id==2){vec2 r=vec2(p.x+p.y,p.y-p.x)*.7071;float b=fract(r.y),x=r.x*1.6+.22*sin(b*6.283)+floor(r.y)*.5;float v=abs(fract(x)-.5);float k=edge(v-.20-.10*sin(b*3.1416),w*1.8);float ln=edge(abs(v-.1)-.022,w*1.5);k=max(k*(1.-ln),edge(.055-min(b,1.-b)*-1.-.11,w));float dv=edge(min(b,1.-b)-.05,w);vec3 o=mix(c,wax,k*(1.-dv));o=mix(o,ink,dv);return mix(o,mix(c,wax,.35),blur);}
 if(id==3){vec2 g=p;g.x+=.5*floor(p.y);vec2 f=vec2(fract(g.x)-.5,fract(p.y));float d=min(length(f-vec2(0,.12))-.02,min(length(f-vec2(-.3,.0)),length(f-vec2(.3,.0)))+.06);float n=clamp(d*7.5,0.,4.99),b=floor(n),h=fract(n);vec3 o=mix(wax*1.15,c,min(b/3.,1.));o=mix(o,ink,step(h,.16)*step(.5,b)*(1.-blur));return mix(o,mix(c,wax,.2),blur);}
 if(id==4){vec2 g=fract(p)-.5;float r=length(g),a=atan(g.y,g.x);float sp=abs(fract(r*5.-a*.31831)-.5);float k=edge(sp-.2,w*3.5)*step(r,.43);float fr=edge(.46-max(abs(g.x),abs(g.y)),w);vec3 o=mix(vec3(.018,.008,.010),vec3(.62,.12,.035),k);o=mix(o,vec3(.80,.46,.09),max(fr,edge(abs(r-.43)-.022,w)));return mix(o,vec3(.30,.10,.035),blur)*mix(vec3(1.),c,.3);}
 if(id==5){float row=floor(p.y),n=fract(sin(dot(vec2(floor(p.x*3.+row*.5),row),vec2(12.9,78.2)))*43758.5);float lip=smoothstep(.0,.35,fract(p.y));vec3 o=c*mix(.42,1.,lip)*(.72+.5*n);return mix(o,c*.82,blur);}
 if(id==7){float row=floor(p.y);vec2 g=vec2(p.x+.5*mod(row,2.),p.y),f=fract(g);float n=fract(sin(dot(floor(g),vec2(12.9,78.2)))*43758.5);float m=max(edge(min(f.x,1.-f.x)-.025,w),edge(min(f.y,1.-f.y)-.07,w));return mix(mix(c*(.68+.6*n),c*.38,m),c*.92,blur);}
 vec2 f=vec2(abs(fract(p.x)-.5)*2.,fract(p.y));float t=f.x-(1.-f.y);float k=edge(t,w*2.),l=edge(abs(t+.28)-.05,w*2.);vec3 o=mix(c,wax,k*(1.-l));return mix(o,mix(c,wax,.45),blur);}
`;

// Alpha of the scene picture holds distance: positive on inked things, negative on everything else.
const INKED = /^(house|gate|portal|panggung|menara|talllamp|shrine|temple|hearth|bale|stall|pole|penjor|flag|umbrella|canoe|boat|sail|glider|dockpost|lamppost|barrel|crates|pots|wheel|kitestand|wreck|scarecrow|sluice|chest|biglantern|moonlantern|h_|staff|cane|ladle|rod|chicken|buffalo|hoof|goat|turtle|gloom|wisp|boss)/;
const INK_GLSL = `
float inkLine(vec2 u,vec2 px){float me=abs(texture(A,u).a),hit=0.;vec2 r=px*max(1.,float(textureSize(A,0).y)/620.);
 for(int i=0;i<8;i++){float t=float(i)*.7854;float n=texture(A,u+vec2(cos(t),sin(t))*r).a;if(n>0.&&me>n*1.035+.10)hit+=1./(1.+max(n-26.,0.)*.011);}
 return clamp(hit*.42,0.,1.);}
`;

// Cirebon-style clouds: soft noise cut into stacked contour bands with a light rim on each.
const MENDUNG_GLSL = `
vec4 mendung(vec3 d,vec3 lit,vec3 dark){vec2 u=d.xz/(d.y+.22);float t=misc.x*.0016;vec2 bend=(texture(NT,u*.05+t).rg-.5)*.35;float f=textureLod(NT,(u+bend)*vec2(.036,.055)+t,2.5).r*.86+textureLod(NT,(u-bend)*.115+t*1.6,2.).r*.14;
 float lo=mix(.545,.38,misc2.y),x=(f-lo)*36.;if(x<0.)return vec4(0.);float b=min(floor(x),5.),h=x-b;float aa=max(fwidth(x),.02);
 vec3 c=mix(mix(lit,dark,.5),dark,b/5.);c=mix(c,lit*1.35,(1.-smoothstep(.13-aa,.13+aa,h))*step(b,4.5)*.85);return vec4(c,smoothstep(0.,aa*2.,x)*smoothstep(.02,.16,d.y));}
`;
