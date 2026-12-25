'use strict';
/* LENTERA: batik cloth, carved panels, ink outlines and soft dusk clouds, all drawn by shaders */
const CLOTH = { kawung: 1, parang: 2, mendung: 3, carved: 4, thatch: 5, tumpal: 6, brick: 7 };

// c: dyed base colour, q.xy: cloth coordinates, q.z: which motif
const BATIK_GLSL = `
float edge(float d,float w){return smoothstep(w,-w,d);}
vec3 batik(vec3 c,vec3 q){int id=int(q.z+.5);if(id==0)return c;vec2 p=q.xy;float w=clamp(length(fwidth(p))*.8,.004,1.);
 vec3 wax=vec3(.66,.52,.31),ink=c*.16+vec3(.004,.004,.018);float blur=smoothstep(.25,.75,w);
 if(id==1){vec2 g=fract(p)-.5,a=abs(g),r=vec2(a.x+a.y,a.y-a.x)*.7071;float e=length(vec2((r.x-.33)/.27,r.y/.125))-1.;float s=length(vec2((r.x-.33)/.13,r.y/.03))-1.;float k=edge(e,w*5.)*(1.-edge(s,w*9.));k=max(k,edge(length(g)-.045,w));vec3 o=mix(mix(ink,c,.55),wax,k);return mix(o,mix(c,wax,.25),blur);}
 if(id==2){vec2 r=vec2(p.x+p.y,p.y-p.x)*.7071;float b=fract(r.y),x=r.x*1.6+.22*sin(b*6.283)+floor(r.y)*.5;float v=abs(fract(x)-.5);float k=edge(v-.20-.10*sin(b*3.1416),w*1.8);float ln=edge(abs(v-.1)-.022,w*1.5);k=max(k*(1.-ln),edge(.055-min(b,1.-b)*-1.-.11,w));float dv=edge(min(b,1.-b)-.05,w);vec3 o=mix(c,wax,k*(1.-dv));o=mix(o,ink,dv);return mix(o,mix(c,wax,.35),blur);}
 if(id==3){vec2 g=p;g.x+=.5*floor(p.y);vec2 f=vec2(fract(g.x)-.5,fract(p.y));float d=min(length(f-vec2(0,.12))-.02,min(length(f-vec2(-.3,.0)),length(f-vec2(.3,.0)))+.06);float n=clamp(d*7.5,0.,4.99),b=floor(n),h=fract(n);vec3 o=mix(wax*1.15,c,min(b/3.,1.));o=mix(o,ink,step(h,.16)*step(.5,b)*(1.-blur));return mix(o,mix(c,wax,.2),blur);}
 if(id==4){vec2 g=fract(p)-.5;float r=length(g),a=atan(g.y,g.x);float sp=abs(fract(r*5.-a*.31831)-.5);float k=edge(sp-.2,w*3.5)*step(r,.43);float fr=edge(.46-max(abs(g.x),abs(g.y)),w);vec3 o=mix(vec3(.052,.033,.024),vec3(.185,.080,.045),k);o=mix(o,vec3(.30,.215,.115),max(fr,edge(abs(r-.43)-.018,w))*.85);return mix(o,vec3(.125,.062,.038),blur)*mix(vec3(1.),c,.3);}
 if(id==5){float row=floor(p.y),n=fract(sin(dot(vec2(floor(p.x*3.+row*.5),row),vec2(12.9,78.2)))*43758.5);float lip=smoothstep(.0,.35,fract(p.y));vec3 o=c*mix(.42,1.,lip)*(.72+.5*n);return mix(o,c*.82,blur);}
 if(id==7){float row=floor(p.y);vec2 g=vec2(p.x+.5*mod(row,2.),p.y),f=fract(g);float n=fract(sin(dot(floor(g),vec2(12.9,78.2)))*43758.5);float m=max(edge(min(f.x,1.-f.x)-.025,w),edge(min(f.y,1.-f.y)-.07,w));return mix(mix(mix(c*(.62+.62*n),vec3(dot(c,vec3(.33)))*(.8+.5*n),step(.82,n)*.5),c*.40,m),c*.88,blur);}
 vec2 f=vec2(abs(fract(p.x)-.5)*2.,fract(p.y));float t=f.x-(1.-f.y);float k=edge(t,w*2.),l=edge(abs(t+.28)-.05,w*2.);vec3 o=mix(c,wax,k*(1.-l));return mix(o,mix(c,wax,.45),blur);}
`;

// Alpha of the scene picture holds distance: positive on inked things, negative on everything else.
const INKED = /^(gapura|deck|moor|lampstaff|lamp_|rack|kain_|jukung|basket|coir|driftlog|polengwrap|house|gate|portal|panggung|menara|talllamp|shrine|temple|hearth|bale|stall|pole|penjor|flag|umbrella|canoe|boat|sail|glider|dockpost|lamppost|barrel|crates|pots|wheel|kitestand|wreck|scarecrow|sluice|chest|biglantern|moonframe|moontier|f_|staff|cane|ladle|rod|chicken|buffalo|hoof|goat|turtle|gloom|wisp|boss)/;
const INK_GLSL = `
// Contact shade: a point that lies deeper than its surroundings on both sides sits in a crease and gets less light.
float crease(vec2 u){float d=abs(texture(A,u).a);if(d>60.)return 1.;float asp=float(textureSize(A,0).x)/float(textureSize(A,0).y),o=0.;for(int j=0;j<2;j++){float R=(j==0?.34:.13)/max(d,.6);for(int i=0;i<4;i++){float t=float(i)*.7854+float(j)*.39;vec2 k=vec2(cos(t)/asp,sin(t))*R;float a=d-abs(texture(A,u+k).a),b=d-abs(texture(A,u-k).a),lim=.5;a=a>0.?a*exp(-a*a*60.):max(a,-lim);b=b>0.?b*exp(-b*b*60.):max(b,-lim);o+=clamp((a+b)*(j==0?4.:7.)-.04,0.,1.);}}return 1.-.62*clamp(o*.22,0.,1.)*smoothstep(60.,22.,d);}
// 1/distance is linear across any flat surface on screen, so a step in it is an edge and a slanted floor is not.
float inkLine(vec2 u){ivec2 S=textureSize(A,0),c=ivec2(u*vec2(S));int R=max(1,int(float(S.y)/700.+.35));float hit=0.;
 for(int i=0;i<2;i++){ivec2 k=i==0?ivec2(R,0):ivec2(0,R),lo=ivec2(0),hi=S-1;float a=texelFetch(A,clamp(c+k,lo,hi),0).a,b=texelFetch(A,clamp(c-k,lo,hi),0).a,a2=texelFetch(A,clamp(c+2*k,lo,hi),0).a,b2=texelFetch(A,clamp(c-2*k,lo,hi),0).a;
  float p=abs(a),q=abs(b),n=min(p,q);if((p<q?a:b)<0.)continue;float s=(abs(1./p-1./q)-.5*abs(1./a2-1./b2))*2.*n,m=.035+.10/n;s=smoothstep(m*.7,m*1.8,s)*smoothstep(110.,60.,n)/(1.+max(n-18.,0.)*.045);hit+=s*s;}
 return min(sqrt(hit),1.);}
`;

// Cirebon-style clouds: soft noise cut into stacked contour bands with a light rim on each.
const CLOUD_GLSL = `
vec4 clouds(vec3 d,vec3 lit,vec3 dark){vec2 u=d.xz/(d.y+.30);float t=misc.x*.0016;vec2 bend=(textureLod(NT,u*.04+t,3.).rg-.5)*.5;
 float big=textureLod(NT,(u+bend)*vec2(.030,.062)+t,3.).r,fine=textureLod(NT,(u+bend*1.6)*vec2(.085,.21)+t*1.7,2.).g,f=big*.74+fine*.26;
 float lo=mix(.53,.36,misc2.y),a=smoothstep(lo,lo+.20,f);return vec4(mix(lit,dark,smoothstep(.25,1.,a)*.6),a*mix(.34,.85,misc2.y)*smoothstep(.03,.30,d.y));}
`;
