// Le domaine royal d’Obaytar en trois dimensions.
// Le château, l’arène, les remparts et les casernes sont les maquettes du jeu ; le sol est sa carte peinte ;
// les arbres, les gardes et les meubles sont ses dessins. Le nuancier et la trame sont ceux du jeu.
// Repère : x = abscisse du jeu - 2080, z = ordonnée - 4220, y = hauteur.
const routeRooms = [
  ["Dasteorguaska", 0, 2080, 4220],
  ["Dastésparasu", 0.207, 2080, 4599],
  ["Ostiba", 0.365, 2080, 4330],
  ["Skera", 0.56, 2080, 4166],
  ["Skera", 0.747, 2080, 3988],
  ["Daste", 1, 2080, 3682],
];
const cap = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smoothStep = (a, b, t) => {
  const u = cap((t - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const lerp = (a, b, u) => a + (b - a) * u;

// Sept tons par matière, du plus sombre au plus clair (ch/pix.py).
const royalInks = {
  noir: "07080f 0c0e1a 121628 1a2038 242c4a 343e60 4a567c",
  marbre: "4a4d66 6d718c 9799ae bcbac3 dad5d2 f0ebe0 fffdf6",
  marbre2: "5a5c72 8083a0 a8a9ba cdc9cb e8e2da f8f3e8 ffffff",
  ardoise: "080c2c 0d1648 13236c 1b3492 2a4cb8 4a72dc 8cacf4",
  ardoise2: "070a26 0b123e 111e5e 182d80 2541a4 3f62cc 7c9cec",
  or: "4a2a08 7c4e12 ac741c d6a030 f0c654 ffe594 fffbe0",
  pierre: "3a3a40 575760 787780 9a98a0 b8b5b6 d2cdc8 ebe6dc",
  verre: "0a1228 121f42 1c3160 2a4a84 4873ae 82aeda d4ecfc",
  serre: "0c2a2c 15443f 226558 378a72 62b094 a4d8c0 f0fff6",
  plante: "0c2012 16361a 235025 357034 529448 7fbb64 bce494",
  bois: "1c100a 332014 4e3320 6d492b 92694a b98a5c dab384",
  bleu: "0a1240 101e63 172c8a 2242b4 3a62d6 6b90ee b4c8fa",
  fer: "5a5c72 8083a0 a8a9ba cdc9cb e8e2da f8f3e8 ffffff",
  drap: "0a1240 101e63 172c8a 2242b4 3a62d6 6b90ee b4c8fa",
  porte: "2a1508 4a2812 6e401e 94602e b88344 dcae68 f6dca4",
  velours: "080c2c 0d1648 13236c 1b3492 2a4cb8 4a72dc 8cacf4",
  sable: "5a462c 8a7048 a88a5c c4a674 d8be8c e8d2a6 f4e4c0",
  tuile: "3a1410 5c2219 823425 a84a34 c96a4c e39673 f8cdb0",
  paille: "4a3410 70521c 98742c bd9640 d9b65c edd48a fdf2c4",
  balustre: "5a5c72 8083a0 a8a9ba cdc9cb e8e2da f8f3e8 ffffff",
  voute: "060a30 0a1450 10226e 173290 2347b2 3f68d2 86a8f0",
  miroir: "2a3350 44506e 64748f 8c9cb2 b6c3d0 dce5ea ffffff",
  jour: "1c3160 2a4a84 4873ae 82aeda b8dcf4 e4f6ff ffffff",
  flamme: "7c2e08 b8500c e8841c ffb23c ffd868 fff2b0 ffffff",
  laque: "0a1240 0f1c5c 152a80 1d3aa2 2c55c6 5078de 9ab6f6",
  tapis: "080e34 0e1a56 162a7e 1f3da2 3158c4 567fe0 8fb0f2",
  dalle: "36343e 4e4b56 68646d 827d82 9a9492 b0a9a1 c6bfb2",
  peau: "2c1c10 4a3220 6c4c32 90684a b48c68 d2b08c ecd4b4",
  zinc: "2c3440 444e5c 5e6a7a 7c8898 9ca8b4 bec8d0 e2e8ec",
  lampe: "7c4e12 ac741c d6a030 ffd060 ffe594 fff4c8 ffffff",
  eau: "0c2c44 124058 185870 24748c 3c98ac 70c4cc c4f0ec",
};
const inkOrder = Object.keys(royalInks);
const royalPlaces = {
  // salle : x, y, z du milieu puis demi-largeur, hauteur, demi-profondeur
  lamps: [
    [0, 88, -54],
    [-128, 88, -54],
    [128, 88, -54],
    [0, 96, -180],
    [0, 96, -290],
    [-140, 122, -478],
    [140, 122, -478],
    [0, 188, -478],
  ],
  // bassins : x, z, rx, rz
  ponds: [
    [0, 679, 113, 40],
    [466, 563, 86, 35],
    [-1060, -460, 96, 80],
    [0, 379, 44, 44],
    [-430, -574, 29, 25],
  ],
};

function lens(p, aspect, dx = 0, dy = 0, t = 0, flight = 1) {
  // Les points intermédiaires préservent la hauteur libre au-dessus de la fontaine et sous les arcades.
  const portrait = 1 - smoothStep(0.55, 1.35, aspect);
  // Le nom entier reste visible à Ostiba, même avec la parallaxe sur écran vertical.
  const gateDistance = cap(36 + (96 + 18 * smoothStep(0.55, 1, aspect)) / aspect, 148, 275);
  const align = (1 - smoothStep(0.93, 1.58, aspect)) * smoothStep(0.285, 0.352, p) * (1 - smoothStep(0.375, 0.446, p));
  dx *= 1 - 0.88 * align;
  const keys = [
    [0, -65, 241 + 60 * portrait, 1145, -0.165 - 0.06 * portrait, 0.971],
    [0.09, -99, 214, 846, -0.124, 0.98],
    [0.207, -39, 149, 489, -0.087, 1.09],
    [0.27, 2, 111, 330, -0.084, 1.13],
    [0.365, 0, 50 + 10 * portrait, gateDistance, 0.073, 1.13],
    [0.44, 0, 30, 66, 0.037, 1.23],
    [0.51, 0, 27, 2, 0.048, 1.23],
    [0.56, 1, 30, -24, 0.051, 1.24],
    [0.642, 0, 31, -111, 0.019, 1.21],
    [0.747, -4, 32, -176, 0.036, 1.22],
    [0.855, 0, 31, -330, 0.018, 1.19],
    [0.93, 1, 34, -376, 0.075, 1.17],
    [1, 0, 38, -404, 0.15, 1.13],
  ];
  let j = 0;
  while (j < keys.length - 2 && p > keys[j + 1][0]) j++;
  const a = keys[j],
    b = keys[j + 1],
    before = keys[Math.max(0, j - 1)],
    after = keys[Math.min(j + 2, keys.length - 1)],
    f = cap((p - a[0]) / (b[0] - a[0]));
  const spline = (k) => {
    const v = b[0] - a[0],
      m = ((b[k] - before[k]) / (b[0] - before[0])) * v,
      n = ((after[k] - a[k]) / (after[0] - a[0])) * v;
    return lerp(a[k], b[k], f * f * (3 - 2 * f)) + f * (1 - f) * ((1 - f) * m - f * n);
  };
  const out = 1 - smoothStep(0.15, 0.43, p);
  let z = spline(3),
    x = spline(1) + dx * (out * 30 + 2.2) + Math.sin(t * 0.19) * (out * 8 + 0.4),
    y = spline(2) + dy * (2 + out * 8) + Math.sin(t * 0.35) * (0.44 + out * 2.7);
  let yaw = Math.atan2(-x, Math.max(135, z + 130)) + dx * (0.18 - out * 0.125);
  const scale = cap(1.55 / aspect, 0.87, 1.17);
  let angle = spline(4) - dy * 0.063 + out * (0.009 - 0.055 * portrait);
  let span = spline(5) * lerp(1, scale, out) + portrait * (0.36 + 0.2 * out);
  if (p < 0.205) angle += 0.025 * (1 - smoothStep(0, 0.205, p));
  if (flight < 1) {
    // L’arrivée : toute l’île vue du ciel, puis la descente en tournant autour du château.
    const u = 1 - flight,
      e = u * u * (3 - 2 * u);
    const turn = e * 1.9,
      far = lerp(Math.hypot(x, z + 200), 1750, e);
    const X = Math.sin(turn + 0.0001) * far,
      Z = Math.cos(turn) * far - 200;
    x = lerp(x, X, smoothStep(0, 0.35, u));
    z = lerp(z, Z, smoothStep(0, 0.35, u));
    y = lerp(y, 2150, e * e);
    const look = Math.atan2(-x, z + 200);
    yaw = lerp(yaw, look, smoothStep(0, 0.35, u));
    angle = lerp(angle, -Math.atan2(y - 60, Math.hypot(x, z + 200)), smoothStep(0, 0.6, u));
  }
  const s = Math.sin(yaw),
    c = Math.cos(yaw),
    u = Math.sin(angle),
    v = Math.cos(angle);
  const open = smoothStep(0.376, 0.493, p) * 1.5;
  return { eye: [x, y, z], vec: [c, 0, s, -s * u, v, c * u, s * v, u, -c * v], span, aspect, p, open, t };
}

// ---------------------------------------------------------------- les programmes
const glCommon = `
 uniform vec3 eye;
 uniform mat3 basis;
 uniform vec4 lens;      // champ, proportions, ouverture de la porte, temps
 uniform float pass;     // 1 : vue, -1 : reflet
 uniform vec4 climate;   // jour, crépuscule, pluie, brume
 uniform vec4 solar;     // éclair, neige, astre x, astre y
 uniform vec3 inside;    // 1 : la caméra est dans le château
 vec4 project(vec3 p){p.y*=pass;vec3 v=(p-eye)*basis;return vec4(2.*v.x/lens.x/lens.y,2.*v.y/lens.x,v.z*1.0000267-1.6,v.z);}
`;
const glShade = `
 float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float vn(vec2 p){vec2 a=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h2(a),h2(a+vec2(1,0)),u.x),mix(h2(a+vec2(0,1)),h2(a+vec2(1,1)),u.x),u.y);}
 float bayer(vec2 f){ivec2 p=ivec2(f)&3;int k=p.x+p.y*4;const float B[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return B[k]/16.-.47;}
 vec3 zenith(){float d=climate.x,a=climate.y;return mix(vec3(.022,.036,.12),vec3(.2,.44,.84),d)*(1.-.45*climate.z)+a*vec3(.1,.02,.09)+climate.w*.12*d;}
 vec3 horizon(){float d=climate.x,a=climate.y;vec3 c=mix(vec3(.085,.14,.32),vec3(.66,.82,.95),d);c=mix(c,vec3(.98,.55,.33),a*.72*(1.-climate.z*.7));return mix(c,vec3(.5,.56,.62)*(.2+.8*d),clamp(climate.w*.6+climate.z*.5,0.,.85));}
 uniform sampler2D lampMap;
 vec3 lampGlow(vec3 p,vec3 c){vec2 u=(p.xz+vec2(1140.,1080.))/vec2(2280.,2140.);if(min(u.x,u.y)<.004||max(u.x,u.y)>.996)return vec3(0.);float l=texture(lampMap,u).r*exp(-max(p.y-16.,0.)/34.);return mix(c,vec3(dot(c,vec3(.4))),.35)*vec3(1.35,.96,.6)*l*1.15*(1.-smoothstep(.0,.75,climate.x));}
 vec3 hazed(vec3 c,float d){float k=1.-exp(-d*(.00009+.00000001*d+climate.w*.0011+climate.z*.0002));return mix(c,horizon(),clamp(k*(inside.x>.5?0.:1.),0.,.94));}
 // la couleur du jour, posée sur les tons du jeu
 vec3 daylight(vec3 c,float lit){float d=climate.x,a=climate.y*(1.-climate.z*.6);vec3 day=mix(mix(vec3(.25,.33,.62),vec3(.47,.58,.96),lit),vec3(1.),d);day=mix(day,mix(vec3(.62,.5,.72),vec3(1.12,.86,.66),lit),a*.8);day*=1.-.24*climate.z-.1*climate.w;return c*day+solar.x*c*vec3(.7,.8,1.);}
`;
const royalShaders = {
  mesh: [
    `layout(location=0) in ivec4 a;layout(location=1) in ivec3 b;layout(location=2) in vec4 at;layout(location=3) in vec3 size;
 uniform mat4 sun;uniform float shadowPass;
 out vec3 P,Q;out vec3 R;flat out int mat;
 void main(){
  vec3 q=vec3(a.xyz)/8.;Q=q*size;float s=sin(at.w),c=cos(at.w);
  vec3 p=vec3(Q.x*c+Q.z*s,Q.y,Q.z*c-Q.x*s);P=p+at.xyz;mat=b.z;
  vec2 r=vec2(b.xy)/127.;R=vec3(float(a.w)/4.,r.x*c+r.y*s,r.y*c-r.x*s);
  gl_Position=shadowPass>.5?sun*vec4(P,1.):project(P);
 }`,
    `in vec3 P,Q,R;flat in int mat;layout(location=0) out vec4 result;
 uniform sampler2D inks;uniform highp sampler2DShadow shade;uniform mat4 sun;uniform vec3 toSun;uniform vec4 zone;uniform vec3 lamps[8];uniform sampler2D floorMap;
 // zone : 1 percé pour l'entrée, 2 éclairage intérieur, 3 hauteur ajoutée à la trame, 4 lointain
 float sunAt(vec3 p){vec4 q=sun*vec4(p,1.);vec3 s=q.xyz*.5+.5;if(min(s.x,s.y)<.002||max(s.x,s.y)>.998)return 1.;s.z-=.0011;float o=.6/2048.;return .25*(texture(shade,s+vec3(o,o,0.))+texture(shade,s+vec3(-o,o,0.))+texture(shade,s+vec3(o,-o,0.))+texture(shade,s+vec3(-o,-o,0.)));}
 vec3 ink(int m,float t){return texelFetch(inks,ivec2(int(clamp(floor(clamp(t,0.,.999)*7.+bayer(gl_FragCoord.xy)*.62),0.,6.)),m),0).rgb;}
 void room(vec3 p,out vec3 lo,out vec3 hi){if(p.z>-104.5){lo=vec3(-207.,0.,-102.);hi=vec3(207.,136.,-7.);}else if(p.z>-360.5){lo=vec3(-92.,0.,-358.);hi=vec3(92.,158.,-107.);}else{lo=vec3(-207.,0.,-573.);hi=vec3(207.,176.,-363.);}}
 float star(vec2 u){u=fract(u)-.5;return step(abs(u.x)*abs(u.y),.0022)*step(max(abs(u.x),abs(u.y)),.24)+step(max(abs(u.x),abs(u.y)),.045);}
 float lampLight(vec3 p,vec3 n){float v=0.;for(int i=0;i<8;i++){vec3 d=lamps[i]-p;float l=length(d);v+=(.35+.65*max(dot(n,d/l),0.))/(1.+l*l/5200.);}return v;}
 void main(){
  if(zone.x>.5){
   float ax=abs(P.x);
   if(ax<33.&&P.z>-8.&&P.z<25.&&P.y<46.+sqrt(max(0.,1089.-ax*ax)))discard;
   if(ax<206.8&&P.z<-7.2&&P.z>-573.&&P.y<135.8)discard;
  }
  if(pass<0.&&P.y<.4)discard;
  vec3 V=P-eye*vec3(1.,1.,1.);if(pass<0.)V.y=P.y+eye.y;
  float far=length(V);
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));vec3 nl=normalize(cross(dFdx(Q),dFdy(Q)));
  bool tour=abs(R.y)+abs(R.z)>.02;
  if(tour){float h=length(n.xz);vec2 r=normalize(R.yz);n=normalize(vec3(r*h*(dot(r,n.xz)<0.?-1.:1.),n.y));}
  if(dot(n,V)>0.)n=-n;
  if(!tour&&dot(n,V)>0.)n=-n;
  float up=n.y;
  float lit=0.,v,glow=0.;
  int m=mat;
  if(zone.y>.5){
   vec3 lo,hi;room(P,lo,hi);
   v=.4+.1*up+.3*lampLight(P,n);
   vec3 a=min(P-lo,hi-P);float e0=min(a.x,a.z),e1=min(a.y,max(a.x,a.z));float edge=max(min(a.x,a.z),min(max(a.x,a.z),a.y));
   v*=mix(.72,1.,smoothstep(0.,26.,edge));
   v+=climate.x*.16*smoothstep(-363.,-440.,P.z)*(.5+.5*up+.4*step(176.,P.y));
   if(P.y>140.&&P.z<-363.)v+=.2*climate.x;
   v+=climate.x*.14*max(0.,n.z)*0.;
  }else{
   lit=max(dot(n,toSun),0.);if(lit>0.)lit*=sunAt(P+n*.9);
   float amb=.34+.17*up+.07*n.z;
   v=amb+(m<3?.54:.62)*lit*(1.-.55*climate.z-.35*climate.w);
   v*=1.-.16*(1.-smoothstep(0.,24.,P.y));
  }
  float t=.06+.86*pow(clamp(v,0.,1.3),.86);
  // la texture : les mêmes joints, les mêmes ardoises que dans le jeu
  float tx=tour?R.x:(abs(nl.z)>=abs(nl.x)?Q.x:Q.z);float nz=abs(n.y),z=Q.y;
  float near=1.-smoothstep(260.,1100.,far*lens.x);
  if(m==3||m==4||m==28){
   float pas=nz>.93?8.:nz<.5?5.:6.,lg=nz>.93?Q.z:z;if(nz>.5&&nz<=.93)lg=z*1.25;
   float r=floor(lg/pas),f=lg/pas-r,g0=(tx+mod(r,2.)*4.)/8.,c=floor(g0),g=fract(g0);
   t+=((h2(vec2(c+7.,r))-.5)*.17-step(f,.24)*.12+step(.78,f)*.05-step(g,.13)*.05)*mix(.35,1.,near)+(vn(vec2(tx+300.,z)/46.)-.5)*.16;
  }else if(m==1||m==2||m==19){
   if(nz<.6)t+=.1;
   if(m==1&&zone.y>.5){float ve=abs(sin(tx*.05+z*.09+vn(vec2(tx,z)/27.)*8.));t+=(vn(vec2(tx,z)/44.)-.5)*.1-step(ve,.045)*.07*near;}
   else if(m==1&&nz<.5){float r=floor(z/11.),u=tx+mod(r,2.)*12.,c=floor(u/24.);float j=max(step(mod(z,11.),1.1),step(mod(u,24.),1.1));t+=(h2(vec2(c,r+99.))-.5)*.07-j*.075*near+(vn(vec2(tx,z)/60.)-.5)*.1;
    float ve=abs(sin(tx*.11+z*.07+vn(vec2(tx,z)/19.)*7.));t-=step(ve,.05)*.06*near;}
   if(zone.y>.5)t=min(t,.93);
  }else if(m==6||m==26){float l=nz>.7?Q.z:z,r=floor(l/9.),u=tx+mod(r,2.)*8.;t+=(h2(vec2(floor(u/16.)+5.,r))-.5)*.12-max(step(mod(l,9.),1.1),step(mod(u,16.),1.1))*.12*near;}
  else if(m==7){
   float room0=h2(floor(P.xz/vec2(23.,31.))+floor(P.y/34.)*7.);
   t=.2+.26*clamp(mod(z,62.)/62.,0.,1.)+step(mod(tx+z,23.),5.)*.22+step(.3,nz)*.2;
   float night=(1.-climate.x)*step(.3,room0);if(zone.y<.5&&night>.02){glow=night*(.7+.3*room0);}
  }else if(m==8){float q=vn(vec2(Q.x,Q.z+z*.6)/17.)*.5+vn(vec2(Q.x+99.,Q.z+z)/5.)*.5;t=.12+q*.55+step(mod(Q.x+Q.z*.8+z*.4,74.),9.)*.24+max(up,0.)*.14;glow=(1.-climate.x)*.22;if(zone.y>.5){t=.9;glow=.12;}}
  else if(m==9)t=t*.9+(vn((Q.xz+vec2(z,z*.7))/4.)-.5)*.5-.06;
  else if(m==16)t=t*.62+.22+(vn(Q.xz/34.)-.5)*.2+(h2(floor(Q.xz))-.5)*.06;
  else if(m==5||m==29){t=t*.92+.07;vec3 r=reflect(normalize(V),n);t+=.2*pow(max(dot(r,normalize(vec3(-.35,.8,.45))),0.),6.);if(zone.y>.5)t+=.06*sin(P.y*.9+P.x*.3);glow=.06*step(.86,t);}
  else if(m==10||m==14)t+=(h2(floor(vec2(tx/3.,z/9.)))-.5)*.14;
  else if(m==17||m==18)t+=(h2(floor(vec2(tx/6.+mod(floor(z/5.),2.)*.5,z/5.)))-.5)*.16;
  vec3 col;
  if(m==20){
   vec2 u=abs(n.y)>.55||zone.w>.5?P.xz:vec2(abs(n.x)>abs(n.z)?P.z:P.x,P.y);
   t=t*.72+.05;col=ink(m,t);float s=star(u/17.+vec2(0.,.5*mod(floor(u.x/17.),2.)));if(s>.5&&far<900.){float tw=.72+.28*sin(lens.w*1.7+h2(floor(u/17.))*40.);col=ink(5,.55+.4*tw);glow=.3*tw;}
  }else if(m==21){
   // les glaces : le rayon repart dans la salle
   vec3 lo,hi;room(P,lo,hi);vec3 r=reflect(normalize(V),n);vec3 q=((mix(lo,hi,step(0.,r))-P)/(r+1e-5));float k=min(q.x<.5?1e6:q.x,min(q.y,q.z<.5?1e6:q.z));vec3 H=P+r*k;
   col=ink(1,.62+.1*n.z);
   if(H.y<1.5){vec2 f=(H.xz+vec2(212.,580.))/vec2(424.,588.);col=texture(floorMap,f).rgb*.86;}
   else if(H.y>hi.y-2.)col=ink(20,.42);
   else{float w=abs(r.x)>abs(r.z)?H.z:H.x;float g=mod(w+(lo.z<-300.?0.:9.),34.);col=H.y<32.?ink(15,.5):g<5.?ink(5,.72):H.y<104.?ink(21,.42+.1*step(17.,g)):ink(2,.7);}
   float s=0.;for(int i=0;i<8;i++){vec3 d=lamps[i]-P;float a=dot(d,r);if(a>0.&&a<k+40.){float e=length(d-r*a);s+=smoothstep(17.,2.,e)*.9+.22/(1.+e*e*.004);}}
   col+=vec3(1.,.8,.45)*min(s,1.4);glow=min(.7,s*.42);col=mix(col,vec3(.82,.9,1.),.12+.14*step(mod(tx+P.y*.8,37.),5.));
  }else if(m==22){
   vec3 sky=mix(vec3(.13,.2,.5),vec3(.86,.95,1.),climate.x);sky=mix(sky,vec3(1.,.66,.4),climate.y*.7);col=sky*(.8+.2*vn(P.xy/9.));glow=.16+.5*climate.x+.3*climate.y;
   vec2 g=abs(n.y)>.6?P.xz:vec2(abs(n.x)>abs(n.z)?P.z:P.x,P.y);if(step(mod(g.y,20.),1.2)>.5){col=ink(5,.7);glow=0.;}
  }else if(m==24){vec2 u=vec2(tx,z)/13.;u.x+=.5*mod(floor(u.y),2.);vec2 f=fract(u)-.5;float d=length(f*vec2(1.,.8)),l=step(d,.3)-step(d,.2)+step(d,.09)+step(abs(f.x),.05)*step(abs(f.y),.42);t=t*.62+.05+.17*l;col=ink(m,t);}
  else if(m==25){t=t*.75+.04;col=ink(m,t);vec2 u=P.xz/11.;if(star(u+vec2(.5*mod(floor(u.y),2.),0.))>.5)col=ink(5,.78);}
  else if(m==7&&glow>.02){col=mix(ink(7,t),ink(29,.5+.24*vn(vec2(tx,z)/11.)),min(1.,glow*1.5));}
  else col=ink(m,t);
  if(zone.y>.5){col*=mix(vec3(.96,.93,.98),vec3(1.05,1.,.92),clamp(v,0.,1.));if(m==20||m==22||m==21){}else glow=max(glow,0.);}
  else{vec3 c=daylight(col,clamp(lit*1.4,0.,1.))+lampGlow(P,col);
   // les projecteurs au pied des façades du château
   if(zone.z>.5){float nt=1.-smoothstep(0.,.75,climate.x);c+=col*vec3(1.18,.92,.62)*nt*(.62*exp(-P.y/95.)+.24*exp(-abs(P.y-190.)/120.))*(.35+.65*(1.-abs(n.y)));}
   col=mix(c,col,clamp(glow*1.6,0.,1.));if(m==7)glow*=.55;if(solar.y>.01&&m!=7){float s=smoothstep(.34,.6,up+(vn(P.xz/13.)-.5)*.6)*solar.y;col=mix(col,daylight(ink(2,.78+.12*lit),lit),s);}col=hazed(col,far);}
  result=vec4(col,clamp(glow,0.,1.));
 }`,
  ],
  land: [
    `uniform vec4 field;out vec3 P;void main(){vec2 u=vec2(gl_VertexID&1,gl_VertexID>>1);P=vec3(mix(field.x,field.z,u.x),0.,mix(field.y,field.w,u.y));gl_Position=project(P);}`,
    `in vec3 P;layout(location=0) out vec4 result;
 uniform sampler2D nearMap,farMap,coast,mirror,floorMap;uniform highp sampler2DShadow shade;uniform mat4 sun;uniform vec4 ponds[5];uniform vec3 lamps[8];uniform vec2 screen;
 float sunAt(vec3 p){vec4 q=sun*vec4(p,1.);vec3 s=q.xyz*.5+.5;if(min(s.x,s.y)<.002||max(s.x,s.y)>.998)return 1.;s.z-=.0009;float o=.6/2048.;return .25*(texture(shade,s+vec3(o,o,0.))+texture(shade,s+vec3(-o,o,0.))+texture(shade,s+vec3(o,-o,0.))+texture(shade,s+vec3(-o,-o,0.)));}
 vec3 steps(vec3 c,float n){return floor(c*n+.5+bayer(gl_FragCoord.xy)*.8)/n;}
 void main(){
  float t=lens.w;vec3 V=P-eye;float far=length(V);vec3 e=V/far;vec2 uvS=gl_FragCoord.xy/screen;
  if(inside.y>.5){
   // dedans : le vrai carrelage du château, ciré
   if(abs(P.x)>209.||P.z>8.||P.z<-576.)discard;
   vec2 f=(P.xz+vec2(212.,580.))/vec2(424.,588.);vec3 c=texture(floorMap,f).rgb;
   float v=.62;for(int i=0;i<8;i++){vec3 d=lamps[i]-P;float l=dot(d,d);v+=.34*(.35+.65*d.y/sqrt(l))/(1.+l/5200.);}
   v+=climate.x*.14*smoothstep(-363.,-440.,P.z);
   float blue=smoothstep(.12,.3,c.b-c.r);vec3 r=texture(mirror,uvS+(vn(P.xz*.6)-.5)*.004).rgb;float fr=pow(1.-max(-e.y,0.),3.);
   c=steps(c*v,18.);c=mix(c,r,(1.-blue)*(.12+.42*fr));result=vec4(c,0.);return;
  }
  vec2 uN=(P.xz+vec2(1140.,1080.))/vec2(2280.,2140.),uM=(P.xz+vec2(4192.,4284.))/vec2(8320.,8896.);
  vec2 aN=abs(uN-.5),aM=abs(uM-.5);float inN=1.-smoothstep(.485,.4985,max(aN.x,aN.y)),inM=step(max(aM.x,aM.y),.4995);
  float sd=inM>.5?(texture(coast,uM).r-.5)*170.:-90.;
  vec3 c=texture(farMap,uM).rgb;if(inN>0.)c=mix(c,texture(nearMap,uN).rgb,inN);
  float water=1.-smoothstep(-1.5,1.5,sd),pond=0.;
  for(int i=0;i<5;i++){vec2 q=(P.xz-ponds[i].xy)/ponds[i].zw;pond=max(pond,1.-smoothstep(.9,1.,length(q)));}
  float lit=sunAt(P+vec3(0.,.6,0.));float w=max(water,pond);
  vec3 col=c;
  float cloud=smoothstep(.45,.75,vn(P.xz/640.+vec2(t*.012,t*.007)));
  col*=mix(.6,1.05,lit)*(1.-.13*cloud*climate.x);
  col=daylight(col,lit)+lampGlow(vec3(P.x,0.,P.z),c);
  float glow=0.;
  if(solar.y>.01){float s=solar.y*(1.-w)*smoothstep(.2,.62,vn(P.xz/23.)*.6+vn(P.xz/6.)*.4+.18);col=mix(col,daylight(vec3(.93,.95,1.)*mix(.72,1.,lit),lit),s*.9);}
  if(w>.01){
   // l'eau : deux trains de vagues, l'écume au bord, le reflet du château
   vec2 p=P.xz;float k=clamp(1.-far/2600.,.0,1.);
   float a=vn(p/19.+vec2(t*.32,t*.2)),b=vn(p/8.3-vec2(t*.41,-t*.27)),d=vn(p/47.+vec2(-t*.1,t*.13));
   vec2 sl=vec2(a-.5,b-.5);
   vec3 deep=mix(vec3(.035,.2,.33),vec3(.1,.44,.52),smoothstep(-80.,-4.,sd));if(pond>water)deep=c*.95;
   float wave=a*.5+b*.3+d*.35;deep*=.78+.44*wave;
   vec3 wat=daylight(deep,.8);
   float fr=.06+.62*pow(1.-max(-e.y,0.),3.5);
   vec2 uvR=uvS+sl*vec2(.012,.03)*(.4+.6*k);
   vec3 r=pass>0.?texture(mirror,clamp(uvR,.002,.998)).rgb:horizon();
   wat=mix(wat,r,clamp(fr,0.,.72));
   vec3 hs=normalize(vec3(solar.z,.2,-1.));float sp=pow(max(0.,dot(reflect(e,normalize(vec3(sl.x*.5,1.,sl.y*.5))),hs)),60.);
   wat+=sp*mix(vec3(.5,.6,.9),vec3(1.,.86,.6),max(climate.x,climate.y))*.7;glow+=sp*.5;
   if(water>pond){float fo=smoothstep(-26.,-2.,sd)*step(.56,vn(p/7.+vec2(t*.16,0.))+.32*sin(sd*.36+t*1.1)+.12*smoothstep(-9.,0.,sd));wat=mix(wat,daylight(vec3(.93,.98,1.),lit),fo*.72);}
   wat+=step(.86,b*.6+a*.5)*.07*climate.x;
   col=mix(col,steps(wat,20.),w);
  }
  if(climate.z>.02&&w<.5){float fr=pow(1.-max(-e.y,0.),3.);vec3 r=texture(mirror,uvS+(vn(P.xz*.4)-.5)*.01).rgb;col=mix(col*(1.-.2*climate.z),r,fr*.5*climate.z);}
  result=vec4(hazed(col,far),glow);
 }`,
  ],
  sprite: [
    `layout(location=0) in vec3 at;layout(location=1) in vec2 size;layout(location=2) in vec4 uv;layout(location=3) in float kind;
 uniform mat4 sun;uniform float shadowPass;uniform vec3 toSun;uniform vec2 sheet;
 out vec2 T;out vec3 P,B;flat out float K;
 void main(){vec2 u=vec2(gl_VertexID&1,gl_VertexID>>1);K=kind;
  vec3 r=shadowPass>.5?normalize(vec3(toSun.z,0.,-toSun.x)):vec3(basis[0].x,0.,basis[0].z);r=normalize(r);
  if(kind==4.)r=vec3(1.,0.,0.);if(kind==6.)r=vec3(0.,0.,at.x>0.?1.:-1.);
  float sway=kind==1.?sin(lens.w*1.3+at.x*.05+at.z*.03)*1.3*u.y:0.;
  B=at;P=at+r*((u.x-.5)*size.x+sway)+vec3(0.,u.y*size.y,0.);
  T=vec2(uv.x+uv.z*u.x,uv.y+uv.w*(1.-u.y));gl_Position=shadowPass>.5?sun*vec4(P,1.):project(P);}`,
    `in vec2 T;in vec3 P,B;flat in float K;layout(location=0) out vec4 result;uniform sampler2D atlas;uniform highp sampler2DShadow shade;uniform mat4 sun;uniform float shadowPass;uniform vec3 lamps[8];uniform vec4 zone;
 float sunAt(vec3 p){vec4 q=sun*vec4(p,1.);vec3 s=q.xyz*.5+.5;if(min(s.x,s.y)<.002||max(s.x,s.y)>.998)return 1.;s.z-=.004;return texture(shade,s);}
 void main(){vec4 c=texelFetch(atlas,ivec2(floor(T)),0);if(c.a<.5)discard;if(shadowPass>.5){result=vec4(0.);return;}
  if(pass<0.&&P.y<.3)discard;
  vec3 V=P-eye;float far=length(V);if(far<34.&&bayer(gl_FragCoord.xy)+.5<1.-(far-16.)/18.)discard;
  float g=0.,warm=smoothstep(.55,.95,c.r)*smoothstep(.45,.8,c.g)*step(c.b+.12,c.r);
  if(zone.y>.5){float v=.66;for(int i=0;i<8;i++){vec3 d=lamps[i]-P;v+=.26/(1.+dot(d,d)/5200.);}c.rgb*=v*vec3(1.03,1.,.95);if(K==5.&&P.y>30.)g=warm*(.5+.2*sin(lens.w*9.+B.x));result=vec4(c.rgb,g);return;}
  float lit=sunAt(B+vec3(0.,max(P.y-B.y,6.),0.));
  vec3 col=daylight(c.rgb*mix(.68,1.03,lit),lit)+lampGlow(P,c.rgb);float nt=1.-smoothstep(0.,.75,climate.x);
  if(K==2.){g=warm*nt;col=mix(col,c.rgb*1.25,warm*nt);}
  if(K==4.){col=mix(col,c.rgb*(1.+.25*warm),nt*.92);g=warm*nt*.42;}
  if(solar.y>.01&&K==1.)col=mix(col,daylight(vec3(.94,.96,1.),lit),solar.y*step(.52,vn(floor(T)/3.)*.7+.45*(P.y-B.y)/60.)*.8);
  result=vec4(hazed(col,far),g);}`,
  ],
  flag: [
    `layout(location=0) in vec4 at;layout(location=1) in vec4 uv;uniform vec2 sheet;uniform vec4 wind;out vec2 T;out vec3 P;out float fold;
 void main(){int i=gl_VertexID;vec2 u=vec2(float((i>>1)+(i&1))/16.,0.);int q=i;u=vec2(float(q>>1)/16.,float(q&1));float w=at.w,h=w*.625;
  float ph=lens.w*4.2-u.x*6.6+at.x*.02,am=u.x*w*.075*(1.+climate.z);P=at.xyz+vec3(u.x*w*.97,(u.y-1.)*h-u.x*u.x*w*.06+sin(ph*.7)*u.x*.8,sin(ph)*am);fold=cos(ph)*u.x;
  T=vec2(uv.x+uv.z*u.x,uv.y+uv.w*(1.-u.y));gl_Position=project(P);}`,
    `in vec2 T;in vec3 P;in float fold;layout(location=0) out vec4 result;uniform sampler2D atlas;uniform vec4 uvLimit;void main(){if(pass<0.&&P.y<.3)discard;vec3 c=texelFetch(atlas,ivec2(floor(T)),0).rgb;c*=1.+.7*(1.-climate.x);c*=.94+.2*floor(fold*2.+.5)*.5;result=vec4(hazed(daylight(c,1.),length(P-eye)),0.);}`,
  ],
  spark: [
    `uniform vec4 mode;uniform vec2 screen;out vec4 C;
 float h(float n){return fract(sin(n*12.9898)*43758.5453);}
 uniform vec4 burst;uniform vec4 tint;
 void main(){float i=float(gl_VertexID),a=h(i),b=h(i+91.),d=h(i+7.3),t=lens.w;vec3 p;float s=1.;C=vec4(1.);
  if(mode.x>2.5){ // feux d'artifice : une fusée qui monte, puis une gerbe et ses traînes
   float age=mode.y,k=floor(mod(i,4.));
   if(age<0.){float u=1.+age/1.15-k*.012-d*.05;p=burst.xyz-vec3(sin(u*9.)*3.,(1.-u)*(1.-u)*burst.y*.86,0.);if(i>26.||u<0.)p.y=-9.;C=vec4(1.,.82,.5,.6*(1.-d));s=7.;}
   else{float n=floor(i/4.),q=h(n+burst.w),z=h(n+burst.w+31.)*2.-1.,w=q*6.2832,r=sqrt(max(0.,1.-z*z));vec3 dir=vec3(cos(w)*r,z,sin(w)*r);
    if(mode.z>.5&&mode.z<1.5)dir=normalize(vec3(cos(w),sin(w)*.32,sin(w)*.95))*(.86+.14*z);
    float late=max(0.,age-k*.055),push=mode.w*(1.-exp(-late*2.7))*(.8+.2*h(n+5.));p=burst.xyz+dir*push-vec3(0.,(mode.z>1.5?62.:34.)*late*late,0.);
    float life=(mode.z>1.5?3.:2.25)*(.72+.28*h(n+12.)),f=1.-late/life;if(f<=0.||p.y<2.)p.y=-9.;
    float wink=f<.4?step(.45,h(n+floor(t*14.))):1.;C=vec4(mix(tint.rgb,vec3(1.),smoothstep(.82,1.,f))*(1.-.2*k),(.95-.2*k)*f*wink);if(wink<.5)p.y=-9.;s=(9.-k*1.3)*(.55+.45*f);}
  }else
  if(mode.x<.5){ // jets de la fontaine
   float k=fract(t*(.42+.1*b)+a),ang=a*61.+floor(i/9.)*.698,ring=step(.55,b);float v=k*1.15;float r0=mix(12.,27.,ring),h0=mix(73.,48.,ring),sp=mix(15.,17.,ring);
   p=vec3(cos(ang)*(r0+sp*v),h0+ (ring>.5?14.:24.)*v-52.*v*v,379.+sin(ang)*(r0+sp*v));if(p.y<13.)p.y=-9.;C=vec4(daylightless(b),.12);s=.9+.7*d;
  }else if(mode.x<1.5){ // flocons
   vec3 c=vec3(320.,240.,320.);p=vec3(a,b,d)*c;p.y-=t*(15.+13.*a);p.x+=sin(t*.6+i)*9.+t*7.;p.z+=cos(t*.45+i*1.7)*8.;p=eye+mod(p-eye,c)-c*.5;if(p.z<16.&&abs(p.x)<560.&&p.z>-590.&&p.y<170.)p.y=-9.;C=vec4(vec3(.96,.98,1.)*mix(.55,1.,climate.x),.08);s=1.1+.9*d;
  }else{ // poussière d'or dans les salles
   vec3 c=vec3(180.,120.,200.);p=vec3(a,b,d)*c;p.y+=t*(1.3+a);p.x+=sin(t*.3+i)*7.;p.z+=cos(t*.22+i)*9.;p=eye+mod(p-eye,c)-c*.5;if(p.z>-10.||p.y<1.||p.y>130.)p.y=-9.;C=vec4(1.,.86,.52,.5*(.4+.6*sin(t*1.4+i)));s=.34;}
  gl_Position=project(p);if(p.y<-5.||(mode.x>.5&&mode.x<1.5&&gl_Position.w<46.))gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=clamp(s*screen.y/lens.x/max(gl_Position.w,1.),1.,mode.x<.5?5.:mode.x<1.5?6.:mode.x<2.5?2.:4.);}`,
    `in vec4 C;layout(location=0) out vec4 result;void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.27)discard;result=C;}`,
  ],
  rain: [
    `uniform vec2 screen;out float A;float h(float n){return fract(sin(n*12.9898)*43758.5453);}
 void main(){float i=float(gl_InstanceID),t=lens.w;vec3 c=vec3(300.,220.,300.);vec3 p=vec3(h(i),h(i+91.),h(i+7.3))*c;p.y-=t*(230.+60.*h(i+3.));p.x+=t*30.;p=eye+mod(p-eye,c)-c*.5;vec2 u=vec2(gl_VertexID&1,gl_VertexID>>1);if(p.z<16.&&abs(p.x)<560.&&p.z>-590.&&p.y<170.)p.y=-99.;
  vec3 r=vec3(basis[0].x,0.,basis[0].z);float w=dot(p-eye,basis[2]);if(w<40.)p.y=-999.;p+=r*(u.x-.5)*max(.26,w*lens.x/screen.y*1.02)+vec3(-1.4,9.,0.)*u.y;A=u.y;gl_Position=project(p);}`,
    `in float A;layout(location=0) out vec4 result;void main(){if(bayer(gl_FragCoord.xy)+.5>.3+.3*A)discard;result=vec4(mix(vec3(.4,.5,.74),vec3(.84,.9,.98),climate.x),.0);}`,
  ],
  sky: [
    `out vec2 u;void main(){u=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(u,.99999,1.);}`,
    `in vec2 u;layout(location=0) out vec4 result;uniform vec4 orb;uniform float bolt;
 float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vn(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return v;}
 void main(){vec3 d=normalize(basis*vec3(u.x*lens.x*lens.y*.5,u.y*lens.x*.5,1.));if(pass<0.)d.y=-d.y;float t=lens.w,y=max(d.y,0.);
  vec3 c=mix(horizon(),zenith(),pow(clamp(y*1.7,0.,1.),.62));float glow=0.;float night=1.-smoothstep(.0,.5,climate.x+climate.y*.4),clear=1.-clamp(climate.z*.9+climate.w*.6,0.,1.);
  float day=climate.x;
  // l'astre, son halo
  float a=acos(clamp(dot(d,orb.xyz),-1.,1.));vec3 so=mix(vec3(.86,.92,1.),mix(vec3(1.,.96,.82),vec3(1.,.7,.42),climate.y),max(day,climate.y));
  c+=so*(exp(-a*7.)*.34+exp(-a*26.)*.3)*clear*(.35+.65*max(day,climate.y));
  // étoiles, aurore boréale
  if(night>.02&&d.y>.0){vec2 s=vec2(atan(d.x,-d.z)*150.,d.y*190.);vec2 g=floor(s);float r=h2(g);if(r>.985){float tw=.6+.4*sin(t*(1.+r*3.)+r*900.);c+=night*clear*tw*vec3(.8,.88,1.)*(r-.985)*66.*step(length(fract(s)-.5),.42);}
   float x=atan(d.x,-d.z)*2.4;float band=0.;for(int i=0;i<3;i++){float f=float(i);float w=.2+.09*f+.075*sin(x*1.3+t*.06+f*2.)+.05*vn(vec2(x*2.+t*.07,f*9.));float k=(d.y-w)/(.16+.05*f);float ray=.45+.55*vn(vec2(x*16.+f*40.+sin(t*.11)*3.,t*.16));band+=ray*smoothstep(0.,.07,k)*exp(-max(k,0.)*2.7)*(.5-.1*f);}
   vec3 au=mix(vec3(.1,.95,.62),vec3(.28,.42,1.),smoothstep(.2,.55,d.y));c+=au*band*night*clear*1.15;glow+=band*night*clear*.34;}
  // nuages à trois tons
  if(d.y>.005){vec2 p=d.xz/(d.y+.16)*1.25+vec2(t*.006,t*.0035);float n=fbm(p)+.12*climate.z+.1*climate.w,s=fbm(p+vec2(.09,-.13));float cov=smoothstep(.52-.2*(1.-clear)+.07*night*clear,.6-.16*(1.-clear)+.07*night*clear,n)*smoothstep(.0,.09,d.y);
   float b=bayer(gl_FragCoord.xy)*.16;float tone=floor(clamp((n-s)*3.4+.55+b,0.,.99)*4.)/3.;vec3 lo=mix(vec3(.09,.12,.25),vec3(.62,.72,.86),day),hi=mix(vec3(.2,.26,.46),vec3(1.,1.,1.),day);lo=mix(lo,vec3(.62,.36,.5),climate.y*.75);hi=mix(hi,vec3(1.,.76,.56),climate.y*.85);vec3 cl=mix(lo,hi,tone)*(1.-.42*climate.z);c=mix(c,cl,cov*mix(.86,.6,night));glow*=1.-cov;}
  float disc=1.-smoothstep(.034,.037,a);if(night>.5){vec2 q=vec2(a);disc*=1.-.0*q.x;}
  if(disc>0.&&clear>.3){float cr=night*step(.55,vn(d.xy*90.))*.14;c=mix(c,so*(1.-cr),disc*clear);glow=max(glow,disc*clear*mix(.45,.9,day));}
  c+=solar.x*vec3(.42,.48,.62);
  if(solar.x>.05&&d.y>.02){float bx=bolt+ .05*(vn(vec2(d.y*26.,bolt*50.))-.5)+.02*(vn(vec2(d.y*90.,bolt*70.))-.5);float w=abs(atan(d.x,-d.z)-bx);float l=smoothstep(.006,.0,w)*step(d.y,.62);c+=l*solar.x*3.;glow+=l*solar.x;}
  float L=30.;c=floor(c*L+.5+bayer(gl_FragCoord.xy)*.9)/L;result=vec4(c,clamp(glow,0.,1.));}`,
  ],
  blur: [
    `out vec2 u;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;u=q;gl_Position=vec4(q*2.-1.,0.,1.);}`,
    `in vec2 u;layout(location=0) out vec4 result;uniform sampler2D source;uniform vec3 step0;void main(){if(step0.z>.5){vec3 c=vec3(0.);for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec4 s=texture(source,u+(vec2(i,j)-.5)*step0.xy);float l=max(s.r,max(s.g,s.b));c+=s.rgb*(s.a+max(0.,l-1.)*.0);}result=vec4(c*.25,1.);return;}
  vec3 c=texture(source,u).rgb*.227;const float W[4]=float[4](.194,.121,.054,.016);for(int i=0;i<4;i++){vec2 o=step0.xy*(float(i)+1.);c+=(texture(source,u+o).rgb+texture(source,u-o).rgb)*W[i];}result=vec4(c,1.);}`,
  ],
  final: [
    `out vec2 u;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;u=q;gl_Position=vec4(q*2.-1.,0.,1.);}`,
    `in vec2 u;layout(location=0) out vec4 result;uniform sampler2D scene,light;uniform highp sampler2D depth;uniform vec2 grid;uniform vec4 look;
 float z(ivec2 p){float d=texelFetch(depth,clamp(p,ivec2(0),ivec2(grid)-1),0).r*2.-1.;return 1.6/max(1.0000267-d,1e-7);}
 void main(){vec2 g=u*grid;ivec2 p=ivec2(g);vec3 c=texelFetch(scene,p,0).rgb;float o=z(p),e=1e9;for(int i=0;i<4;i++){ivec2 q=ivec2(i<2?i*2-1:0,i<2?0:i*2-5);e=min(e,z(p+q));}
  // le trait d'encre du jeu : autour de ce qui passe devant
  float k=smoothstep(.05,.13,(o-e)/e)*smoothstep(3.,11.,o-e)*(1.-smoothstep(1100.,2600.,e))*look.y;
  c=mix(c,vec3(.03,.045,.1),k*.8);
  c+=texture(light,u).rgb*look.x;
  vec2 v=u-.5;c*=1.-dot(v,v)*.34;c=c*(1.+.06*(c-.5));c=mix(c,vec3(0.),look.z);result=vec4(c,1.);}`,
  ],
};

function royalEngine(canvas, kit) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;
  const { plan, bin, images } = kit;
  // ---- programmes
  function build([vs, fs]) {
    const program = gl.createProgram();
    for (const [type, body] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const shader = gl.createShader(type);
      const extra =
        type === gl.FRAGMENT_SHADER || !body.includes("daylightless")
          ? ""
          : "vec3 daylightless(float b){return mix(vec3(.4,.55,.85),mix(vec3(.72,.9,1.),vec3(1.),b),climate.x);}";
      gl.shaderSource(
        shader,
        "#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;" +
          glCommon +
          (type === gl.FRAGMENT_SHADER ? glShade : extra) +
          body,
      );
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost())
        throw Error(gl.getShaderInfoLog(shader) || "Programme refusé");
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost())
      throw Error(gl.getProgramInfoLog(program) || "Liaison refusée");
    const at = {};
    for (let i = 0, n = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const name = gl.getActiveUniform(program, i).name;
      at[name.replace("[0]", "")] = gl.getUniformLocation(program, name);
    }
    return { program, at };
  }
  const P = Object.fromEntries(Object.entries(royalShaders).map(([k, v]) => [k, build(v)]));
  let used;
  const use = (p) => {
    used = p;
    gl.useProgram(p.program);
    return p.at;
  };
  // ---- textures : une unité fixe par image
  const units = { inks: 0, shade: 1, nearMap: 2, farMap: 3, coast: 4, mirror: 5, floorMap: 6, atlas: 7, scene: 8, light: 9, depth: 10, source: 11, lampMap: 13 };
  for (const p of Object.values(P)) {
    gl.useProgram(p.program);
    for (const k in units) if (p.at[k]) gl.uniform1i(p.at[k], units[k]);
  }
  function texture(unit, min, mag, fill) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    fill?.(t);
    return t;
  }
  const colours = new Uint8Array(inkOrder.length * 7 * 3);
  inkOrder.forEach((m, j) =>
    royalInks[m].split(" ").forEach((hex, i) => {
      for (let k = 0; k < 3; k++) colours[(j * 7 + i) * 3 + k] = parseInt(hex.slice(k * 2, k * 2 + 2), 16);
    }),
  );
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  texture(units.inks, gl.NEAREST, gl.NEAREST, () =>
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, 7, inkOrder.length, 0, gl.RGB, gl.UNSIGNED_BYTE, colours),
  );
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const picture = (unit, image, mip, mag, format = gl.RGB8) =>
    texture(unit, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, mag, () => {
      gl.texImage2D(gl.TEXTURE_2D, 0, format, format === gl.RGBA8 ? gl.RGBA : gl.RGB, gl.UNSIGNED_BYTE, image);
      if (!mip) return;
      gl.generateMipmap(gl.TEXTURE_2D);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 6);
    });
  picture(units.nearMap, images.sol, true, gl.NEAREST);
  picture(units.farMap, images.monde, true, gl.LINEAR);
  picture(units.coast, images.mer, false, gl.LINEAR);
  picture(units.floorMap, images.dedans, true, gl.NEAREST);
  // les lanternes éclairent le sol et les murs autour d'elles
  const lampSheet = document.createElement("canvas");
  lampSheet.width = lampSheet.height = 512;
  const lampPen = lampSheet.getContext("2d");
  lampPen.fillStyle = "#000";
  lampPen.fillRect(0, 0, 512, 512);
  lampPen.globalCompositeOperation = "lighter";
  for (const q of plan.spr)
    if (q[9] === 2) {
      const x = ((q[0] + 1140) / 2280) * 512,
        y = ((q[2] + 1080) / 2140) * 512,
        g = lampPen.createRadialGradient(x, y, 0, x, y, 19);
      g.addColorStop(0, "#c0c0c0");
      g.addColorStop(0.3, "#6a6a6a");
      g.addColorStop(1, "#000000");
      lampPen.fillStyle = g;
      lampPen.fillRect(x - 20, y - 20, 40, 40);
    }
  picture(units.lampMap, lampSheet, false, gl.LINEAR);
  picture(units.atlas, images.planche, false, gl.NEAREST, gl.RGBA8);
  // ---- maillages : flux séparés, en différences
  const view = new DataView(bin),
    headSize = view.getUint32(0, true),
    head = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, headSize)));
  const { v: nv, i: ni, m: models } = head;
  const packed = new ArrayBuffer(nv * 12),
    short = new Int16Array(packed),
    byte = new Int8Array(packed);
  let pos = 4 + headSize;
  for (let c = 0; c < 4; c++)
    for (let i = 0, s = 0; i < nv; i++, pos += 2) short[i * 6 + c] = s = (s + view.getUint16(pos, true)) & 0xffff;
  for (let c = 0; c < 3; c++) for (let i = 0; i < nv; i++) byte[i * 12 + 8 + c] = view.getInt8(pos++);
  if ((pos - 4 - headSize) % 2) pos++;
  const index = new Uint16Array(ni);
  for (let i = 0, s = 0; i < ni; i++, pos += 2) index[i] = s = (s + view.getUint16(pos, true)) & 0xffff;
  const buffer = (target, data) => {
    const b = gl.createBuffer();
    gl.bindBuffer(target, b);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    return b;
  };
  gl.bindVertexArray(null);
  const vertices = buffer(gl.ARRAY_BUFFER, packed);
  const elements = buffer(gl.ELEMENT_ARRAY_BUFFER, index);
  function mesh(name, places, zone = {}) {
    const [first, , start, count] = models[name];
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribIPointer(0, 4, gl.SHORT, 12, first * 12);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribIPointer(1, 3, gl.BYTE, 12, first * 12 + 8);
    const at = buffer(gl.ARRAY_BUFFER, new Float32Array(places.flat()));
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 28, 0);
    gl.vertexAttribDivisor(2, 1);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 28, 16);
    gl.vertexAttribDivisor(3, 1);
    gl.bindVertexArray(null);
    return { name, vao, at, start: start * 2, count, n: places.length, zone };
  }
  const indoors = new Set(["interieur", "colonne", "trone", "dais", "lustre"]);
  const outside = [],
    within = [];
  for (const [name, places] of Object.entries(plan.inst))
    (indoors.has(name) ? within : outside).push(
      mesh(name, places, { pierced: name === "chateau" || name === "cadre", indoor: indoors.has(name) }),
    );
  const leaves = mesh("vantail", [
    [-33, 0, 8, 0, 1, 1, 1],
    [33, 0, 8, 0, -1, 1, 1],
  ]);
  // ---- dessins
  const spriteStride = 40;
  function sprites(list) {
    const data = new Float32Array(list.flat());
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const at = buffer(gl.ARRAY_BUFFER, data);
    [3, 2, 4, 1].reduce((offset, size, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, spriteStride, offset);
      gl.vertexAttribDivisor(i, 1);
      return offset + size * 4;
    }, 0);
    gl.bindVertexArray(null);
    return { vao, at, n: list.length, data };
  }
  const isIn = ([x, , z]) => Math.abs(x) < 212 && z < -2 && z > -580;
  const outSprites = sprites(plan.spr.filter((s) => !isIn(s))),
    inSprites = sprites(plan.spr.filter(isIn).concat(plan.salles || []));
  // personnages animés : la ronde sur l'esplanade et le roi
  const actorCount = 12,
    actors = sprites(Array.from({ length: actorCount }, () => Array(10).fill(0)));
  // ---- drapeaux, un par tour
  const flagVAO = gl.createVertexArray();
  gl.bindVertexArray(flagVAO);
  const banners = plan.drapeaux || [];
  buffer(gl.ARRAY_BUFFER, new Float32Array(banners.flat()));
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0);
  gl.vertexAttribDivisor(0, 1);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
  gl.vertexAttribDivisor(1, 1);
  const empty = gl.createVertexArray();
  gl.bindVertexArray(null);
  // ---- cibles
  function target(unit, depthUnit) {
    const fbo = gl.createFramebuffer();
    const colour = texture(unit, gl.LINEAR, unit === units.scene ? gl.NEAREST : gl.LINEAR),
      depth = depthUnit === undefined ? gl.createRenderbuffer() : depthUnit < 0 ? null : texture(depthUnit, gl.NEAREST, gl.NEAREST);
    let w = 0,
      h = 0;
    return {
      fbo,
      size(W, H) {
        if (W === w && H === h) return;
        w = this.w = W;
        h = this.h = H;
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, colour);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colour, 0);
        if (!depth) return;
        if (depthUnit === undefined) {
          gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
          gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
        } else {
          gl.activeTexture(gl.TEXTURE0 + depthUnit);
          gl.bindTexture(gl.TEXTURE_2D, depth);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
        }
      },
    };
  }
  const main = target(units.scene, units.depth),
    mirror = target(units.mirror),
    glowA = target(units.light, -1),
    glowB = target(units.source, -1);
  const sceneTexture = () => {
    gl.activeTexture(gl.TEXTURE0 + units.scene);
    return gl.getParameter(gl.TEXTURE_BINDING_2D);
  };
  const texScene = sceneTexture();
  gl.activeTexture(gl.TEXTURE0 + units.light);
  const texGlowA = gl.getParameter(gl.TEXTURE_BINDING_2D);
  gl.activeTexture(gl.TEXTURE0 + units.source);
  const texGlowB = gl.getParameter(gl.TEXTURE_BINDING_2D);
  const shadowSize = 2048,
    shadowFBO = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFBO);
  const shadowTex = texture(units.shade, gl.LINEAR, gl.LINEAR, () => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, shadowSize, shadowSize, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  });
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  const lampData = new Float32Array(royalPlaces.lamps.flat()),
    pondData = new Float32Array(royalPlaces.ponds.flat());
  // ---- soleil du jeu : au sud-ouest, haut
  let sunKey = "",
    toSun = [0, 1, 0],
    sunMatrix = new Float32Array(16);
  function aimSun(a) {
    const k = a.day > 0.5 ? 1 : a.amber > 0.5 ? 0.55 : 0.85;
    const raw = [-0.62 + 0.12 * (a.x - 0.5), 1.18 * k + 0.12, 0.76],
      l = Math.hypot(...raw);
    toSun = raw.map((v) => v / l);
    const key = toSun.map((v) => v.toFixed(2)).join();
    if (key === sunKey) return;
    sunKey = key;
    const f = toSun,
      r = [f[2], 0, -f[0]],
      rl = Math.hypot(...r);
    r.forEach((v, i) => (r[i] = v / rl));
    const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
    const c = [0, 60, -40],
      S = 1 / 1330,
      D = 1 / 2100;
    const dot = (v) => v[0] * c[0] + v[1] * c[1] + v[2] * c[2];
    sunMatrix = new Float32Array([
      r[0] * S, u[0] * S, -f[0] * D, 0, r[1] * S, u[1] * S, -f[1] * D, 0, r[2] * S, u[2] * S, -f[2] * D, 0,
      -dot(r) * S, -dot(u) * S, dot(f) * D, 1,
    ]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFBO);
    gl.viewport(0, 0, shadowSize, shadowSize);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.6, 3);
    const at = use(P.mesh);
    gl.uniform1f(at.shadowPass, 1);
    gl.uniform1f(at.pass, 1);
    gl.uniform4f(at.zone, 0, 0, 0, 0);
    gl.uniformMatrix4fv(at.sun, false, sunMatrix);
    // La texture d’ombre est l’image en cours d’écriture : une autre prend sa place le temps du tracé.
    gl.activeTexture(gl.TEXTURE0 + units.shade);
    gl.bindTexture(gl.TEXTURE_2D, blankShade);
    for (const m of outside) draw(m);
    gl.uniform1f(at.shadowPass, 0);
    const b = use(P.sprite);
    gl.uniform1f(b.shadowPass, 1);
    gl.uniformMatrix4fv(b.sun, false, sunMatrix);
    gl.uniform3fv(b.toSun, toSun);
    gl.bindVertexArray(outSprites.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, outSprites.n);
    gl.uniform1f(b.shadowPass, 0);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.activeTexture(gl.TEXTURE0 + units.shade);
    gl.bindTexture(gl.TEXTURE_2D, shadowTex);
  }
  const blankShade = texture(units.source + 1, gl.LINEAR, gl.LINEAR, () => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, 1, 1, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  });
  function draw(m) {
    gl.bindVertexArray(m.vao);
    gl.drawElementsInstanced(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, m.start, m.n);
  }
  // ---- vie du château
  function animate(cam) {
    const t = cam.t,
      d = actors.data,
      uv = plan.uv;
    d.fill(0);
    let k = 0;
    const put = (name, x, y, z, flip = 1, scale = 1, kind = 3) => {
      const q = uv[name];
      if (!q || k >= actorCount) return;
      const w = (q[2] / q[4]) * scale,
        h = (q[3] / q[4]) * scale;
      d.set([x, y, z, w, h, flip > 0 ? q[0] : q[0] + q[2], q[1], flip > 0 ? q[2] : -q[2], q[3], kind], k++ * 10);
    };
    // deux rondes de trois gardes sur la route royale et l'esplanade
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 3; i++) {
        const L = r ? 640 : 720,
          s = (t * 22 + i * 30 + r * 410) % (2 * L),
          back = s > L,
          x = (back ? 2 * L - s : s) - L / 2;
        put(`marche${i & 1}_${Math.floor(t * 7 + i * 2) % 6}`, x, 0, r ? 172 : 62, back ? -1 : 1);
      }
    const near = Math.hypot(cam.eye[0], cam.eye[2] + 540);
    const nod = near < 210 ? smoothStep(210, 150, near) * smoothStep(0.965, 0.995, cam.p) : 0;
    put(nod > 0.5 ? "roisalue2" : Math.sin(t * 0.9) > 0.985 ? "roicl" : "roi", 0, nod > 0.5 ? 13 : 24, nod > 0.5 ? -524 : -531, 1, 1.12, 0);
    put("pibo", 40, 8, -508 + 2, -1, 1.05, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, actors.at);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, d);
    actors.n = k;
    // les vantaux
    const o = cam.open;
    gl.bindBuffer(gl.ARRAY_BUFFER, leaves.at);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array([-33, 0, 8, o, 1, 1, 1, 33, 0, 8, -o, -1, 1, 1]));
  }
  function common(at, cam, pass, zone = 0) {
    const a = cam.climate;
    gl.uniform3fv(at.eye, cam.eye);
    gl.uniformMatrix3fv(at.basis, false, cam.vec);
    gl.uniform4f(at.lens, cam.span, cam.aspect, cam.open, cam.t);
    gl.uniform1f(at.pass, pass);
    if (at.climate) gl.uniform4f(at.climate, a.day, a.amber, a.rain, a.fog);
    if (at.solar) gl.uniform4f(at.solar, a.flash, a.snow || 0, orb[0], orb[1]);
    if (at.inside) gl.uniform3f(at.inside, indoor ? 1 : 0, zone, 0);
    if (at.sun) gl.uniformMatrix4fv(at.sun, false, sunMatrix);
    if (at.toSun) gl.uniform3fv(at.toSun, toSun);
    if (at.lamps) gl.uniform3fv(at.lamps, lampData);
    if (at.ponds) gl.uniform4fv(at.ponds, pondData);
  }
  let orb = [0, 0.3, -1],
    indoor = false;
  function scene(cam, pass, w, h) {
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.02, 0.03, 0.07, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const reflect = pass < 0;
    // le miroir ne se lit pas lui-même
    gl.activeTexture(gl.TEXTURE0 + units.mirror);
    const held = reflect ? gl.getParameter(gl.TEXTURE_BINDING_2D) : null;
    if (reflect) gl.bindTexture(gl.TEXTURE_2D, null);
    const seeIn = indoor || cam.open > 0.01,
      seeOut = !indoor;
    let at = use(P.mesh);
    common(at, cam, pass);
    if (seeOut) {
      gl.uniform4f(at.zone, 0, 0, 0, 0);
      for (const m of outside) {
        if (reflect && /maison|portes|arene|pav73|caserne|loge|guerite/.test(m.name)) continue;
        gl.uniform4f(at.zone, m.zone.pierced ? 1 : 0, 0, m.zone.pierced || m.name === "statue" ? 1 : 0, 0);
        draw(m);
      }
    }
    gl.uniform4f(at.zone, 0, indoor ? 1 : 0, 1, 0);
    if (cam.eye[2] > -60 || !indoor) draw(leaves);
    if (seeIn) {
      gl.uniform4f(at.zone, 0, 1, 0, 0);
      for (const m of within) draw(m);
    }
    at = use(P.sprite);
    common(at, cam, pass);
    if (seeOut) {
      gl.uniform4f(at.zone, 0, 0, 0, 0);
      gl.bindVertexArray(outSprites.vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, outSprites.n);
    }
    gl.bindVertexArray(actors.vao);
    gl.uniform4f(at.zone, 0, indoor ? 1 : 0, 0, 0);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, actors.n);
    if (seeIn) {
      gl.uniform4f(at.zone, 0, 1, 0, 0);
      gl.bindVertexArray(inSprites.vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, inSprites.n);
    }
    if (seeOut && banners.length) {
      at = use(P.flag);
      common(at, cam, pass);
      gl.bindVertexArray(flagVAO);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 34, banners.length);
    }
    gl.bindVertexArray(empty);
    if (!reflect) {
      at = use(P.land);
      gl.uniform2f(at.screen, w, h);
      if (seeOut) {
        common(at, cam, pass, 0);
        gl.uniform4f(at.field, -90000, -90000, 90000, 90000);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1, 2);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.disable(gl.POLYGON_OFFSET_FILL);
      }
      if (seeIn) {
        common(at, cam, pass, 1);
        gl.uniform4f(at.field, -210, -577, 210, 8.5);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }
    if (seeOut) {
      at = use(P.sky);
      common(at, cam, pass);
      const l = Math.hypot(orb[0], orb[1], orb[2]);
      gl.uniform4f(at.orb, orb[0] / l, orb[1] / l, orb[2] / l, 0);
      gl.uniform1f(at.bolt, Math.sin((cam.climate.strike || 0) * 1.72 + 3) * 0.5);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (seeOut && cam.fires?.length) {
      gl.depthMask(false);
      at = use(P.spark);
      common(at, cam, pass);
      gl.uniform2f(at.screen, w, h);
      for (const f of cam.fires) {
        gl.uniform4f(at.mode, 3, f.age, f.kind, f.size);
        gl.uniform4f(at.burst, f.x, f.y, f.z, f.seed);
        gl.uniform4f(at.tint, ...f.tint, 1);
        gl.drawArrays(gl.POINTS, 0, f.age < 0 ? 28 : 560);
      }
      gl.depthMask(true);
    }
    if (!reflect) {
      gl.depthMask(false);
      at = use(P.spark);
      common(at, cam, pass);
      gl.uniform2f(at.screen, w, h);
      if (seeOut) {
        gl.uniform4f(at.mode, 0, 0, 0, 0);
        gl.drawArrays(gl.POINTS, 0, 420);
        if (cam.climate.snow > 0.02) {
          gl.uniform4f(at.mode, 1, 0, 0, 0);
          gl.drawArrays(gl.POINTS, 0, Math.round(2400 * cam.climate.snow));
        }
      }
      if (seeIn) {
        gl.uniform4f(at.mode, 2, 0, 0, 0);
        gl.drawArrays(gl.POINTS, 0, 190);
      }
      if (seeOut && cam.climate.rain > 0.02) {
        at = use(P.rain);
        common(at, cam, pass);
        gl.uniform2f(at.screen, w, h);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.round(2600 * cam.climate.rain));
      }
      gl.depthMask(true);
    }
    gl.bindVertexArray(null);
    if (reflect) {
      gl.activeTexture(gl.TEXTURE0 + units.mirror);
      gl.bindTexture(gl.TEXTURE_2D, held);
    }
  }
  function flat(p, fbo, w, h, set) {
    const at = use(p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, w, h);
    set(at);
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return {
    draw(cam, grain = 1.25) {
      const W = canvas.width,
        H = canvas.height;
      const w = Math.max(2, Math.round(W / grain)),
        h = Math.max(2, Math.round(H / grain));
      const a = cam.climate;
      indoor = cam.eye[2] < 6 && cam.eye[1] < 140 && Math.abs(cam.eye[0]) < 210;
      const angle = (a.x - 0.5) * 1.5;
      orb = [Math.sin(angle), Math.max(0.02, (0.47 - a.y) * 1.75), -Math.cos(angle)];
      main.size(w, h);
      mirror.size(Math.max(2, w >> 1), Math.max(2, h >> 1));
      const bw = Math.max(2, w >> 2),
        bh = Math.max(2, h >> 2);
      glowA.size(bw, bh);
      glowB.size(bw, bh);
      if (!indoor) aimSun(a);
      animate(cam);
      gl.bindFramebuffer(gl.FRAMEBUFFER, mirror.fbo);
      scene(cam, -1, mirror.w, mirror.h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, main.fbo);
      scene(cam, 1, w, h);
      // les lumières débordent un peu
      gl.disable(gl.DEPTH_TEST);
      const source = (t) => {
        gl.activeTexture(gl.TEXTURE0 + units.source);
        gl.bindTexture(gl.TEXTURE_2D, t);
      };
      source(texScene);
      flat(P.blur, glowA.fbo, bw, bh, (at) => gl.uniform3f(at.step0, 2 / w, 2 / h, 1));
      for (let i = 0; i < 2; i++) {
        source(texGlowA);
        flat(P.blur, glowB.fbo, bw, bh, (at) => gl.uniform3f(at.step0, (1 + i) / bw, 0, 0));
        source(texGlowB);
        flat(P.blur, glowA.fbo, bw, bh, (at) => gl.uniform3f(at.step0, 0, (1 + i) / bh, 0));
      }
      flat(P.final, null, W, H, (at) => {
        gl.uniform2f(at.grid, w, h);
        gl.uniform4f(at.look, indoor ? 1.0 : 1.25 - 0.35 * a.day, 1, 0, 0);
      });
      gl.enable(gl.DEPTH_TEST);
    },
    get lost() {
      return gl.isContextLost();
    },
    gl,
  };
}

// ---------------------------------------------------------------- les fichiers
async function royalKit(onProgress = () => {}) {
  const folder = "/media/smevaydessi/",
    version = "?v=1";
  let done = 0;
  const step = (v) => (onProgress(++done / 7), v);
  const get = async (name) => {
    const r = await fetch(folder + name + version);
    if (!r.ok) throw Error(name + " " + r.status);
    return r;
  };
  const image = async (name) => {
    const blob = await (await get(name)).blob();
    if (window.createImageBitmap)
      try {
        return step(await createImageBitmap(blob, { premultiplyAlpha: "none", colorSpaceConversion: "none" }));
      } catch {}
    const img = new Image();
    img.src = URL.createObjectURL(blob);
    await img.decode();
    return step(img);
  };
  const shapes = async () => {
    if (window.DecompressionStream)
      try {
        const r = await get("dom.bin.gz");
        const head = new Uint8Array(await r.arrayBuffer());
        if (head[0] !== 31) return step(head.buffer);
        return step(
          await new Response(new Blob([head]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),
        );
      } catch {}
    return step(await (await get("dom.bin")).arrayBuffer());
  };
  const [bin, plan, sol, dedans, monde, mer, planche] = await Promise.all([
    shapes(),
    get("plan.json").then(async (r) => step(await r.json())),
    image("sol.webp"),
    image("sol-dedans.webp"),
    image("monde.webp"),
    image("mer.webp"),
    image("planche.webp"),
  ]);
  return { bin, plan, images: { sol, dedans, monde, mer, planche } };
}
