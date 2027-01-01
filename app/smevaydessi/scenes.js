// Les fonds animés : un décor différent derrière chaque question, peint en gros pixels par la puce graphique.
// Un décor = une fonction GLSL « scene(p) » : p est le pixel (entier, origine en bas à gauche), R la taille de la
// grille, T le temps en secondes. La même fonction marche debout (108 × 185) et couché (211 × 85).

/* ---- Les petits dessins ---- */
// Une ligne par rangée de pixels. « . » est vide, les chiffres sont les encres choisies par le décor.
const sceneSprites = {
  voilier: `
......1......
.....21......
.....221.....
....2221.....
....22211....
...222211....
...2222111...
..22222111...
..22222111...
......1......
3333333333333
.33333333333.
..333333333..`,
  cabane: `
...........1..
....111....1..
...11111..11..
..1111111111..
.111111111111.
11111111111111
.222222222222.
.232222332222.
.232222332222.
.222222332222.`,
  cerf: `
1..1....1..1....
1.11.1.1.11.1...
.11..1.1..11....
..111...111.....
....1...1.......
....11111.......
...1111111......
..111.111.......
......111.......
......1111......
......111111111.
.......111111111
.......111111111
.......11111111.
.......1.1..1.1.
.......1.1..1.1.
.......1.1..1.1.
.......1.1..1.1.`,
  cheval0: `
................11....
...............1111...
..............111111..
.............1111.11..
..2..11111111111......
.22.111111111111......
22..111111111111......
2...11111111111.......
...112........112.....
..12............12....
.12..............12...
.2................2...`,
  cheval1: `
................11....
...............1111...
..............111111..
.............1111.11..
.22..11111111111......
22..111111111111......
2...111111111111......
....11111111111.......
....12.......12.......
...12........1.2......
...1.........1..2.....
..1..........1........`,
  cheval2: `
......................
................11....
...............1111...
..............111111..
.22..111111111111.11..
22..1111111111111.....
2...111111111111......
....11111111111.......
.....12....12.........
......121.121.........
.....1.2..1.2.........
....1......1..........`,
  cheval3: `
................11....
...............1111...
..............111111..
.22..........1111.11..
2.22.11111111111......
2..1111111111111......
...1111111111111......
....11111111111.......
....12......1.12......
.....12......1.12.....
......1.......1.......
......................`,
  coupole: `
.......1.......
.....11111.....
...1111112211..
..111111122111.
..111111221111.
.11111112211111
.11111122111111
111111111111111
333333333333333
.1111111111111.
.1111113311111.
.1111113311111.
.1111111111111.`,
  arbre: `
.......111.......
....1111111.1....
...11111111111...
..1111111111111..
.11111111111111..
.111111111111111.
1111111111111111.
.1111111111111111
.111.1111111.111.
..11..11111..1...
.......111.......
.......11........
.......11........
.......11........
......1111.......`,
  chiffres: `
111..1..111.111.1.1.111.111.111.111.111..............1......1.1.
1.1.11....1...1.1.1.1...1.....1.1.1.1.1..1......1.1.....111...1.
1.1..1..111..11.111.111.111..1..111.111.111.111..1..111......1..
1.1..1..1.....1...1...1.1.1..1..1.1...1..1......1.1.....111.1...
111.111.111.111...1.111.111..1..111.111..............1......1.1.`,
  aigle0: `
11.............11
.111.........111.
..1111.....1111..
....111111111....
......11111......
.......121.......
........1........`,
  aigle1: `
.................
.................
..11111...11111..
11111111111111111
11....11111....11
.......121.......
........1........`,
  palmier: `
......11...111....
..1111.11.11111...
.11111111111..11..
11...11111111..1..
1..111.1111.11....
..11..1111111.11..
..1..11.11..11.1..
.....1..11...1....
....1...11...1....
........11........
........11........
.......11.........
.......11.........
.......11.........
.......1..........
......11..........
......11..........
......11..........
......11..........
.....111..........`,
  chameau0: `
.11..........
1111..1...1..
..11.111.111.
..1111111111.
...1111111111
....111111111
....11....11.
....1.1...1.1
....1.1..1..1
...1...1.1..1`,
  chameau1: `
.11..........
1111..1...1..
..11.111.111.
..1111111111.
...1111111111
....111111111
....11....11.
....11....11.
.....1.....1.
.....1.....1.`,
  livre0: `
22.........22
2222.....2222
222222.222222
.22222322222.
..122232221..
....11311....
......1......`,
  livre1: `
.............
.............
.22222.22222.
2222222222222
2222223222222
1222.131.2221
11....1....11`,
  chat: `
1...1....
11.11....
11111....
12121....
11111....
.111.....
.1111....
.11111...
.11111...
11111111.`,
};

/* ---- Les outils communs à tous les décors ---- */
// h : hasard ; n : bruit doux ; li, mo : lignes brisées, montagnes ; fb : nuages ; st : palier tramé ;
// pk : des pics pointus (hauteur, côté de la crête) ; r2 à r6 : palettes tramées ; et : étoiles ; sp : petit dessin ; fl : flocons ; di : disque ; tr : trait.
const sceneTools = `
precision highp float;
uniform vec2 R;uniform float T,M,W,F;uniform vec4 V;uniform sampler2D A;
float B;
float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h(float x){return h(vec2(x,x*.37+7.));}
float li(float x){float i=floor(x);return mix(h(i),h(i+1.),x-i);}
float mo(float x){return li(x)*.52+li(x*2.1+7.)*.26+li(x*4.3+3.)*.14+li(x*8.7)*.08;}
vec2 pk(float x){float b=-9.,s=0.,j=floor(x);for(int i=-1;i<2;i++){float c=j+float(i),o=c+.2+.6*h(c),v=.45+.55*h(c+9.)-abs(x-o)*.95;if(v>b){b=v;s=x-o;}}return vec2(b+.13*li(x*6.)+.06*li(x*17.)-.1,s);}
float n(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.1;a*=.5;}return s/.9375;}
float st(float v){return floor(v+.5+(B-.5)*.86);}
vec3 r2(float v,vec3 a,vec3 b){return st(clamp(v,0.,1.))<.5?a:b;}
vec3 r3(float v,vec3 a,vec3 b,vec3 c){v=st(clamp(v,0.,1.)*2.);return v<.5?a:v<1.5?b:c;}
vec3 r4(float v,vec3 a,vec3 b,vec3 c,vec3 d){v=st(clamp(v,0.,1.)*3.);return v<.5?a:v<1.5?b:v<2.5?c:d;}
vec3 r5(float v,vec3 a,vec3 b,vec3 c,vec3 d,vec3 e){v=st(clamp(v,0.,1.)*4.);return v<.5?a:v<1.5?b:v<2.5?c:v<3.5?d:e;}
vec3 r6(float v,vec3 a,vec3 b,vec3 c,vec3 d,vec3 e,vec3 f){v=st(clamp(v,0.,1.)*5.);return v<.5?a:v<1.5?b:v<2.5?c:v<3.5?d:v<4.5?e:f;}
float et(vec2 p,float d){float r=h(p+.5);return r>1.-d?(.35+.65*h(p+9.))*(.72+.28*sin(T*(.5+h(p+3.)*1.3)+r*900.)):0.;}
float sp(vec2 q,vec4 b){q=floor(q);return q.x<0.||q.y<0.||q.x>=b.z||q.y>=b.w?0.:floor(texture2D(A,(b.xy+q+.5)/TAILLE).r*8.+.1);}
float di(vec2 p,vec2 c,float r){p-=c;return step(dot(p,p),r*r+.5);}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float tr(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
float fl(vec2 p,float k,float v,float w,float s){p.y=floor(p.y+T*v);float j=floor(p.y/k);p.x=floor(p.x+T*w+s*sin(T*.7+h(j)*6.3));vec2 c=vec2(floor(p.x/k),j),o=floor(vec2(h(c),h(c+5.3))*k);return h(c+1.7)>.35&&p.x-c.x*k==o.x&&p.y-c.y*k==o.y?1.:0.;}
`;
// Après le décor : passage d’un fond à l’autre, voile de lecture, lueur de la correction.
const sceneFinish = `
void main(){
  vec2 p=floor(gl_FragCoord.xy),e=gl_FragCoord.xy/R;
  B=b2(p*.5)*.25+b2(p)+.03125;
  if(M<1.){
    float k=W<.5?fb(p*.055+3.):W<1.5?1.-e.y:W<2.5?length((e-vec2(.5,.62))*vec2(R.x/R.y*.9+.3,1.))*1.1:W<3.5?h(floor(p/9.)):W<4.5?(e.x+e.y)*.5:abs(fract(p.y/24.)-.5)*2.;
    if(k*.8+B*.2>M)discard;
  }
  if(F>.5)p.x=R.x-1.-p.x;
  vec3 c=scene(p);
  float side=smoothstep(.55,1.,abs(e.x-.5)*2.);
  float mid=smoothstep(.02,.2,e.y)*smoothstep(1.02,.8,e.y)*(1.-.45*side);
  c*=1.-V.z*(.1+.44*mid);
  float l=dot(c,vec3(.3,.59,.11)),top=mix(1.,.5,V.z*smoothstep(.0,.1,e.y)*smoothstep(1.,.93,e.y)),w=l-top*.62;
  if(w>0.)c*=(top*.62+w/(1.+w/(top*.38)))/l;
  float edge=max(clamp(1.05-e.y*2.4,0.,1.),clamp(e.y*3.4-2.5,0.,1.)*.9)+.6*side,wave=(e.y+.05*sin(e.x*5.+2.))-V.w*1.4+.15;
  c+=vec3(.05,.42,.24)*floor((V.x*min(edge,1.)*.8+V.x*max(0.,1.-abs(wave)*(wave>0.?16.:4.5))*.7)*6.+B)/6.*.72;
  c*=1.-floor(V.y*(.35+.65*length(e-.5)*1.3)*8.+B)/8.;
  gl_FragColor=vec4(c,1.);
}`;
// Un décor s’écrit avec des couleurs #rrggbb et des noms de dessins @nom : on les traduit ici.
const sceneAtlas = (() => {
  let atlas;
  return () => {
    if (atlas) return atlas;
    const size = 128,
      pixels = new Uint8Array(size * size),
      boxes = {};
    let x = 0,
      y = 0,
      shelf = 0;
    const list = Object.entries(sceneSprites).map(([name, art]) => [name, art.trim().split("\n")]);
    for (const [name, rows] of list.sort((a, b) => b[1].length - a[1].length)) {
      const w = rows[0].length,
        high = rows.length;
      if (x + w > size) [x, y, shelf] = [0, y + shelf + 1, 0];
      rows.forEach((row, i) => {
        for (let j = 0; j < w; j++) pixels[(y + high - 1 - i) * size + x + j] = Number(row[j]) * 32 || 0;
      });
      boxes[name] = [x, y, w, high];
      x += w + 1;
      shelf = Math.max(shelf, high);
    }
    return (atlas = { size, pixels, boxes });
  };
})();
function sceneSource(id) {
  const { size, boxes } = sceneAtlas();
  return (sceneTools + sceneArt[id].code + sceneFinish)
    .replace("TAILLE", size.toFixed(1))
    .replace(/#([0-9a-f]{6})\b/g, (_, hex) => {
      const part = (i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3);
      return `vec3(${part(0)},${part(2)},${part(4)})`;
    })
    .replace(/@(\w+)/g, (_, name) => `vec4(${boxes[name].map((v) => v.toFixed(1))})`);
}

/* ---- Les décors ---- */
// name : son nom ; tags : les sujets auxquels il va bien ; tones : ses couleurs du haut vers le bas, pour l’image fixe
// dessinée sans la puce graphique ; still : l’instant choisi quand les animations sont coupées.
const sceneArt = {
  aurore: {
    name: "Aurore boréale",
    tags: "nord calme carte",
    tones: ["#050a1c", "#0f5a50", "#0b2844", "#050b18"],
    still: 21,
    code: `
vec3 scene(vec2 p){
  float z=floor(R.y*.27),d=z-p.y;vec2 q=p;
  if(d>0.)q=vec2(p.x+floor(sin(p.y*1.9+T*1.2)*min(d*.07,1.6)+.5),z+d*1.5);
  float y=(q.y-z)/(R.y-z);
  vec3 c=r5(1.-y*1.15,#04081a,#071226,#0a1c36,#0c2a46,#114054);
  if(d<=0.)c+=vec3(.75,.85,1.)*et(q,.016)*smoothstep(.1,.4,y);
  float g=0.,hue=0.;
  for(int i=0;i<3;i++){
    float f=float(i),b=.36+.19*f+.1*sin(q.x*.034+T*.14+f*2.3)+.045*sin(q.x*.1-T*.23+f*5.),e=y-b;
    float r=.3+.7*n(vec2(q.x*.5+f*40.,T*.35+f));
    float k=(e<0.?exp(e*60.):exp(-e*(7.-r*3.)))*r*(.35+.65*n(vec2(q.x*.05+T*.09+f*9.,f)))*(1.25-.3*f);
    g+=k;hue+=k*clamp(e*3.6+f*.12,0.,1.);
  }
  hue/=g+.001;g=st(min(g,1.)*5.)/5.;
  c=mix(c,r3(hue,#38e6a0,#2fb7b0,#8a5be0),g*.72);
  vec2 k=pk(q.x*.026+11.);float m=z+R.y*(.02+.2*max(k.x,0.)*(.45+.55*smoothstep(0.,.5,abs(p.x/R.x-.4)+.16)));
  if(q.y<m){
    float u=m-q.y;bool s=k.y+.16*(li(u*.16+k.y)-.5)<0.;
    c=u<2.+R.y*.045*li(q.x*.31+3.)*(s?1.3:.8)?(s?#58a59c:#2b5d74):(s?#123449:#0b2034);
  }
  m=z+R.y*(.01+.1*mo(q.x*.05+31.))*smoothstep(.25,.62,abs(p.x/R.x-.45)*1.3);
  if(q.y<m)c=q.y>m-1.5?#16405a:#06121f;
  float a=sp(vec2(q.x-floor(R.x*.74),q.y-z-1.),@cabane);
  if(a>0.)c=a<1.5?#142033:a<2.5?#1c1420:#ffc65c;
  if(q.y<z+2.&&d<=0.)c=#040b14;
  if(d>0.){
    c=c*.72+#020812*.5;
    float l=n(vec2(p.x*.16,d*1.4-T*1.1));
    if(l>.72)c+=#0d3a40*.7;
    float w=abs(p.x-floor(R.x*.74)-4.);
    if(w<2.5&&d<20.&&h(vec2(p.y,floor(T*3.)))>.35)c+=#7a4a14*(1.-d/20.);
  }
  return c;
}`,
  },
  cimes: {
    name: "Montagnes sous la neige",
    tags: "nord calme noel",
    tones: ["#0d1534", "#3a3a78", "#8a6a98", "#0a1428"],
    still: 5,
    code: `
vec3 scene(vec2 p){
  float y=p.y/R.y;
  vec3 c=r6((y-.42)*2.1,#c98fa6,#8a6aa0,#56519a,#2f3a7c,#182459,#0d1638);
  c+=vec3(.9,.9,1.)*et(p,.012)*smoothstep(.68,.9,y);
  vec2 l=vec2(floor(R.x*.3),floor(R.y*.87));float e=length(p-l);
  c=mix(c,#8f93d8,st(clamp(1.-(e-7.)/16.,0.,1.)*3.)/3.*.4);
  if(e<7.5)c=length(p-l-vec2(-3.,2.))<6.?#f3ecff:#c9c4ef;
  for(int i=0;i<3;i++){
    float f=float(i),k=.0135+.006*f,x=p.x+f*53.+38.+T*(.3+.3*f);vec2 j=pk(x*k+f*7.);
    float m=floor(R.y*(.36-.1*f+(.4-.1*f)*max(j.x,0.)));
    if(p.y<=m){
      float u=m-p.y,w=.5*li(u*.11+j.y*3.)+.35*li(u*.31);
      bool q=j.y/k+(w-.42)*(5.+u*.34)<0.;
      float g=u/R.y*(4.+2.*f)+.55*(li(x*.23+u*.19)-.5)+.2*li(x*.7-u*.3);
      if(i==0)c=q?r4(g,#ffe9e4,#eab4c0,#a67fae,#7a6aa6):r3(g,#8f88c2,#5d5f9f,#4b4d8c);
      else if(i==1)c=q?r4(g,#e3e6fa,#a3abdb,#5f69a8,#434c8c):r3(g,#565fa0,#39437e,#2b346a);
      else c=q?r4(g,#b4c2e8,#6c7cb6,#33437c,#222d60):r3(g,#334277,#212e5b,#18224a);
    }
  }
  for(int i=0;i<3;i++){
    float f=float(i),w=8.+f*3.5,x=p.x+f*5.+T*(.9+f*.5),j=floor(x/w),d=x-(j+.5)*w,t=h(j+f*31.);
    float b=floor(R.y*(.155-.055*f)+4.*sin(j*.9+f)),s=floor((15.+f*6.)*(.7+.6*t)),u=p.y-b;
    vec3 A1=i==0?#24346a:i==1?#16234e:#0c1535;
    if(u<s&&u>=0.){
      float v=s-u,l=4.+f,r=floor(.6+v*.13+mod(v,l)*.62+v*.06);
      float q=v-.55*abs(d);if(abs(d)<=r)c=mod(q,l)<1.5&&d<r*.6&&h(floor(d*.5)+floor(q/l)*7.+j)>.3?(i==0?#8d9fcf:i==1?#b7c4e6:#e4ecfa):d<-r*.4?A1*1.5:A1;
    }else if(u<0.&&u>-3.*s)c=u>-1.5+1.5*sin(x*.3)?#5f74ac:A1*1.25;
  }
  float g=fl(p,13.,9.,3.,2.)*.35+fl(p+7.,17.,15.,5.,3.)*.6+fl(p+3.,23.,24.,8.,4.)+fl(p+vec2(2.,3.),23.,24.,8.,4.);
  return mix(c,#eef3ff,min(g,1.)*.85);
}`,
  },
  vitre: {
    name: "Pluie sur la vitre",
    tags: "calme image mots",
    tones: ["#0b1626", "#1b2c46", "#3a3040", "#0a101c"],
    still: 9,
    code: `
vec3 bg(vec2 p){
  float y=p.y/R.y;vec3 c=r5(abs(y-.36)*1.9,#43384a,#2c3350,#1b2b47,#11203a,#0a1629);
  for(int i=0;i<20;i++){
    float f=float(i),a=h(f*3.7),r=R.y*(.03+.045*h(f+.5));
    vec2 o=vec2(a*R.x+2.*sin(T*.07+f),R.y*(.06+.5*h(f*1.9)+.36*step(.72,h(f*5.1))));
    float e=length(p-o)/r,k=.55+.3*sin(T*(.3+a*.4)+f*2.);
    vec3 g=h(f*7.7)<.55?#f0a24a:h(f*7.7)<.75?#5aa2e8:h(f*7.7)<.9?#e0605c:#62d3b0;
    if(e<1.)c=mix(c,g,(e>.78?.62:.4)*k);
  }
  return c;
}
vec3 scene(vec2 p){
  vec2 o=vec2(0.);float k=0.,w=1.;
  for(int i=0;i<3;i++){
    float f=float(i),s=13.+f*5.,x=p.x+f*7.,j=floor(x/s),a=h(j+f*17.);
    float t=T*(.045+.05*a)+a*9.,v=fract(t);v=v<.3?v*.35:v<.5?.105+(v-.3)*1.7:v<.72?.445+(v-.5)*.3:.511+(v-.72)*1.75;
    vec2 g=vec2((j+.25+.5*h(j*1.7+floor(t)+f))*s-f*7.,R.y*(1.08-v*1.2));g.x+=1.4*sin(g.y*.11+j);
    float r=2.1+1.3*a,y=p.y-g.y;vec2 q=vec2(p.x-g.x,y*(y>0.?.62:1.));
    if(length(q)<r){o=q/r;k=1.;}
    else if(y>0.&&y<R.y*.5){
      float e=abs(p.x-g.x-1.4*sin(p.y*.11+j)+1.4*sin(g.y*.11+j));
      if(e<1.6)w=0.;
      if(e<.8&&h(floor(p.y*.34)+j*9.)>.62+y/R.y){o=vec2(0.,.3);k=.55;}
    }
  }
  if(k<.1&&w>0.){
    vec2 j=floor(p/6.),g=(j+.25+.5*vec2(h(j),h(j+4.)))*6.;float r=.7+1.7*h(j+2.)*h(j+8.);
    vec2 q=p-g;if(h(j+6.)>.55&&length(q)<r){o=q/r;k=.8;}
  }
  if(k<.1)return bg(p);
  vec3 c=bg(p-o*R.y*.16)*1.18+#101a2c;
  if(o.y>.25&&o.x<.1)c+=#3c4e6c*k;
  if(o.y<-.45)c*=.62;
  return c;
}`,
  },
  houle: {
    name: "Houle au clair de lune",
    tags: "mer calme carte image",
    tones: ["#060b1e", "#16264e", "#27457c", "#040a1a"],
    still: 7,
    code: `
vec3 scene(vec2 p){
  float z=floor(R.y*.56);vec2 l=vec2(floor(R.x*.62),floor(R.y*.8));
  float y=(p.y-z)/(R.y-z),e=length(p-l),r=floor(min(R.x,R.y)*.13);
  vec3 c=r5(1.-y,#050a1c,#0a142f,#122047,#1d3262,#335083);
  c+=vec3(.9,.95,1.)*et(p,.014)*step(r+5.,e);
  c=mix(c,#6f93d6,st(clamp(1.-(e-r)/(r*2.4),0.,1.)*4.)/4.*.5);
  if(e<r+.3){
    float s=n(p*.2+4.)*.6+n(p*.45)*.4;
    c=s>.62?#b9c4dd:s>.55?#d9dfef:#f4f6ff;
    if(length(p-l-vec2(-2.,2.))>r-.4)c=mix(c,#9fb0d4,.8);
  }
  float g=fb(vec2(p.x*.03+T*.05,p.y*.11));
  if(p.y>z&&g>.6)c=mix(c,g>.67?#3c4f80:#22335f,.8);
  for(int i=0;i<9;i++){
    float f=float(i),k=f/8.,a=(.6+k*k*6.5),v=.55+k*.9;
    float x=p.x*(.16-.115*k)+f*2.7,m=z-1.-(z+4.)*k*k*.92;
    float s=sin(x+T*v)+.45*sin(x*1.83-T*v*.7+f),H=m+a*s*.7;
    if(i==4){
      float bx=floor(R.x*.2+R.x*.05*sin(T*.1)),bb=p.x;bb=bx+6.;
      float X=bb*(.16-.115*k)+f*2.7,hh=m+a*(sin(X+T*v)+.45*sin(X*1.83-T*v*.7+f))*.7;
      float q=sp(vec2(p.x-bx,p.y-floor(hh+.5)+2.),@voilier);
      if(q>0.)c=q<1.5?#dfe7f7:q<2.5?#8ea3cb:#2a1c1a;
    }
    if(p.y<=H){
      float u=H-p.y,w=abs(p.x-l.x)/(R.x*(.09+.3*k));
      c=r4(u/(3.+13.*k)+.1,mix(#4a74b4,#25508c,k),mix(#274a86,#16386c,k),mix(#16305f,#0c2450,k),mix(#0d1f45,#07142f,k));
      if(u<1.&&s>.2)c=mix(#7ba3dc,#4d82bf,k);
      float q=n(vec2(p.x*(.5-.3*k)+f*9.,p.y*1.3-T*(1.1+k)));
      if(w<1.&&q>.4+.4*w)c=mix(c,q>.62?#f2f5ff:#9dbbe8,(1.-w*.6)*(1.-.35*k));
    }
  }
  return c;
}`,
  },
  etoiles: {
    name: "Champ d’étoiles",
    tags: "calcul calme sons image",
    tones: ["#05040f", "#241546", "#123055", "#04040c"],
    still: 12,
    code: `
vec3 scene(vec2 p){
  vec2 o=vec2(.44,.6)*R,q=(p-o)/R.y;
  vec2 w=q*2.2+vec2(T*.012,-T*.007);float a=fb(w*1.6+fb(w*2.+3.)*1.5),b=fb(w*2.3-7.+a);
  float g=smoothstep(.36,.78,a);
  vec3 c=r5(g,#04040e,#0c0a22,#1b1240,#37205f,#6a3a86);
  float k=smoothstep(.5,.85,b)*g;c=mix(c,r3(k,#0b1c3a,#1d5480,#62b6c9),st(min(k*1.5,1.)*4.)/4.*.75);
  c+=vec3(.75,.82,1.)*et(p,.01)*.8;
  for(int i=0;i<6;i++){
    float f=float(i),t=fract(T*.045+f/6.),s=mix(70.,5.,t*t*.25+t*.75);
    float N=max(R.x,R.y);vec2 v=(p-o)/N*s+f*19.,j=floor(v),u=(v-j-.15-.7*vec2(h(j),h(j+3.)))*N/s;
    float m=h(j+7.);if(m<.925)continue;m=(m-.925)*13.3;
    float l=smoothstep(0.,.3,t)*smoothstep(1.,.86,t),z=max(abs(u.x),abs(u.y));
    vec3 e=m>.93?#ffd59a:m>.86?#9fd0ff:#ffffff;
    if(z<.5)c=mix(c,e,l);else if(t>.72&&z<1.5&&min(abs(u.x),abs(u.y))<.5)c=mix(c,e,l*.45);
    if(t>.8&&z<2.5&&min(abs(u.x),abs(u.y))<.5&&m>.6)c=mix(c,e,l*.25);
  }
  vec2 l=floor(vec2(.77,.845)*R);float r=floor(min(R.x,R.y)*.13);vec2 u=p-l;
  vec2 v=ro(-.42)*u;float ring=length(v*vec2(1.,3.6))/r;bool front=v.y<0.;
  float e=length(u)/r;
  if(e<1.){
    float s=dot(u/r,vec2(-.55,.6)),y=v.y/r+.05*sin(v.x*.3);
    c=r5(.62-s*.75+.18*sin(y*13.),#ffe6bd,#f0b27a,#b86a68,#6a3a66,#2a1a42);
  }
  if(ring>1.35&&ring<2.15&&(front||e>=1.)&&abs(ring-1.78)>.06){
    vec3 a=ring<1.72?#d9b08c:#8f6f8e;float s=u.x>r*.1&&!front&&e<1.5?.35:1.;
    c=mix(c,a*s,st(.62+.38*sin(ring*40.))>.5?.9:.5);
  }
  return c;
}`,
  },
  lucioles: {
    name: "Forêt de lucioles",
    tags: "nature calme image jeux",
    tones: ["#041013", "#0e3a34", "#14524a", "#030b0c"],
    still: 6,
    code: `
vec3 scene(vec2 p){
  float y=p.y/R.y,x=p.x/R.x;
  float g=exp(-pow(length((vec2(x,y)-vec2(.52,.4))*vec2(1.3,1.8)),2.)*2.2)*1.08;
  vec3 c=r5(g+.12*n(vec2(p.x*.05+T*.05,p.y*.06)),#05161a,#0a2a2b,#114440,#1f6658,#4b9676);
  float fl0=floor(R.y*.2);
  for(int i=0;i<4;i++){
    float f=float(i),w=10.+f*7.,X=p.x+f*13.7+T*(.12+.2*f),j=floor(X/w),a=h(j+f*29.);
    vec3 t=i==0?#17504a:i==1?#0f3a39:i==2?#092729:#04151a;
    float q=(.14+.12*a)*w*.55+.35*f,o=(j+.3+.4*h(j*3.1+f))*w+2.*sin(p.y*.045+a*9.),u=abs(X-o),b=R.y*(.22-.055*f)+2.*sin(j+X*.13);
    q+=max(0.,(b+9.-p.y))*.13;
    if(u<q){c=t;if(X-o<-q+1.4&&i>0)c=i==1?#1c5650:i==2?#154044:#0c2a30;if(h(floor(vec2(X*.9,p.y*.32)))>.86)c*=.8;}
    if(p.y<b+2.5*h(floor(X)+f*50.)*(1.+f*.6)){c=t;}
    float z=R.y*(.72+.045*f)+9.*sin(X*.05+f*2.)-13.*fb(vec2(X*.11+f*9.,p.y*.11+.3*sin(T*.4)));
    if(p.y>z+fl0*.1)c=t*(h(floor(vec2(X,p.y)*.5)+f)>.8?1.35:1.);
    if(i==1){
      float s=sp(vec2(p.x-floor(R.x*.56),p.y-floor(R.y*.185)),@cerf);if(s>0.)c=#06201f;
    }
  }
  for(int i=0;i<16;i++){
    float f=float(i),a=h(f*2.3),b=h(f*5.1+1.);
    vec2 o=vec2(a*R.x+7.*sin(T*(.21+.2*b)+f*3.)+3.*sin(T*.63+f),R.y*(.1+.62*b)+6.*sin(T*(.27+.17*a)+f*1.7));
    float l=smoothstep(-.35,.9,sin(T*(.55+.5*a)+f*2.4)),e=length(p-floor(o)),r=4.+5.*a;
    if(e<r)c+=#6f8a1c*floor((1.-e/r)*l*3.+B)/3.*.7;
    if(e<1.2)c=mix(c,e<.5?#fbffc4:#d6e85a,l);
  }
  return c;
}`,
  },
  phare: {
    name: "Phare",
    tags: "mer carte nord",
    tones: ["#060b20", "#17254d", "#3b3f6e", "#050a16"],
    still: 1.6,
    code: `
vec3 scene(vec2 p){
  float z=floor(R.y*.24),y=(p.y-z)/(R.y-z);
  vec2 l=floor(vec2(R.x*.24,R.y*.655));
  vec3 c=r6(y*1.05,#6a5a86,#403f72,#26305f,#15204a,#0b1434,#060b20);
  c+=vec3(.85,.9,1.)*et(p,.016)*smoothstep(.2,.5,y);
  float g=fb(vec2(p.x*.025-T*.03,p.y*.085+2.));
  if(p.y>z&&g>.55&&y<.8)c=mix(c,g>.64?#4d4a7c:#2a2f5e,st(clamp((g-.55)*12.,0.,1.))*.75+.1);
  float t=T*.5;
  for(int i=0;i<2;i++){
    float a=t+float(i)*3.14159,k=cos(a),s=sin(a);vec2 q=p-l;
    float x=q.x*sign(k),w=abs(k);
    if(x>0.){
      float o=abs(q.y-x*.05*s)-1.2,m=x*(.055+.2*max(s,0.)*(1.-w))/max(w,.25),L=R.x*(.35+1.1*w);
      float u=clamp(1.-o/max(m,.6),0.,1.)*clamp(1.-x/L,0.,1.)*smoothstep(.02,.35,w);
      c=mix(c,#ffeeb0,floor(u*(.55+.25*s)*6.+B)/6.);
    }
  }
  float b=.5+.5*sin(t*2.-1.57),e=length(p-l);
  c=mix(c,#ffdc8a,floor(clamp(1.-e/(12.+6.*b),0.,1.)*(.5+.3*b)*6.+B)/6.);
  if(p.y<=z){
    float d=z-p.y,k=d/z,w=n(vec2(p.x*(.22-.12*k),d*(1.1-.45*k)-T*(1.+k)))+.18*sin(p.x*.06+d*.9+T*.7);
    c=r4(w*.9+.05,#060f22,#0b1c38,#14305a,#27517f);
    float u=abs(p.x-l.x-4.)/(3.+d*.55);
    if(u<1.&&w>.5)c=mix(c,#ffd98a,(1.-u)*(.4+.35*b));
    if(d<1.)c=#4d5b8c;
  }
  float m=z-5.+R.y*.085*(1.-pow(abs(p.x-l.x)/(R.x*.27),2.))+3.5*h(floor(p.x*.3))+2.*h(floor(p.x));
  if(p.y<m){c=p.y>m-1.5?#4a4a68:h(floor(p*.34))>.7?#24243c:#16172b;}
  if(p.y<z-3.&&p.y<m+1.){float u=z-7.+1.6*sin(T*1.1+p.x*.21)+1.2*sin(p.x*.5-T*.7);if(p.y<u){float w=n(vec2(p.x*.17,(z-p.y)*.9-T*1.6));c=u-p.y<1.6?#b9c8e6:r3(w,#08142a,#10244a,#24467a);}}
  vec2 q=p-vec2(l.x,z);float H=l.y-z-3.,w=3.+3.4*(1.-q.y/H);
  if(q.y>R.y*.05&&q.y<H&&abs(q.x)<=floor(w)){
    bool r=fract(q.y/H*2.5+.12)<.5;float s=q.x/w;
    c=r?(s<-.35?#d8584c:s<.3?#a93a3c:#5f2132):(s<-.35?#f0ecf2:s<.3?#b8b4cc:#6d6b8f);
    if(abs(q.x)<1.&&abs(fract(q.y/H*3.)-.5)<.07)c=#ffcf70;
  }
  if(q.y>=H&&q.y<H+1.&&abs(q.x)<5.)c=#20223a;
  if(q.y>=H+1.&&q.y<H+6.&&abs(q.x)<=2.)c=abs(q.x)>1.?#2c2f4c:#fff6cf;
  if(q.y>=H+6.&&abs(q.x)<=3.-(q.y-H-6.))c=#a93a3c;
  if(q.y>=H+1.&&q.y<H+3.&&abs(q.x)==4.)c=#20223a;
  return c;
}`,
  },
  abysses: {
    name: "Fond marin",
    tags: "mer calme jeux image",
    tones: ["#0b5a78", "#0a3a5e", "#082544", "#041024"],
    still: 11,
    code: `
vec3 scene(vec2 p){
  float y=p.y/R.y;
  vec3 c=r6(1.-y*1.04,#1f8fa0,#136a86,#0d4a70,#0a3156,#071f3f,#04122a);
  float s=p.x+(R.y-p.y)*.38,r=n(vec2(s*.085+T*.06,1.))*.6+n(vec2(s*.19-T*.09,5.))*.5;
  c=mix(c,#6fd6cf,floor(smoothstep(.52,.9,r)*smoothstep(.18,1.,y)*4.+B)/4.*.42);
  float g=R.y*.13+3.*sin(p.x*.05+1.)+R.y*.05*mo(p.x*.05+3.);
  for(int i=0;i<2;i++){
    float f=float(i),m=R.y*(.3-.1*f)*mo(p.x*(.045+.02*f)+f*13.+5.)+R.y*.05;
    if(p.y<m)c=i==0?#0a2a4c:#071d39;
  }
  for(int i=0;i<7;i++){
    float f=float(i),t=fract(T*.018*(1.+h(f)*.5)+h(f*3.)),d=h(f*9.)<.5?1.:-1.;
    vec2 o=floor(vec2(d>0.?t*(R.x+30.)-15.:R.x+15.-t*(R.x+30.),R.y*(.2+.5*h(f*5.))+2.*sin(T*.8+f)));
    vec2 q=p-o;q.x*=d;float a=step(abs(q.x),3.)*step(abs(q.y),1.4-max(0.,abs(q.x)-1.5));
    if(q.x<-2.&&q.x>-6.&&abs(q.y)<=floor(-q.x-3.+.5*sin(T*7.+f)))a=1.;
    if(a>0.)c=i<3?(q.y>0.?#f2a75a:#b9624a):(q.y>0.?#5aa8c4:#2f6d95);
  }
  for(int i=0;i<4;i++){
    float f=float(i),k=i==0?1.:.45+.25*h(f),a=T*(.9+.2*f)+f*2.,u=pow(.5+.5*sin(a),2.);
    float bx=i==0?.72:i==1?.2:i==2?.42:.9,by=i==0?.8:i==1?.66:i==2?.9:.5;
    vec2 o=floor(vec2(R.x*bx+5.*sin(T*.13+f),R.y*by+6.*sin(T*.17+f*2.)+3.*sin(a-1.)));
    vec2 q=p-o;float w=R.y*.068*k*(1.+.14*u),v=R.y*.058*k*(1.-.18*u);
    vec3 A1=i==0||i==3?#ffb0e0:#b6a8ff,A2=i==0||i==3?#c75fb4:#6f63d8,A3=i==0||i==3?#6a2f86:#37388f;
    float e=length(q/vec2(w,v));
    float L=length(q)/(w*2.4);if(L<1.)c+=A2*floor((1.-L)*3.+B)/3.*.22;
    if(q.y<0.&&q.y>-v*4.6&&abs(q.x)<w*1.1){
      float d=-q.y/v;float z=abs(q.x/w*3.+.55*sin(q.y*.28+a*1.1+f)*d*.5);z=abs(fract(z+.5*0.)-.0);
      float t=q.x+1.6*sin(q.y*.3+a)*min(d*.5,1.);float cell=max(2.,floor(w*.42));
      if(mod(floor(t+50.*cell),cell)<1.&&d<2.2+2.3*h(floor(t/cell)+f*7.))c=mix(c,A1,.62-.1*d);
    }
    if(e<1.&&q.y>=-v*.12){
      float l=dot(q/vec2(w,v),vec2(-.5,.8));
      c=mix(c,r3(.5-l*.6+.25*e*e,A1,A2,A3),.88);
      if(e>.84&&q.y>0.)c=A1;
      if(length(q/vec2(w,v)-vec2(-.35,.45))<.17)c=#ffffff;
    }
  }
  for(int i=0;i<12;i++){
    float f=float(i),a=h(f*4.),t=fract(T*(.05+.04*a)+h(f*6.));
    vec2 o=vec2(R.x*(.1+.8*h(floor(f/3.)*2.7+.3))+6.*(a-.5)+2.5*sin(T*1.6+f),t*R.y*1.08);
    float w=.8+2.1*a*(.5+t*.6),e=length(p-o);
    if(e<w){c=mix(c,#a5f0f0,e>w-1.?.75:.16);if(length(p-o-vec2(-w*.4,w*.4))<.6)c=#ffffff;}
  }
  for(int i=0;i<11;i++){
    float f=float(i),a=h(f*7.3),H=R.y*(.1+.17*a),b=R.x*(f+.5*a)/10.5,u=p.y/H;
    if(u<1.){float x=b+(2.+7.*a)*sin(T*.7+f+u*2.6)*u*u*.7+1.3*sin(u*9.+f);
      float w=(2.4-1.8*u)*(.8+.4*a);if(abs(p.x-x)<w)c=p.x<x-w*.2?(a<.5?#1d8a72:#7a3a72):(a<.5?#0f5a58:#4c2358);}
  }
  if(p.y<g*.55){float u=g*.55-p.y;c=u<1.?#3f7f8c:r3(u/9.+.2*sin(p.x*.3+p.y*.8),#225a72,#123c58,#0a2440);}
  return c;
}`,
  },
};
Object.assign(sceneArt, {
  ville: {
    name: "Ville la nuit",
    tags: "ville sons jeux mots",
    tones: ["#070a20", "#2b2557", "#7a3f6e", "#080716"],
    still: 14,
    code: `
vec3 scene(vec2 p){
  float y=p.y/R.y;
  vec3 c=r6(y*1.5-.42,#9a4a72,#64376f,#3a2b63,#1f1f4e,#101437,#080b22);
  c+=vec3(.85,.88,1.)*et(p,.012)*smoothstep(.55,.8,y);
  vec2 l=floor(vec2(R.x*.24,R.y*.86));float r=R.y*.042;
  c=mix(c,#8a7fc4,floor(clamp(1.-(length(p-l)-r)/(r*1.8),0.,1.)*3.+B)/3.*.3);
  if(length(p-l)<r&&length(p-l-vec2(r*.5,r*.25))>r*.86)c=#fff0cf;
  for(int i=0;i<3;i++){
    float f=float(i),w=11.+f*4.,X=p.x+f*23.+5.,j=floor(X/w),a=h(j+f*37.+2.),u=X-j*w,W1=w-1.-floor(a*3.);
    float H=floor(R.y*(.6-.17*f+.2*(h(j*1.7+f*5.)-.4))),t=H-p.y;
    float s=h(j+f*11.+.5);if(s>.45&&t<5.+f*2.)u=abs(u-W1*.5)<W1*.5-2.?u:99.;
    vec3 k=i==0?#3a2a5c:i==1?#1f1a40:#0d0c24;
    if(s>.62&&floor(u)==floor(W1*.5)&&t<1.&&t>-7.-3.*f){c=k;
      if(t<-6.-3.*f)c=mix(#3a1020,#ff5a5a,.5+.5*sin(T*1.5+j*2.));}
    if(u<W1&&t>=0.){
      c=u<1.?k*1.45:t<1.?k*1.6:k;
      vec2 g=vec2(u-2.,t-3.),q=vec2(3.,4.+f);vec2 d=floor(g/q),m=mod(g,q);
      if(g.x>=0.&&u<W1-1.&&g.y>=0.&&m.x<2.&&m.y<(i==0?1.:2.)+step(1.5,f)){
        float o=h(d+vec2(j*13.,f*71.)),e=T*(.035+.05*o)+o*30.,v0=step(.58,h(vec2(floor(e)-1.,o*99.))),v1=step(.58,h(vec2(floor(e),o*99.)));
        float on=mix(v0,v1,smoothstep(0.,.05,fract(e)));
        vec3 z=o<.62?#ffc566:o<.86?#ffe3a6:#8fd0ff;
        c=mix(k*.8,mix(z,k,i==0?.5:i==1?.22:.05),on);
      }
      if(i==2&&a>.72&&abs(u-W1*.5)<1.5&&t>6.&&t<26.){float e=mod(t-6.,5.);c=e<4.?mix(#ff4f8f,#6a1f4c,.25+.25*sin(T*.9+j)):k;}
    }
  }
  float z=floor(R.y*.085);
  if(p.y<z){
    c=p.y>z-2.?#2a2548:#0a0918;
    float v=p.y>z*.45?1.:-1.,X=p.x*v-T*(v>0.?13.:17.),j=floor(X/29.),u=X-j*29.-14.*h(j);
    if(abs(p.y-floor(z*(v>0.?.62:.24)))<1.){
      if(h(j+v*3.)>.3){if(u>0.&&u<2.)c=v>0.?#fff2c4:#ff5a4f;else if(u>-9.&&u<=0.)c=mix(c,v>0.?#c9a860:#8f2430,(u+9.)/12.);}
    }
  }
  return c;
}`,
  },
  train: {
    name: "Vu du train",
    tags: "nature jeux mots calme",
    tones: ["#171a46", "#a3506a", "#e08a58", "#141024"],
    still: 3,
    code: `
vec3 scene(vec2 p){
  float z=floor(R.y*.4),y=(p.y-z)/(R.y-z);
  vec3 c=r6(y*1.25,#ffb566,#ee7f5e,#b8536c,#6e3f78,#36306a,#1a1d4c);
  vec2 l=vec2(floor(R.x*.64),z+R.y*.055);float e=length(p-l),r=R.y*.07;
  c=mix(c,#ffd98c,floor(clamp(1.-(e-r)/(r*2.),0.,1.)*3.+B)/3.*.45);
  if(e<r)c=p.y-l.y<r*.1&&mod(p.y-l.y,4.)<1.?#ffb566:#fff1bf;
  float g=fb(vec2(p.x*.022+T*.08,p.y*.14));
  if(y>.1&&g>.56)c=mix(c,y<.45?#ffa070:#8a4f84,floor(clamp((g-.56)*9.,0.,1.)*3.+B)/3.*.8);
  c+=vec3(.8,.85,1.)*et(p,.01)*smoothstep(.6,.9,y);
  vec2 k=pk((p.x+T*1.6)*.021+5.);float m=z+R.y*.15*max(k.x,0.);
  if(p.y<m)c=k.y+.1*li((m-p.y)*.3)<0.?#8a4a72:#5b3767;
  k=pk((p.x+T*3.)*.034+25.);m=z+R.y*.075*max(k.x,0.);
  if(p.y<m)c=k.y<0.?#5d345f:#432a55;
  float x=p.x+T*7.;m=z-1.+R.y*.03*sin(x*.045)+R.y*.015*sin(x*.11+1.);
  if(p.y<m){
    c=p.y>m-1.5?#7a4a58:#35254a;
    if(h(floor(vec2(x*.5,(m-p.y)*.7)))>.84)c=#2a1d3e;
  }
  float j=floor(x/13.),u=x-j*13.-3.,b=floor(z-3.+R.y*.03*sin(j*13.*.045)+R.y*.015*sin(j*13.*.11+1.));
  if(h(j+2.)>.52){float w=5.+floor(3.*h(j+7.));
    if(u>=0.&&u<w&&p.y>=b&&p.y<b+4.)c=(mod(u,3.)==1.||mod(floor(u),3.)==1.)&&p.y>=b+1.&&p.y<b+3.?#ffcf70:#4a2c50;
    if(p.y>=b+4.&&p.y<b+7.&&u>=p.y-b-4.&&u<w-(p.y-b-4.))c=#7c3b52;}
  else if(h(j+5.)>.4){float v=p.y-b;if(v>=0.&&v<8.&&abs(u-3.)<=2.6-abs(v-4.5)*.5)c=#2c1f42;}
  x=p.x+T*16.;m=R.y*.305+R.y*.02*sin(x*.03)+1.5*sin(x*.09);
  if(p.y<m){float d=m-p.y;c=d<1.5?#6a5230:r4(d/(R.y*.2)+.28*sin((x-d*1.6)*.19),#4b3a3a,#3a2a3c,#281c34,#1a1228);}
  float cx=floor(R.x*.3+R.x*.06*sin(T*.23)),mm=R.y*.305+R.y*.02*sin((cx+10.+T*16.)*.03)+1.5*sin((cx+10.+T*16.)*.09);
  float w=mod(floor(T*9.),4.);vec2 q=vec2(p.x-cx,p.y-floor(mm)+1.);
  float s=w<.5?sp(q,@cheval0):w<1.5?sp(q,@cheval1):w<2.5?sp(q,@cheval2):sp(q,@cheval3);
  if(s>0.)c=s<1.5?(q.y>7.?#fff6ea:#d9c3cf):#9a86a8;
  x=p.x+T*30.;m=R.y*.16+2.*sin(x*.021);
  if(p.y<m+2.*h(floor(x*.5)))c=p.y>m-1.?#3b2a33:h(floor(vec2(x*.34,p.y*.5)))>.8?#1f1526:#150e1e;
  float P=132.;x=p.x+T*30.;j=floor(x/P);u=x-j*P;
  float T1=floor(R.y*.79);
  for(int i=0;i<3;i++){float v=T1-3.-float(i)*3.,a=u/P-.5,Y=v-R.y*.05*(1.-4.*a*a);if(abs(p.y-floor(Y))<.6)c=#1b1230;}
  if(u<3.&&p.y<T1)c=u<1.?#4b3350:#1b1230;
  if(u<7.||u>P-4.){float a=u<P*.5?u-1.:u-P-1.;if(abs(a)<5.&&(p.y==T1-3.||p.y==T1-6.||p.y==T1-9.))c=#1b1230;if(abs(abs(a)-4.)<.6&&p.y<=T1&&p.y>T1-9.&&mod(T1-p.y,3.)<2.)c=#b9d0e8;}
  return c;
}`,
  },
  bougies: {
    name: "Bougies de la grande salle",
    tags: "chateau mots calme sons",
    tones: ["#120b14", "#3a2226", "#6a3c26", "#0c0710"],
    still: 4,
    code: `
vec3 scene(vec2 p){
  float L=0.,fx=0.,near=0.;vec3 k=vec3(0.);float tab=floor(R.y*.15);
  vec2 ch=vec2(floor(R.x*.5),floor(R.y*.83));float rr=floor(min(R.x*.34,R.y*.3));
  for(int i=0;i<17;i++){
    float f=float(i),a=h(f*2.7),w=1.5,H;vec2 o;
    if(i<7){float c0=f-3.;o=vec2(R.x*.5+c0*R.x*.148+3.*(a-.5),tab);H=R.y*(.055+.09*h(f*5.1+2.));w=2.;}
    else if(i<13){float c0=(f-9.5)/2.5;o=vec2(ch.x+c0*rr*(mod(f,2.)<.5?.93:1.),ch.y+(mod(f,2.)<.5?2.:-1.)*(1.-abs(c0)*.6));H=6.;w=1.;}
    else{float c0=mod(f,2.)<.5?-1.:1.;o=vec2(R.x*.5+c0*R.x*.43,R.y*(f<15.?.62:.4));H=7.;w=1.;}
    o=floor(o);H=floor(H);
    vec2 q=p-o-vec2(0.,H);float g=.82+.18*n(vec2(T*2.3,f*7.)),z=i<7?1.:i<13?.55:.7;
    float e=length(q-vec2(0.,2.))/(R.y*.19);L+=z*g*exp(-e*e*3.2)+z*g*.28/(1.+e*e*5.);
    if(abs(q.x)<=w&&q.y<0.&&q.y>=-H){float s=-q.y/H;k=q.x<-w*.3?mix(#ffe9bd,#b98a5e,s):q.x<w*.5?mix(#f0c98c,#93664a,s):mix(#b98a58,#5a3a34,s);near=1.;
      if(q.x==w&&q.y>-3.-3.*a)k=#ffe9bd;}
    if(i>=13&&q.y<-H&&q.y>=-H-2.&&abs(q.x)<4.){k=#8a6a3a;near=1.;}
    float s=floor(n(vec2(T*3.1,f*3.))*2.99)-1.,v=q.y;
    if(v>=0.&&v<8.){float c1=v>4.?s*(v>6.?1.:.5):0.,b=v<1.?0.:v<5.?1.:0.;
      if(abs(q.x-floor(c1+.5))<=b+.01){k=v<1.?#5f7fd0:abs(q.x)<1.&&v<4.?#fffbe0:v<4.?#ffd25e:v<6.?#ffae42:#f0702c;near=1.;}}
  }
  vec2 b=vec2(p.x+step(1.,mod(floor(p.y/7.),2.))*7.,p.y),j=floor(b/vec2(14.,7.)),m=mod(b,vec2(14.,7.));
  float x=p.x/R.x,s=abs(fract(x*3.)-.5),A0=R.y*(.66-.5*pow(s,2.)*(R.x/R.y)*1.4);
  bool in0=s<.36&&p.y<A0&&p.y>tab;
  float v=L*.74+.07*h(j)-.03;
  if(m.x<1.||m.y<1.)v-=.13;
  if(in0)v=v*.42-.05;
  if(abs(s-.38)<.022&&p.y<A0+4.)v+=.17;
  vec3 c=r6(v,#0c0812,#1f1219,#3d2122,#6b3a28,#a8622f,#dc9646);
  if(in0){float q=abs(s-.0);vec2 g=vec2(mod(p.x,5.),mod(p.y,7.));if(s<.24&&p.y>R.y*.3&&p.y<A0-R.y*.06){c=g.x<1.||g.y<1.?#150d18:r3(1.-(A0-p.y)/(R.y*.4)+.15*h(floor(p/vec2(5.,7.))),#1a1a3c,#27306a,#3d5596);}}
  if(p.y<tab){float d=tab-p.y;c=d<2.?r3(L*.9,#5a3420,#a8683a,#f0b866):r5(L*.75-d/R.y*2.+.1*sin(p.x*.13+h(floor(d/4.))*6.)+(mod(d,6.)<1.?-.2:0.),#0c0710,#25130f,#452317,#6f3c20,#a9652e);}
  vec2 q=p-ch;
  if(p.y>ch.y+1.&&(abs(q.x)<1.&&mod(p.y,3.)<2.||abs(abs(q.x)-(R.y*.08-(q.y-R.y*.0))*rr/(R.y*.08)*.9)<.8&&q.y<R.y*.08))c=#6a4a2a;
  float ring=length(vec2(q.x/rr,q.y/5.));
  if(abs(ring-1.)<.16)c=q.y<0.?#a87a3a:#5a3c24;
  if(q.y<-2.&&q.y>-5.&&abs(q.x)<2.)c=#8a6230;
  if(near>0.)c=k;
  return c;
}`,
  },
  ble: {
    name: "Champ de blé au vent",
    tags: "nature calme mots",
    tones: ["#1c2250", "#a4527a", "#f0a04e", "#3a200e"],
    still: 6,
    code: `
vec3 scene(vec2 p){
  float z=floor(R.y*.4),y=(p.y-z)/(R.y-z);
  vec3 c=r6(y*1.15,#ffc06a,#f08a5c,#b95672,#6f4684,#3a3878,#1d2354);
  vec2 l=vec2(floor(R.x*.3),z+R.y*.06);float e=length(p-l),r=R.y*.082;
  c=mix(c,#ffe09a,floor(clamp(1.-(e-r)/(r*2.2),0.,1.)*4.+B)/4.*.5);
  if(e<r)c=#fff3c8;
  for(int i=0;i<3;i++){float f=float(i),g=fb(vec2(p.x*.018+T*(.05+.03*f)+f*9.,p.y*(.17-.03*f)+f*3.));
    float b=smoothstep(.16,.02,abs(y-.3-.24*f));if(g*b>.5)c=mix(c,i==0?#ffb27a:i==1?#c9688a:#5f4f9a,g*b>.57?.85:.5);}
  c+=vec3(.85,.85,1.)*et(p,.01)*smoothstep(.65,.95,y);
  for(int i=0;i<5;i++){float f=float(i);vec2 o=floor(vec2(mod(T*(3.+f*.3)+f*9.+h(f)*12.,R.x+40.)-20.,R.y*(.72+.05*h(f*3.))+f*2.+3.*sin(T*.4+f)));
    vec2 q=p-o;float w=sin(T*(5.+h(f))+f*2.)>0.?1.:-1.;if(abs(q.x)<3.&&q.y==floor(abs(q.x)*w*.67+.5))c=#2c1d3c;}
  float m=z+R.y*.018*mo(p.x*.07)+2.;if(p.y<m+4.*smoothstep(.55,.8,n(vec2(p.x*.11,4.))))c=#5a3550;
  for(int i=0;i<8;i++){
    float f=float(i),k=f/7.,w=2.+k*k*9.,Y=z+1.-(z+R.y*.07)*pow(k,1.35)*.98,H=3.+R.y*.15*k*k+R.y*.03*k;
    float a=n(vec2(p.x*(.035-.02*k)-T*(.55+.2*k),f*.7))*.75+.25*n(vec2(p.x*.1-T*1.1,f));
    vec3 d=mix(#a8622c,#3a2012,k),b=mix(#e0963c,#8a5220,k),g=mix(#ffd577,#f0b04c,k);
    float top=Y+1.5*sin(p.x*.05+f*2.);
    if(p.y<top-H*.1)c=r3(a*1.3-.2-(top-p.y)/(R.y*.09)*.5,d*.55,d,b);
    for(int o=-1;o<2;o++){
      float j=floor(p.x/w)+float(o),q=h(j+f*19.),x0=(j+.2+.6*q)*w,s=(n(vec2(x0*(.035-.02*k)-T*(.55+.2*k),f*.7))-.38)*H*.75;
      float h0=H*(.75+.4*h(j+f*7.)),u=(p.y-top+H*.2)/h0;
      if(u>-.3&&u<1.06){
        float X=x0+s*u*u,v=clamp((u-.62)/.4,0.,1.),W0=k<.3?.55:.5+k*.25+(u>.6?k*2.3*sin(v*3.14)*(.72+.28*step(.5,fract(u*h0*.34))):0.);
        if(abs(p.x-X)<=W0)c=u>.6?(p.x<X?g:b):mix(d,b,.5*a+.2);
        else if(k>.55&&u>.72&&abs(abs(p.x-X)-W0-.6-v)<.5&&mod(floor(p.y),3.)<1.)c=b;
      }
    }
  }
  return c;
}`,
  },
});
Object.assign(sceneArt, {
  tunnel: {
    name: "Tunnel",
    tags: "calcul jeux sons",
    tones: ["#0a1030", "#1d2c6c", "#3c2a6a", "#05060f"],
    still: 2.6,
    code: `
vec3 scene(vec2 p){
  float S=min(R.x*.62,R.y*.42);vec2 o=floor(vec2(.5*R.x+S*.09*sin(T*.19),R.y*.56+S*.05*sin(T*.23)));
  vec2 q=(p-o+.5)/S,a=abs(q*vec2(1.,.82));
  float r=pow(pow(a.x,5.)+pow(a.y,5.),.2),d=.62/r,z=d+T*.42;
  bool side=a.x>a.y,low=!side&&q.y<0.;
  float u=side?q.y*.82/r:q.x/r,f=fract(z),c0=floor(z),l=exp(-pow((f-.5)*3.4,2.))*.85+.1;
  float fade=1./(1.+d*d*.055);
  vec3 L=mod(c0,3.)<.5?#ffb866:mod(c0,3.)<1.5?#6aa6ff:#b88cff;
  vec2 j=vec2(floor(z*4.),0.);float off=mod(j.x,2.)*.5,g=low?u*5.:u*4.;j.y=floor(g+off);
  float e=.45*h(j+3.)-.1,m=S/(d*d)*.14;
  float lines=(fract(z*4.)<.16||fract(g+off)<.1)?1.:0.;
  float v=(l+e*.35)*fade;if(d<4.5)v-=lines*.2*fade;
  vec3 c=r5(v*1.15,#04050d,#0d1230,#1c2356,#38407f,#6670b4);
  c=mix(c,c*L*1.55,.62);
  if(low){
    c=r4(v*.9,#04050c,#0c0e22,#1d1d3c,#37345c)*mix(vec3(1.),L*1.3,.5);
    if(fract(z*6.)<.42&&abs(u)<.58)c*=1.55;
    if(abs(abs(u)-.38)<.03+.012*d)c=mix(#20284e,#dfeaff,clamp(l*fade*1.25,0.,1.));
  }
  float w=.016+.01*d;
  if(abs(f-.5)<w&&!low)c=mix(L,#ffffff,.35)*(fade*.95+.05);
  if(!low&&abs(f-.5)<w*3.5)c+=L*.16*fade;
  if(side&&abs(u+.12)<.045&&abs(f)<.12&&d<6.)c=#05060f;
  c*=.3+.7*smoothstep(.55,1.9,d);
  float k=length(q*vec2(1.,.85));c=mix(c,#9fc0ff,floor(clamp(1.-k/.16,0.,1.)*4.+B)/4.*.55);
  if(r<.052)c=q.y*.82<-.02?#4a5a9a:#dfe8ff;
  return c;
}`,
  },
  lanternes: {
    name: "Lanternes volantes",
    tags: "fete calme mots noel",
    tones: ["#0a0a26", "#2c1c50", "#6a3558", "#07071a"],
    still: 9,
    code: `
vec3 scene(vec2 p){
  float z=floor(R.y*.2),d=z-p.y;vec2 q=p;
  if(d>0.)q=vec2(p.x+floor(sin(p.y*1.5+T*1.2)*min(d*.08,1.7)+.5),z+d*1.35);
  float y=(q.y-z)/(R.y-z);
  vec3 c=r6(y*1.2,#8a4a5e,#5f3462,#3b2460,#221a4c,#121238,#080926);
  if(d<=0.)c+=vec3(.9,.88,1.)*et(q,.013)*smoothstep(.25,.6,y);
  float m=z+R.y*(.035+.075*mo(q.x*.021+4.));if(q.y<m)c=q.y>m-1.?#5a365e:#2a1a40;
  m=z+R.y*(.01+.06*mo(q.x*.035+14.))*smoothstep(.1,.6,abs(p.x/R.x-.5)*1.5);if(q.y<m)c=#150f2a;
  vec3 g=vec3(0.);
  for(int i=0;i<17;i++){
    float f=float(i),k=f/16.,a=h(f*3.3),s=(.011+.021*k*k)*R.y+.7,v=.011+.012*k;
    float t=fract(T*v+h(f*7.1)+f*.37);
    vec2 o=vec2(R.x*(.04+.92*fract(f*.618+a*.2))+(3.+5.*k)*sin(T*(.16+.1*a)+f*2.),z-10.+t*(R.y*1.12-z+20.));
    vec2 u=q-floor(o);float e=length(u-vec2(0.,s*.6));
    float b=.84+.16*sin(T*(1.1+a)+f*5.);
    g+=#ff8a3a*max(0.,1.-e/(s*4.2))*max(0.,1.-e/(s*4.2))*(.5+.35*k)*b;
    float w=floor(s*(.74+.3*clamp(u.y/(s*2.3),0.,1.))+.3);
    if(u.y>=0.&&u.y<s*2.3&&abs(u.x)<=w-(u.y>s*2.3-1.1?1.:0.)){
      float n0=u.y/(s*2.3)+.16*abs(u.x)/w;
      c=r5(n0*1.1,#fff3b8,#ffcf63,#ff9c3e,#e2632c,#a33a28)*(b*.25+.75)*(.55+.45*k);
      if(s>3.&&abs(abs(u.x)-floor(w*.55))<.5)c*=.86;
      if(u.y<1.)c=#6a2a1c;g*=0.;
    }
  }
  c+=floor(g*6.+B)/6.;
  if(d>0.){c=c*.66+#040414*.6;if(n(vec2(p.x*.14,d*1.3-T*.9))>.74)c+=#2c1c3a*.7;if(d<1.)c=#4a3050;}
  return c;
}`,
  },
  cometes: {
    name: "Pluie d’étoiles filantes",
    tags: "calme fete nord sons image",
    tones: ["#050822", "#141c52", "#2e4a7e", "#04060f"],
    still: 3.2,
    code: `
vec3 scene(vec2 p){
  float y=p.y/R.y;
  vec3 c=r6(y*1.12-.1,#3d6a96,#28487e,#1a2c64,#101b48,#0a1034,#060824);
  vec2 w=ro(.62)*(p-R*vec2(.5,.62));float b=exp(-pow(w.y/(R.y*.13),2.)),f0=fb(w*vec2(.03,.055)+7.);
  float m0=b*smoothstep(.3,.75,f0);
  c=mix(c,r3(m0*1.2,#1c2a66,#4a4f9c,#9aa0dc),st(min(m0*1.3,1.)*4.)/4.*.62);
  c+=vec3(.85,.92,1.)*et(p,.016+.05*b);
  for(int i=0;i<9;i++){
    float f=float(i),P=2.6+1.9*h(f*3.7),t=T/P+h(f*9.1),j=floor(t),u=fract(t)*P/1.25;
    if(u<1.){
      vec2 s=vec2(R.x*(.15+1.1*h(vec2(j,f))),R.y*(.62+.42*h(vec2(j,f+20.)))),v=normalize(vec2(-1.,-.62));
      float L=R.y*(.3+.25*h(vec2(j,f+4.))),H=L*(1.-(1.-u)*(1.-u));
      vec2 q=p-s;float x=dot(q,v),e=abs(dot(q,vec2(-v.y,v.x))),l=(H-x)/(L*.62);
      float k=sin(u*3.14159);k=sqrt(k);
      if(l>=0.&&l<1.&&x>0.&&e<(l<.18?1.05:.66))c=mix(c,l<.05?#ffffff:l<.3?#cfeaff:#6f9ee6,floor((1.-l)*k*5.+B)/5.);
      float g=length(q-v*H);if(g<5.)c+=#5a86d8*(1.-g/5.)*k*.55;
    }
  }
  float m=R.y*(.19+.06*mo(p.x*.02+3.));if(p.y<m)c=p.y>m-1.5?#2c4a74:#12203f;
  float x=p.x/R.x;m=floor(R.y*(.1+.075*sin(x*2.5+.35)+.02*sin(x*9.)));
  vec2 o=vec2(floor(R.x*.63),floor(R.y*(.1+.075*sin(.68*2.5+.35)+.02*sin(.68*9.)))-2.);
  float s=sp(p-o,@coupole);if(s>0.)c=s<1.5?(p.x-o.x<5.?#7d9ccb:p.x-o.x<9.?#4d6796:#2c4370):s<2.5?#ffe6a0:#16223f;
  o=vec2(floor(R.x*.16),floor(R.y*(.1+.075*sin(.22*2.5+.35)+.02*sin(.22*9.)))-1.);
  s=sp(p-o,@arbre);if(s>0.)c=#060c1c;
  if(p.y<m)c=p.y>m-1.5?#1c3050:h(floor(p*vec2(1.,.5)))>.9?#0c1730:#070d1e;
  if(p.y<m+2.&&p.y>=m&&h(floor(p.x)+.5)>.6)c=#0b1630;
  vec2 q=p-vec2(floor(R.x*.42),floor(R.y*(.1+.075*sin(.42*2.5+.35)+.02*sin(.42*9.))));float fl=.8+.2*n(vec2(T*3.,1.));
  float g=length(q*vec2(1.,1.4));c+=#ff8a34*floor(max(0.,1.-g/15.)*fl*4.+B)/4.*.45;
  if(abs(q.x)<2.&&q.y>=0.&&q.y<4.+fl*1.2&&abs(q.x)<=(4.5-q.y)*.5)c=q.y<2.?#fff2b0:#ff9a3a;
  if(q.y>=0.&&(abs(q.x+6.)<1.5&&q.y<4.||abs(q.x-6.)<1.5&&q.y<3.||abs(q.x+6.)<1.&&q.y<6.||abs(q.x-6.)<1.&&q.y<5.))c=q.x*sign(q.x)<6.?#5a3424:#0a1226;
  return c;
}`,
  },
  egaliseur: {
    name: "Égaliseur",
    tags: "son sons jeux",
    tones: ["#0a0e24", "#16245c", "#3a62c8", "#05060f"],
    still: 2.2,
    fixed: true,
    code: `
float lv(float j,float t){
  float a=.44+.24*sin(t*2.1+j*.72)+.18*sin(t*3.3-j*1.31)+.42*n(vec2(j*.7,t*1.7))-.1;
  return clamp(a*(.72+.28*sin(t*1.05)),.04,1.);
}
vec3 scene(vec2 p){
  vec2 o=floor(vec2(R.x*.5,R.y*.64));float e=length(p-o),b=lv(1.,T),S=min(R.x*.5,R.y*.4);
  float k=e/S,w=.5+.5*sin(e*.42-T*2.2);
  vec3 c=r5(max(0.,1.-k*.8)*(.3+.25*b)+.1*w*max(0.,1.-k*.85),#05060f,#0a0e26,#121a45,#1e2c6c,#2f4596);
  for(int i=0;i<3;i++){float f=float(i),r=S*(.34+.27*f)+S*.05*lv(f*3.+2.,T-.1*f);if(abs(e-r)<.7+.3*b)c=mix(c,i==0?#8fb4ff:i==1?#5b78dd:#3a4ba8,.72);}
  if(e<S*(.17+.05*b))c=r3(1.-length(p-o-vec2(-2.,2.))/(S*.24),#1b2a66,#4a6cd0,#b9d2ff);
  float W0=floor(max(7.,R.x/16.)),n0=floor(R.x/W0),x0=floor((R.x-n0*W0+2.)*.5),x=p.x-x0,j=floor(x/W0),u=x-j*W0;
  if(j>=0.&&j<n0&&u<W0-2.){
    float s=abs(j-(n0-1.)*.5)/n0*2.,H=R.y*.4*lv(j,T)*(1.-.35*s),pk0=0.;
    for(int i=0;i<9;i++){float f=float(i);pk0=max(pk0,R.y*.4*lv(j,T-f*.11)*(1.-.35*s)-f*f*.32);}
    float g=floor(p.y/4.),m=mod(p.y,4.);
    if(m<3.&&g*4.<R.y*.4){
      float v=g*4./(R.y*.36);vec3 a=v<.28?#2c50c8:v<.55?#5b8cf5:v<.78?#a5d0ff:#ffd46b;
      if(g*4.<H)c=a*(u<1.?1.18:u>W0-4.?.78:1.)*(m>1.5?1.08:.92);
      else if(g==floor(pk0/4.))c=#fff0c0;
      else c=mix(c,#141b3c,.55);
    }
    float q=R.y-1.-p.y;g=floor(q/4.);m=mod(q,4.);H=R.y*.17*lv(n0-j+9.,T-.05)*(.4+.6*s);
    if(m<3.&&g*4.<H)c=(g<2.?#2c50c8:g<4.?#4a6fdd:#8a6fe8)*(.9-.4*g*4./H);
  }
  float yy=o.y+R.y*.045*(sin(p.x*.13+T*3.)*b+.6*sin(p.x*.31-T*4.1)*lv(4.,T))*sin(p.x/R.x*3.14159);
  if(abs(p.y-floor(yy))<1.)c=mix(c,#dcebff,.8);
  return c;
}`,
  },
  carte: {
    name: "Carte ancienne",
    tags: "carte mots nord",
    tones: ["#14263a", "#4a3820", "#2c2212", "#10202f"],
    still: 20,
    fixed: true,
    code: `
float e(vec2 p){vec2 q=(p+vec2(T*.55,T*.2))*.0135+5.;return fb(q+.35*fb(q*1.7+9.));}
vec3 scene(vec2 p){
  float a=e(p),b=e(p+vec2(1.,0.)),d=e(p+vec2(0.,1.)),S=.47,N=30.;
  vec3 c;float q=max(floor(b*N),floor(d*N)),i=floor(a*N);
  bool line=floor(b*N)!=i||floor(d*N)!=i,coast=(a<S)!=(b<S)||(a<S)!=(d<S);
  float g=h(floor(p*.5))*.09+.05*h(p);
  if(a<S){
    c=r4((S-a)*4.6+g,#24506a,#183c55,#112c43,#0c2033);
    if(line&&a>S-.11)c=mix(c,#4f8aa0,.55-.45*(S-a)*9.);
    if(mod(p.y,4.)<1.&&a>S-.022)c=#4f8aa0;
    float w=mod(floor(p.y/9.),2.)*11.,x=mod(p.x+w,22.);if(a<S-.09&&h(floor(vec2((p.x+w)/22.,p.y/9.)))>.62&&x<7.&&mod(p.y,9.)==(x<1.||x>2.&&x<5.||x>5.9?3.:4.))c=#2f6078;
  }else{
    c=r5((a-S)*3.6+g,#6a5230,#5c4526,#4c381e,#3c2b18,#2c2012);
    if(line){float k=max(i,max(floor(b*N),floor(d*N)));c=mod(k,4.)<.5?#c99f58:#8f6d3a;}
    if(a>.68&&mod(p.x+p.y*2.,6.)<1.)c=#8f6d3a;
    vec2 t=floor(p/vec2(7.,8.)),m=p-t*vec2(7.,8.);if(h(t+2.)>.6&&a>S+.04&&a<S+.11&&m.y>1.&&m.y<6.&&abs(m.x-3.)<=(6.-m.y)*.45)c=#3f5a34;
  }
  if(coast)c=#f0cd86;
  vec2 k=mod(p+vec2(6.,10.),vec2(27.,27.));if((k.x<1.&&mod(p.y,4.)<2.)||(k.y<1.&&mod(p.x,4.)<2.))c=mix(c,#e8d5a8,.2);
  vec2 o=floor(vec2(R.x*.76,R.y*.845)),u=p-o;float r=floor(min(R.x,R.y)*.145),l=length(u);
  if(l<r*1.05){vec2 w=abs(u);
    if(abs(l-r*.72)<.55||abs(l-r*.98)<.55)c=#d9b36a;
    float s=min(w.x,w.y),v=max(w.x,w.y);
    vec2 z=abs(ro(.785398)*u);float s2=min(z.x,z.y),v2=max(z.x,z.y);
    if(s2<(r*.66-v2)*.24)c=u.x*u.y>0.?#a98446:#5d4524;
    if(s<(r*1.02-v)*.2)c=(w.x<w.y?u.x*u.y:-u.x*u.y)>0.?#f6e2b0:#8d3a2a;
    if(l<1.5)c=#2c2012;
  }
  float x0=R.x*.1,x1=R.x*.62,X=p.x-x0,A=R.y*.16+R.y*.045*sin(p.x*.085)+R.y*.02*sin(p.x*.19+1.),t=min(1.,fract(T*.022)*1.25),hd=x0+(x1-x0)*t;
  if(X>0.&&p.x<hd&&abs(p.y-floor(A))<1.+.6*abs(cos(p.x*.085))&&mod(p.x,6.)<4.)c=#e0533c;
  u=abs(p-floor(vec2(x1+5.,R.y*.16+R.y*.045*sin((x1+5.)*.085)+R.y*.02*sin((x1+5.)*.19+1.))));
  if(max(u.x,u.y)<4.&&abs(u.x-u.y)<1.)c=#ff6a4c;
  u=p-floor(vec2(hd,R.y*.16+R.y*.045*sin(hd*.085)+R.y*.02*sin(hd*.19+1.))+vec2(-6.,-1.));
  float s=sp(u,@voilier);if(s>0.&&t<1.)c=s<1.5?#fff3d6:s<2.5?#cdb588:#5a2c1c;
  float bd=min(min(p.x,R.x-1.-p.x),min(p.y,R.y-1.-p.y));
  if(bd<5.){float m=p.x<5.||p.x>R.x-6.?p.y:p.x;c=bd<1.?#1c140a:bd<3.?(mod(floor(m/9.),2.)<1.?#d9b36a:#3a2814):bd<4.?#1c140a:#a98446;}
  return c;
}`,
  },
  chiffres: {
    name: "Pluie de chiffres",
    tags: "calcul",
    tones: ["#050a1c", "#0e2150", "#1b3a80", "#040612"],
    still: 7,
    fixed: true,
    code: `
vec3 rain(vec3 c,vec2 p,float s,float f,float k){
  vec2 C=vec2(5.,7.)*s,o=p+vec2(f*3.,f*5.);float i=floor(o.x/C.x),a=h(i+f*41.),N=floor(R.y/C.y)+14.;
  float j=floor((R.y+40.-o.y)/C.y),t=T*(1.9+2.3*a)/s*1.3+a*90.,hd=mod(t,N),l=floor(hd)-j;
  if(l<0.)l+=N;
  if(a<(s>2.5?.62:s>1.5?.42:.3))return c;
  vec2 g=vec2(i,j);float q=floor(T*(.35+.5*h(g+3.))+h(g)*9.),id=floor(h(g+q*7.3)*15.99);
  vec2 u=floor(mod(o,C)/s);u.y-=1.;
  if(u.x<3.&&u.y>=0.&&u.y<5.&&sp(vec2(id*4.+u.x,u.y),@chiffres)>0.){
    float v=clamp(1.-l/12.,0.,1.);bool gold=h(i*3.1+f)>.8;
    float m=floor((1.-v)*5.);
    vec3 e=gold?(m<1.?#ffe9a8:m<2.?#eab54c:m<3.?#b07c2c:m<4.?#6f4c1e:#3a2812):(m<1.?#dbe9ff:m<2.?#86aef7:m<3.?#4a78d8:m<4.?#274a96:#152c60);
    if(l<1.)e=#ffffff;
    c=mix(c,e,v>0.?k:0.);
  }
  return c;
}
vec3 scene(vec2 p){
  float y=p.y/R.y;
  vec3 c=r4(1.15-abs(y-.66)*2.2+.25*sin(p.x*.05+T*.1)*.4,#04060f,#070c20,#0b1534,#102048);
  if(mod(p.x+1.,10.)<1.||mod(p.y,14.)<1.)c+=#0c1738*.35;
  c=rain(c,p,1.,0.,.32);c=rain(c,p,2.,1.,.8);c=rain(c,p,3.,2.,1.);
  return c;
}`,
  },
  moulin: {
    name: "Moulin au couchant",
    tags: "nature calme mots",
    tones: ["#23194e", "#a03f6c", "#f2894e", "#1c1226"],
    still: 5,
    code: `
vec3 scene(vec2 p){
  float z=floor(R.y*.26),y=(p.y-z)/(R.y-z);
  vec3 c=r6(y*1.22,#ffc16a,#f58a54,#cb5266,#863a72,#472a66,#231a4e);
  vec2 l=vec2(floor(R.x*.33),z+R.y*.17);float e=length(p-l),r=R.y*.125;
  c=mix(c,#ffd07a,floor(clamp(1.-(e-r)/(r*1.5),0.,1.)*4.+B)/4.*.4);
  if(e<r){float v=(l.y+r-p.y)/(2.*r);c=r4(v*1.1,#fff6c4,#ffe08a,#ffb45e,#f5805a);if(v>.5&&mod(l.y-p.y,7.)<(v-.5)*7.)c=r6(y*1.22,#ffc16a,#f58a54,#cb5266,#863a72,#472a66,#231a4e);}
  for(int i=0;i<3;i++){float f=float(i),g=fb(vec2(p.x*.017-T*(.05+.03*f)+f*5.,p.y*.16+f*3.)),b=smoothstep(.15,.02,abs(y-.34-.22*f));
    if(g*b>.5)c=mix(c,i==0?#ffab6a:i==1?#b8507a:#5d3c82,g*b>.57?.9:.5);}
  c+=vec3(.9,.85,1.)*et(p,.011)*smoothstep(.62,.9,y);
  for(int i=0;i<6;i++){float f=float(i),s=mod(f,2.)<1.?1.:-1.;vec2 o=floor(vec2(mod(T*2.6,R.x+50.)-25.-abs(f-2.5)*4.,R.y*.74+(f-2.5)*3.+2.*sin(T*.5)));
    vec2 q=p-o;float w=sin(T*4.+f)>0.?1.:-1.;if(abs(q.x)<3.&&q.y==floor(abs(q.x)*w*.67+.5))c=#2c1740;}
  float m=z+R.y*.04*mo(p.x*.045+2.);if(p.y<m)c=p.y>m-1.?#b0506a:#5c2f5c;
  float X=floor(R.x*.7),bs=z+R.y*.055,q0=(p.x-X)/R.x;m=z-2.+R.y*.07*exp(-q0*q0*9.);
  if(p.y<m)c=p.y>m-1.5?#8a4560:r2((m-p.y)/(R.y*.07),#44234e,#2e1a40);
  float H=R.y*.2;vec2 q=p-vec2(X,bs);float w=R.y*.05*(1.-.38*q.y/H);
  if(q.y>=-3.&&q.y<H&&abs(q.x)<=w){
    float s=q.x/w;c=s<-.5?#c98a7c:s<.05?#8d5566:s<.6?#5a3450:#3c2240;
    if(mod(q.y,6.)<1.&&h(floor(vec2(q.x*.34,q.y/6.)))>.5)c*=.8;
    vec2 u=vec2(abs(q.x),mod(q.y,H*.44));if(u.x<1.5&&u.y>H*.2&&u.y<H*.2+4.)c=#ffd873;
    if(q.y<H*.18-2.&&abs(q.x)<2.5)c=#24142c;
  }
  if(q.y>=H*.42&&q.y<H*.42+1.&&abs(q.x)<w+3.)c=#24142c;
  if(q.y>=H&&q.y<H+R.y*.035&&abs(q.x)<=w*(1.-pow((q.y-H)/(R.y*.04),2.))+1.)c=q.x<0.?#7a3040:#4a2034;
  vec2 k=p-vec2(X,floor(bs+H+1.));float A1=T*.42,L=R.y*.165;
  for(int i=0;i<4;i++){
    vec2 v=ro(-A1-float(i)*1.5708)*k;
    if(v.x>0.&&v.x<L){
      if(abs(v.y)<.75)c=#24142c;
      else if(v.x>L*.2&&v.y>0.&&v.y<L*.235){bool gr=mod(v.x,L*.16)<1.||abs(v.y-L*.118)<.5||v.y>L*.235-1.;c=gr?#3a2038:mix(c,#f6cfae,.66);}
    }
  }
  if(length(k)<2.)c=#1a0e20;
  if(p.y<z-1.){
    float d=z-1.-p.y,t=(p.x-R.x*.46)/(d+7.)*3.4,j=floor(t),f=t-j,a=mod(j+40.,4.);
    vec3 t1=a<.5?#d8434e:a<1.5?#f0a840:a<2.5?#d65a92:#8a4fb8;
    float u=h(floor(vec2(p.x/(1.+d*.03)+j*7.,p.y/(1.+d*.02))));
    c=f<.3?r2(u,#1b2a24,#2c3a2a):u>.36?t1*(.5+.4*u-.1*d/z):t1*.34;
    if(f>=.3&&u>.93)c=t1*1.15;
    c*=1.-.45*d/z;if(d<1.)c=#4a2a48;
  }
  return c;
}`,
  },
  canyon: {
    name: "Canyon",
    tags: "nature jeux calcul",
    tones: ["#2a1f52", "#b0506a", "#e0864e", "#2a1018"],
    still: 4,
    code: `
vec3 wall(vec2 p,float f,float d){
  float y=p.y+4.*n(vec2(p.x*.05,f))+2.*n(vec2(p.x*.16,f+3.));y+=9.*n(vec2(y*.09,f*5.+1.));float s=floor(y/(5.+2.*f)),a=h(s+f*17.);
  vec3 c=a<.2?#f0b878:a<.45?#d8784a:a<.7?#b0503f:a<.88?#8c3c44:#c98a6a;
  float u=mod(y,5.+2.*f);if(u<1.)c*=.66;else if(u>4.+2.*f)c*=1.12;
  c*=.86+.24*n(vec2(p.x*.33+f*7.,p.y*.07));
  if(h(floor(vec2(p.x,p.y*.13))+f*5.)>.9)c*=.8;
  return mix(c*.62,c,clamp(d,0.,1.));
}
float edge(float y,float f,float s){float j=floor((y+s*9.)/(7.+2.*f));return (h(j+f*9.+s*40.)-.5)*R.x*.07+2.*h(floor(y*.5)+s*7.)+R.x*.03*sin(y*.06+s*3.+f);}
vec3 scene(vec2 p){
  float y=p.y/R.y;
  vec3 c=r6((y-.3)*1.55,#ffb070,#ee7d5c,#b9506e,#713f7c,#40306c,#221c50);
  c+=vec3(.9,.85,1.)*et(p,.013)*smoothstep(.7,.95,y);
  vec2 l=vec2(R.x*.53,R.y*.45);float e0=length(p-l),r=R.y*.05;
  c=mix(c,#ffe3a0,floor(clamp(1.-(e0-r)/(r*3.),0.,1.)*4.+B)/4.*.5);if(e0<r)c=#fff4cc;
  float g=fb(vec2(p.x*.02+T*.06,p.y*.12));if(y>.6&&g>.58)c=mix(c,#a0506e,floor(clamp((g-.58)*8.,0.,1.)*3.+B)/3.*.7);
  float x=p.x/R.x,m=R.y*(.37+(abs(x-.38)<.09?.085:0.)+(abs(x-.69)<.05?.05:0.)+.02*h(floor(p.x*.25)));
  if(p.y<m)c=p.y>m-1.5?#d87a62:mod(p.y,6.)<1.?#7c3c5c:#90486a;
  vec2 o=vec2(floor(R.x*(.5+.2*cos(T*.22))),floor(R.y*(.71+.045*sin(T*.44))));
  float w=sin(T*.9);w=w>.75?sin(T*9.):1.;float s=w>0.?sp(p-o,@aigle1):sp(p-o,@aigle0);if(s>0.)c=s<1.5?#2a1630:#f4e3d0;
  for(int i=0;i<3;i++){
    float f=float(i),O=(.15+.045*f),L1=R.x*(.39-.115*f)*(1.-.62*pow(y,1.6)*(1.-.18*f)),L=L1+edge(p.y,f,0.),Q=R.x-L1*1.04-edge(p.y,f,1.);
    float top=R.y*(.66+.16*f);float T0=top+R.y*.03*h(floor(p.x/9.)+f);
    if(p.y<T0){
      float k=i==0?.5:i==1?.78:1.;vec3 hz=i==0?#a0506a:#7a3a58;
      if(p.x<L){c=mix(hz,wall(p,f,.35+(L-p.x<2.?1.:0.)+.25*sin(p.x*.3)),k)*(i==2?.58:.84);if(L-p.x<1.)c*=1.35;}
      if(p.x>Q){c=mix(hz,wall(p+77.,f,.1),k)*(i==2?.42:.6);}
    }
  }
  float z=R.y*.2;
  if(p.y<z){
    float d=(z-p.y)/z,cx=R.x*(.52+.1*sin(d*4.2+.4)*(1.-d*.3)),W0=R.x*(.03+.34*d*d+.05*d),u=abs(p.x-cx);
    if(u<W0){float q=n(vec2(p.x*(.3-.2*d),(z-p.y)*1.1+T*1.6));c=r4(q*1.2-.1,#1c3a4e,#2c6472,#58a0a0,#ffd9a8);if(u>W0-1.5)c=#8fc8c0;}
    else if(u<W0+4.+R.x*.12*d+3.*h(floor(p.x*.4))){c=h(floor(p*.5))>.7?#8a4a3c:#6a3434;c*=1.-.35*d;if(h(floor(vec2(p.x/4.,p.y/3.))+5.)>.8)c=#3c4a2c;}
  }
  return c;
}`,
  },
});
Object.assign(sceneArt, {
  volcan: {
    name: "Volcan lointain",
    tags: "nature jeux nord",
    tones: ["#120a22", "#4a1a3a", "#a83a2c", "#0a0612"],
    still: 6,
    code: `
vec3 scene(vec2 p){
  float z=floor(R.y*.22),d=z-p.y;vec2 q=p;
  if(d>0.)q=vec2(p.x+floor(sin(p.y*1.6+T*1.1)*min(d*.08,1.7)+.5),z+d*1.45);
  float y=(q.y-z)/(R.y-z);
  vec3 c=r6(y*1.15,#b0483a,#7c2c44,#4e1f48,#2e1740,#1a1032,#0d0920);
  if(d<=0.)c+=vec3(1.,.85,.8)*et(q,.014)*smoothstep(.3,.7,y);
  float H=R.y*.33,X=floor(R.x*.56),W0=min(R.x*.62,R.y*.5),cr=R.y*.03,t0=z+H;
  vec2 k=q-vec2(X,t0);
  float u=k.y/(R.y*.42);
  if(k.y>-3.){
    float w=cr*.7+k.y*.2+R.y*.055*u,ax=X+k.y*.2+R.y*.03*sin(u*5.-T*.22),s=(q.x-ax)/w;
    float g=fb(vec2(q.x*.062-k.y*.012,q.y*.062-T*.42)),v=1.-abs(s)+(g-.5)*1.5;
    float l=clamp(1.-u*1.5,0.,1.);
    if(v>.18&&u<1.5)c=mix(c,mix(r4(g*1.25-.15,#1d1430,#33203f,#54304c,#7c4655),r4(g*1.3-.1,#5c1f2c,#a33a2a,#e8702e,#ffc25a),floor(l*l*5.+B)/5.),clamp((v-.18)*4.,0.,1.)*(1.-.55*clamp(u-.5,0.,1.)));
  }
  float e=length(k*vec2(1.,1.15));c+=#ff5a20*floor(max(0.,1.-e/(R.y*.2))*5.+B)/5.*(.34+.06*sin(T*1.3));
  float a=abs(k.x),m=z+H*pow(max(0.,1.-max(a-cr,0.)/W0),2.3)+1.5*li(q.x*.4);
  if(a<cr)m-=(1.-a/cr)*3.;
  if(q.y<m){
    float v=m-q.y,w=li(q.x*.16+v*.02)+.5*li(q.x*.5);
    c=r4(k.x/W0*.9+.52+(w-.75)*.35,#5c2a42,#3a1d38,#24142e,#150d22);
    for(int i=0;i<4;i++){
      float f=float(i),h0=t0-q.y,o=(f-1.4)*(3.+h0*(.2+.05*f))*.62+2.6*sin(h0*.13+f*2.)*min(h0*.06,1.)+1.3*sin(h0*.37+f);
      float b=abs(k.x-o),L=H*(.95-.2*mod(f*2.,3.)),b1=1.5-h0/L;
      if(h0<L&&h0>-1.){
        float n0=n(vec2(h0*.16-T*1.5,f*7.));
        if(b<max(.55,b1))c=r4(n0*.9+.35*(1.-h0/L),#a82a1c,#ee5a22,#ff9a3a,#ffe08a);
        else if(b<b1+2.5)c=mix(c,#a02a20,(1.-h0/L)*.5);
      }
    }
  }
  for(int i=0;i<14;i++){
    float f=float(i),v=.1+.07*h(f),t=fract(T*v+h(f*3.));
    vec2 o=vec2(X+(h(f*5.+floor(T*v+h(f*3.)))-.5)*R.y*.34*t+6.*sin(t*6.+f)+t*t*14.,t0+R.y*.02+R.y*.42*t);
    if(length(floor(o)-q)<(h(f*8.)>.7?1.1:.6)&&t<.95)c=mix(c,t<.35?#ffe59a:#ff8a3a,1.-t*.8);
  }
  float ml=z+R.y*(.01+.035*mo(q.x*.05+3.));if(q.y<ml&&d<=0.)c=#140a1c;
  if(d>0.){c=c*.68+#080414*.5;float w=n(vec2(p.x*.14,d*1.3-T*1.));if(w>.72)c+=#5a1c18*.8;if(d<1.)c=#5a2a34;}
  float g=R.y*.045+R.y*.055*pow(abs(p.x/R.x-.45)*2.,2.)+1.5*h(floor(p.x*.5));
  vec2 o=vec2(floor(R.x*.06),floor(R.y*.075));float sw=floor(1.4*sin(T*.7)*smoothstep(4.,20.,p.y-o.y)+.5);
  float s=sp(vec2(p.x-o.x-sw,p.y-o.y),@palmier);if(s>0.)c=#07040e;
  o=vec2(floor(R.x*.86),floor(R.y*.07));sw=floor(1.4*sin(T*.7+1.)*smoothstep(4.,20.,p.y-o.y)+.5);
  s=sp(vec2(o.x+17.-p.x-9.-sw,p.y-o.y),@palmier);if(s>0.)c=#07040e;
  if(p.y<g)c=p.y>g-1.?#2a1220:#07040e;
  return c;
}`,
  },
  orage: {
    name: "Orage lointain",
    tags: "nature calme nord image",
    tones: ["#0c0e1c", "#2a3048", "#6a7264", "#0a0c12"],
    still: 2.1,
    code: `
float env(float u){return smoothstep(0.,.16,u)*exp(-max(u-.16,0.)*2.1);}
vec3 scene(vec2 p){
  float z=floor(R.y*.25),y=(p.y-z)/(R.y-z);
  vec3 c=r5(y*2.6,#ffc27a,#d08a6e,#8a6a80,#4c4a72,#2a3054);
  float q=fb(vec2(p.x*.02+T*.06,p.y*.032)),r=fb(vec2(p.x*.045-T*.05,p.y*.07+3.)),b=.2+.1*q+.06*n(vec2(p.x*.07,1.));
  float k=smoothstep(b-.05,b+.1,y+r*.12-.05);
  vec3 a=r5(q*1.25+r*.7-.55+.12*(1.-y),#0f1226,#1d2342,#303a62,#4c5a86,#7686b0);
  c=mix(c,a,floor(k*5.+B)/5.);
  float L=0.,bolt=0.;
  for(int i=0;i<3;i++){
    float f=float(i),P=5.2+1.9*f,t=(T+f*2.3)/P,j=floor(t),u=fract(t)*P,e=env(u),x=R.x*(.14+.72*h(vec2(j,f)));
    vec2 g=(p-vec2(x,R.y*(.56+.2*h(vec2(j,f+7.)))))/R.y;
    float w=exp(-dot(g*vec2(1.,1.5),g*vec2(1.,1.5))*22.);L+=w*e*(.35+1.1*q);
    if(h(vec2(j,f+3.))>.3&&p.y<R.y*.52&&p.y>z){
      float v=(R.y*.52-p.y),X=x+(li(v*.16+j*7.+f)-.5)*17.+(li(v*.47+j*3.)-.5)*6.+v*.12*(h(j+f)-.5);
      float s=env(u)*step(.03,u);
      if(abs(p.x-X)<.8)bolt=max(bolt,s);
      X+=(v-R.y*.1)*(h(j*3.+f)>.5?.5:-.5)+(li(v*.5)-.5)*5.;
      if(v>R.y*.1&&v<R.y*.19&&abs(p.x-X)<.6)bolt=max(bolt,s*.6);
      float G=abs(p.x-x-v*.06);L+=s*.22*max(0.,1.-G/16.);
    }
  }
  c+=#8f9ae0*floor(min(L,1.)*6.+B)/6.*.62*(y>-.02?1.:0.);
  if(y<b+.1&&y>0.){float s=p.x+p.y*.3,g=n(vec2(s*.05-T*.12,1.));if(g>.45&&h(vec2(floor(s),floor(p.y*.12+T*1.7+h(floor(s))*9.)))>.45)c=mix(c,#39455e,clamp((g-.45)*3.,0.,.55));}
  c=mix(c,#eef0ff,bolt);
  float m=z+R.y*.012*mo(p.x*.05);if(p.y<m+2.*step(.6,n(vec2(p.x*.14,2.))))c=#1c2530;
  if(p.y<z){
    float d=(z-p.y)/z,x=(p.x-R.x*.62)/(d+.07);
    c=r4(d*.9+.3*(n(vec2(x*.02,floor(pow(d,.6)*9.)))-.5),#4a5440,#343e36,#222b2c,#12181e);
    if(abs(x-R.x*.02)<R.x*.05)c=mix(#5c6058,#23282e,d);
    if(mod(floor(pow(d,.55)*11.),3.)<1.&&h(floor(vec2(p.x*.5,p.y)))>.5)c*=.82;
    c+=#39406a*min(L,1.)*.5*(1.-d);
  }
  vec2 o=p-vec2(floor(R.x*.27),z-2.);
  if(o.y>=0.&&o.y<5.&&o.x>=0.&&o.x<9.)c=o.y>1.&&o.y<4.&&(floor(o.x)==2.||floor(o.x)==3.||floor(o.x)==6.)?#ffce74:#10131c;
  if(o.y>=5.&&o.y<9.&&o.x>=o.y-6.&&o.x<15.-o.y)c=#1a1d2a;
  if(o.y>=0.&&o.y<14.&&abs(o.x-14.)<=(o.y<4.?.6:3.-abs(o.y-9.)*.5))c=#10151a;
  for(int i=0;i<2;i++){
    float f=float(i),w=2.;for(int s=-2;s<3;s++){
      float j=floor(p.x/w)+float(s),a1=h(j+f*40.),H=R.y*(.05+.07*a1)*(1.-.25*f),u=p.y/H;
      float X=(j+.5)*w+(2.5+3.*n(vec2(j*.1-T*.9,f)))*u*u*1.5;
      if(u<1.&&abs(p.x-X)<.8-.4*u)c=i==0?#1a241f:#080c0e;
    }
  }
  return c;
}`,
  },
  papillons: {
    name: "Jardin aux papillons",
    tags: "nature fete jeux",
    tones: ["#10223a", "#1f5058", "#3a6a4c", "#081410"],
    still: 5,
    code: `
vec3 scene(vec2 p){
  float y=p.y/R.y;
  vec3 c=r6(1.-y*1.05+.16*fb(p*.03+T*.03),#0c1834,#143050,#1d4c60,#236454,#1c4a38,#0c2620);
  for(int i=0;i<9;i++){float f=float(i),a=h(f*3.1);vec2 o=vec2(R.x*h(f*1.7)+4.*sin(T*.11+f),R.y*(.2+.7*a));float r=R.y*(.02+.035*h(f*5.)),e=length(p-o)/r;
    if(e<1.)c=mix(c,a<.5?#3f9a8c:#b9c86a,(e>.8?.3:.17)*(.7+.3*sin(T*.5+f*2.)));}
  float w=9.,j=floor(p.x/w);
  for(int i=-1;i<2;i++){
    float g=j+float(i),a=h(g+60.),L=R.y*(.05+.13*a*(.5+abs((g+.5)*w/R.x-.5)*1.5)),u=(R.y-p.y)/L;
    if(u<1.){float X=(g+.3+.4*h(g+9.))*w+2.5*sin(T*.6+g*.8)*u*u,s=(3.9-3.1*u)*(.85+.3*sin(p.y*1.3+g));
      if(abs(p.x-X)<s){float l=h(vec2(floor(p.x-X+20.),p.y)+g);c=r4(u*.7+l*.5-.15+(p.x>X?.12:0.),#e6b8ff,#b078e0,#7746b0,#45277a);}}
  }
  float lf=R.y-R.y*.035-3.*fb(vec2(p.x*.14,3.))*2.;if(p.y>lf)c=h(floor(p*.5))>.6?#1f5a40:#123a2e;
  for(int i=0;i<16;i++){
    float f=float(i),k=mod(f,3.),a=h(f*4.3+1.),H=R.y*(.07+.05*k*.5+.13*a),x0=R.x*(f+.5+.6*(a-.5))/16.;
    float sway=(1.5+2.5*a)*sin(T*.75+x0*.06+f*.3),u=p.y/H;
    if(u<1.){float X=x0+sway*u*u;if(abs(p.x-X)<.7)c=#2f7a46;
      float q=p.y-H*.45;if(q>0.&&q<5.&&(p.x-X)*(a>.5?1.:-1.)>0.&&abs((p.x-X)*(a>.5?1.:-1.)-q)<1.3)c=#3f9a54;}
    vec2 o=floor(vec2(x0+sway,H)),v=p-o;float r=R.y*(.013+.014*h(f*6.1)),g=atan(v.y,v.x),e=length(v);
    vec3 A1=k<.5?#ff8fb0:k<1.5?#ffd064:#9fb4ff,A2=k<.5?#c43f78:k<1.5?#e0812e:#5560d0;
    float e1=e/(r*(.72+.34*cos(g*5.+f)));
    if(e1<1.)c=e<r*.34?(k>.5&&k<1.5?#7a3a1c:#ffe27a):r2(e1*.9+(v.y<0.?.25:-.1),A1,A2);
  }
  float gr=R.y*.045+2.5*h(floor(p.x)+.5);if(p.y<gr)c=p.y<gr-3.?#08160f:#123a24;
  for(int i=0;i<7;i++){
    float f=float(i),a=h(f*2.9),t=T*(.16+.07*a)+f*1.9,s=R.y*(.013+.011*h(f*7.));
    vec2 o=vec2(R.x*(.5+.44*sin(t*1.3+f)),R.y*(.16+.72*h(f*5.3))+R.y*.07*sin(t*2.1+f*3.)+1.5*sin(T*3.+f));
    vec2 v=p-floor(o);float fl0=.22+.78*abs(cos(T*(4.2+a*1.6)+f*2.));v=ro(.35*cos(t*1.3+f))*v;
    float x=abs(v.x)/fl0/s,yy=v.y/s;
    float up=length(vec2((x-1.25)/1.25,(yy-.75-.25*x)/1.)),lo=length(vec2((x-.95)/.95,(yy+.75)/.85)),m=min(up,lo);
    vec3 A1=a<.25?#ffb347:a<.5?#7fc4ff:a<.75?#ff86b8:#fff0b0,A2=a<.25?#d8521e:a<.5?#3a62d8:a<.75?#b03a8a:#e0a83c;
    if(m<1.)c=m>.74?#1a1020:(m<.34&&up<lo)?#ffffff:r2(m*1.1,A1,A2);
    if(abs(v.x)<.8&&abs(v.y)<s*.95)c=#160c18;
  }
  for(int i=0;i<12;i++){float f=float(i);vec2 o=vec2(R.x*fract(h(f)+T*.008*(1.+h(f*2.)))+3.*sin(T*.5+f),R.y*(.1+.8*fract(h(f*3.)+T*.012)));if(length(p-floor(o))<.6)c=mix(c,#f7ffc0,.35+.35*sin(T*1.1+f*2.));}
  return c;
}`,
  },
  cathedrale: {
    name: "Salle de lumière",
    tags: "chateau calme sons mots",
    tones: ["#141024", "#3a2a5c", "#5a4a7a", "#0a0814"],
    still: 10,
    code: `
vec4 win(vec2 p){
  for(int i=-1;i<2;i++){
    float f=float(i),hw=floor(min(R.x*.105,R.y*.075)),x=p.x-floor(R.x*.5+f*R.x*.3),b=floor(R.y*(.47-.0*abs(f))),s=floor(R.y*(.8+.06*(1.-abs(f))));
    if(abs(x)<=hw&&p.y>=b){
      float u=p.y-s;if(u<=0.||(abs(x)+hw)*(abs(x)+hw)+u*u*.62<=4.*hw*hw){
        vec2 g=vec2(x+hw*3.,p.y-b),z=vec2(4.,5.);z.x=floor(hw*.5+.5);
        if(abs(x)>hw-1.)return vec4(#1a1428,.15);
        float o=mod(floor(g.y/10.),2.);vec2 j=floor(g/z),m=mod(g,z);
        bool l=m.x<1.||m.y<1.;
        float a=h(vec2(abs(j.x-floor(hw*3./z.x)),j.y+f*9.));
        vec3 c=a<.22?#3f78f0:a<.42?#e0485a:a<.6?#f4b83e:a<.76?#45c08a:a<.9?#9a5ce0:#ffeec8;
        return l?vec4(#181226,.2):vec4(c*(.8+.25*h(j+3.)+.12*sin(T*.4+a*20.)),1.);
      }
    }
  }
  return vec4(0.);
}
vec3 scene(vec2 p){
  float y=p.y/R.y;
  vec2 b=vec2(p.x+mod(floor(p.y/8.),2.)*8.,p.y),j=floor(b/vec2(16.,8.)),m=mod(b,vec2(16.,8.));
  float v=.34+.1*h(j)+.25*(y-.5);if(m.x<1.||m.y<1.)v-=.12;
  vec3 c=r5(v,#0a0814,#15102a,#221a3e,#332a56,#4a3f72);
  vec4 w=win(p);if(w.a>0.)c=w.rgb*(.62+.3*smoothstep(.76,.95,y));
  float fo=R.x*.3,x=abs(mod(p.x-R.x*.5+fo*.5*3.,fo)-fo*.0),q=min(x,fo-x);
  if(q<fo*.11&&w.a==0.){float s=(mod(p.x-R.x*.5+fo*1.5+fo*.5,fo)-fo*.5)/(fo*.11);c=r4(.5+s*.42+.1*step(.7,fract(s*1.5)),#5f5488,#40376a,#272048,#120e24);if(y>.78)c*=.9;}
  if(p.y>R.y*.95-2.*abs(sin((p.x-R.x*.5)/fo*3.14159))*4.)c=#0e0a1c;
  vec2 d=vec2(-.34,-1.)*R.y*.62;vec3 L=vec3(0.);
  for(int i=0;i<10;i++){float k=(float(i)+B)/10.;vec2 s=p-d*k;vec4 e=win(floor(s));L+=e.rgb*e.a*(1.-k*.72);}
  float du=.62+.76*n(vec2((p.x-p.y*.34)*.16,T*.16));
  if(w.a<.5)c+=L*.085*du*(w.a>0.?.3:1.);
  float z=floor(R.y*.17);
  if(p.y<z){
    float k=(z-p.y)/z,X=(p.x-R.x*.5)/(.55+k*.9),Z=1./(.14+k);vec2 t=vec2(floor(X/9.),floor(Z*3.));
    c=mod(t.x+t.y,2.)<1.?#1e183a:#130f28;if(k<.06)c=#3a3060;
    vec3 P=vec3(0.);for(int i=0;i<5;i++){vec4 e=win(floor(vec2(p.x+R.x*.16-R.x*.1*k+float(i-2)*1.5,R.y*(.5+.42*k)+float(i)*3.)));P+=e.rgb*step(.5,e.a);}
    c+=P*.11*du*(.7+.3*B);
  }
  for(int i=0;i<16;i++){float f=float(i);vec2 o=floor(vec2(R.x*fract(h(f*2.)+T*.006*(h(f)-.3)),R.y*fract(h(f*5.)-T*.01*(.5+h(f*3.)))));
    if(o==p&&w.a==0.)c+=vec3(1.,.95,.8)*clamp(dot(L,vec3(.25)),0.,1.)*(.3+.3*sin(T*.8+f));}
  return c;
}`,
  },
  artifice: {
    name: "Feux sur le château",
    tags: "fete noel chateau ville",
    tones: ["#070818", "#1a1a4a", "#3a2a5c", "#05060f"],
    still: 3.4,
    code: `
float tw(vec2 p,float x,float w,float t,float s){p.x-=x;float a=abs(p.x);return p.y<t&&a<=w||p.y>=t&&p.y<t+(w+2.)*s&&a<=w+1.-(p.y-t)/s?1.:0.;}
vec3 scene(vec2 p){
  float z=floor(R.y*.2),d=z-p.y;vec2 q=p;
  if(d>0.)q=vec2(p.x+floor(sin(p.y*1.8+T*1.3)*min(d*.08,1.8)+.5),z+d*1.5);
  float y=(q.y-z)/(R.y-z),S=R.y/186.;
  vec3 c=r5(y*1.1,#5a3a6c,#34295e,#1b1c48,#0d1030,#060818);
  if(d<=0.)c+=vec3(.9,.9,1.)*et(q,.008)*smoothstep(.15,.5,y);
  float sky=0.;
  for(int i=0;i<5;i++){
    float f=float(i),P=3.7+.45*f,t=T/P+f*.37,j=floor(t),u=fract(t)*P;vec2 h0=vec2(j,f);
    vec2 o=vec2(R.x*(.14+.72*fract(h(h0)+f*.4)),R.y*(.56+.33*h(h0+3.)));
    float a=h(h0+5.);vec3 k=a<.24?#ffcf62:a<.44?#ff6f9c:a<.64?#6fb4ff:a<.82?#7df0b0:#d79cff;
    if(u<.9){float v=u/.9;v=1.-(1.-v)*(1.-v);vec2 g=vec2(o.x+(1.-v)*6.*(a-.5),mix(z,o.y,v));float l=q.y-g.y;if(abs(q.x-g.x-.3*sin(q.y*.8))<.7&&l<=0.&&l>-9.*(1.-v)-2.)c=mix(c,#ffdf9a,1.+l/12.);}
    else{
      float t1=u-.9,F=clamp(1.-t1/2.7,0.,1.);
      if(F>0.){
        vec2 g=q-o;g.y+=t1*t1*3.2*S;float r=length(g),M0=R.y*(.13+.07*h(h0+8.)),N=floor(14.+8.*h(h0+2.));
        float an=atan(g.y,g.x)/6.28318*N;
        c+=k*max(0.,1.-r/(M0*1.5))*max(0.,1.-r/(M0*1.5))*.36*F*smoothstep(0.,.25,t1);
        for(int s=0;s<2;s++){
          float fs=float(s),id=floor(an+.5*(1.-fs)),x=(id+.5*fs)/N*6.28318;vec2 dr=vec2(cos(x),sin(x));
          float R1=M0*(fs<.5?1.:.6)*(.86+.24*h(id+j))*(1.-exp(-2.6*t1)),al=dot(g,dr),pe=abs(dot(g,vec2(-dr.y,dr.x))),tl=(R1-al)/(M0*.42*(.35+.65*F));
          if(pe<.75&&tl>=0.&&tl<1.&&al>0.){float b=(1.-tl)*F;if(F>.45||h(vec2(id,floor(al*.5)+floor(T*3.)))>.45)c=mix(c,tl<.12?#ffffff:k,floor(b*5.+B)/5.);}
        }
        sky+=F*smoothstep(0.,.25,t1)*.5;
      }
    }
  }
  float m=z+R.y*(.02+.04*mo(q.x*.03+8.));if(q.y<m)c=#141432;
  vec2 b=vec2((q.x-floor(R.x*.5))/S,(q.y-z)/S);
  float k=0.;
  if(b.y<13.&&abs(b.x)<33.)k=1.;if(b.y<15.&&abs(b.x)<33.&&mod(b.x+40.,4.)<2.)k=1.;
  if(b.y<22.&&abs(b.x)<17.)k=1.;if(b.y<24.&&abs(b.x)<17.&&mod(b.x+40.,4.)<2.)k=1.;
  k=max(k,tw(b,-31.,4.,18.,2.2));k=max(k,tw(b,31.,4.,20.,2.2));k=max(k,tw(b,-17.,3.,30.,2.5));k=max(k,tw(b,18.,3.5,27.,2.4));
  k=max(k,tw(b,-5.,5.,31.,2.2));k=max(k,tw(b,8.,3.,42.,2.8));k=max(k,tw(b,24.,2.,24.,2.4));k=max(k,tw(b,-24.,2.,25.,2.4));
  if(k>0.){
    float rf=abs(b.x+31.)<6.5?18.:abs(b.x-31.)<6.5?20.:abs(b.x+17.)<4.5?30.:abs(b.x-18.)<5.5?27.:abs(b.x-8.)<4.5?42.:abs(b.x+5.)<7.5?31.:24.;bool roof=b.y>=rf;float sh=fract(b.x*.11+.3);c=mix(roof?(sh<.5?#3b4f9a:#26346e):(sh<.35?#55508c:sh<.7?#3c3970:#2a2856),#8a80b8,min(sky,1.)*.3);
    vec2 g=vec2(mod(b.x+63.,6.),mod(b.y,8.));vec2 j=floor(vec2((b.x+63.)/6.,b.y/8.));
    if(g.x>2.&&g.x<4.&&g.y>2.&&g.y<5.&&h(j+4.)>.38&&b.y<40.)c=#ffc75e;
    if(b.y<7.&&abs(b.x)<2.6)c=#ffb04a;
  }
  float fl0=b.x-8.;if(b.y>56.&&b.y<62.&&fl0>-.5&&(fl0<.6||b.y>58.&&fl0<6.+sin(T*3.+b.y)))c=fl0<.6?#8a8ab0:#aecbff;
  if(d>0.){c=c*.7+#04050f*.5;if(n(vec2(p.x*.14,d*1.3-T*1.))>.74)c+=#2a2850*.8;if(d<1.)c=#2c2a52;}
  return c;
}`,
  },
});
Object.assign(sceneArt, {
  engrenages: {
    name: "Grande horloge",
    tags: "calcul jeux chateau",
    tones: ["#0c1018", "#2a2430", "#6a4a24", "#08080e"],
    still: 3,
    code: `
float gm(vec2 q,float r,float N,float a,float th){
  float d=length(q),g=(atan(q.y,q.x)+a)/6.28318;
  float o=r+th*(.5-smoothstep(.16,.3,abs(fract(g*N)-.25)));
  if(d>o)return 0.;
  if(d<r*.2)return d<r*.08?2.:1.;
  if(d<r*.72&&d>r*.3&&abs(fract(g*5.)-.5)<.34)return 0.;
  return 1.;
}
vec3 gear(vec3 c,vec2 p,vec2 o,float r,float N,float a,float th,float k){
  vec2 q=p-o;
  if(gm(q+vec2(-2.,3.),r,N,a,th)>.5)c*=.45;
  float m=gm(q,r,N,a,th);
  if(m>0.){
    float d=length(q)/r,l=dot(normalize(q+.01),vec2(-.6,.8)),e=1.;
    float s=.46+.2*l*(d>.86?1.:d>.72?-.7:d>.3?.25:.9)+.1*sin(d*r*1.3)*step(.72,d)+.06*(h(floor(q*.5))-.5);
    if(d>.84&&d<.9||d>.72&&d<.76)s-=.16;if(m>1.5)s=.05;
    vec3 x=k<.5?r5(s,#2a180c,#6b431c,#a8742e,#dcae54,#ffe7a6):k<1.5?r5(s,#14161f,#3a4156,#66728e,#9dabc6,#dfe8f8):r5(s,#1c0f10,#4f2a22,#8a4c32,#bf7c4c,#f0b988);
    return x;
  }
  return c;
}
vec3 scene(vec2 p){
  float S=sqrt(R.x*R.y)/141.;vec2 u=p/R;
  vec2 j=floor(p/vec2(26.,30.)),m=mod(p,vec2(26.,30.));
  vec3 c=r4(.35+.2*h(j)+.15*sin(p.y*.05+p.x*.03)-.2*abs(u.y-.5),#07080e,#0e121c,#181d2c,#252c40);
  if(m.x<1.||m.y<1.)c=#06070c;else if(m.x<2.||m.y>29.)c*=1.35;
  if((m.x==3.||m.x==23.)&&(m.y==3.||m.y==26.))c=#4a5570;
  float th=3.2*S,a0=T*.16;
  vec2 C=floor(R*vec2(.5,.3));float r0=34.*S,d=length(p-C);
  vec2 f1=floor(R*vec2(.94,.56)),f2=floor(R*vec2(.1,.5));
  c=gear(c,p,f1,24.*S,18.,-T*.1,th,1.);c=gear(c,p,f2,20.*S,16.,T*.12,th,1.);
  c=mix(c,#0a0d16,.45);
  vec2 A1=floor(R*vec2(.27,.845));float ra=26.*S,na=18.;
  vec2 t2=R*vec2(.8,.7),e2=normalize(t2-A1);float rb=19.*S,nb=13.,ph=atan(e2.y,e2.x);vec2 B1=A1+e2*(ra+rb+th*.72);
  vec2 t3=R*vec2(1.02,.98),e3=normalize(t3-B1);float rc=15.*S,nc=10.,ph3=atan(e3.y,e3.x);vec2 C1=B1+e3*(rb+rc+th*.72);
  float aA=a0,aB=-(ph+aA)*na/nb-ph-3.14159,aC=-(ph3+aB)*nb/nc-ph3-3.14159;
  c=gear(c,p,C1,rc,nc,aC,th,2.);c=gear(c,p,A1,ra,na,aA,th,0.);c=gear(c,p,B1,rb,nb,aB,th,1.);
  if(d<r0*1.12){
    float g=atan(p.x-C.x,p.y-C.y)/6.28318;
    c=d>r0*1.02?r3(.5+.5*dot((p-C)/d,vec2(-.6,.8)),#5a3716,#b07a30,#f0c468):d>r0*.97?#2a180c:r3(.5-dot((p-C)/r0,vec2(-.3,.5)),#a89c7c,#85795e,#5f5545);
    float h1=abs(fract(g*12.+.5)-.5),h2=abs(fract(g*60.+.5)-.5)*6.28318*d/60.;
    if(d>r0*.76&&d<r0*.92&&h1*6.28318*d/12.<(mod(floor(g*12.+.5),3.)==0.?1.4:.8))c=#3a2a1c;
    else if(d>r0*.88&&d<r0*.92&&h2<.5)c=#6a5638;
    if(d<r0*.97){
      vec2 q=p-C;float t=T*.35,w=t/12.+4.1;vec2 a=vec2(sin(t),cos(t)),b=vec2(sin(w),cos(w));
      float x=dot(q,a),y=abs(dot(q,vec2(a.y,-a.x)));if(x>-4.*S&&x<r0*.8&&y<max(.6,1.5*S*(1.-x/(r0*.85))))c=#1c1a2c;
      x=dot(q,b);y=abs(dot(q,vec2(b.y,-b.x)));if(x>-3.*S&&x<r0*.52&&y<max(.7,2.1*S*(1.-x/(r0*.62))))c=#1c1a2c;
      if(d<2.6*S)c=#c98f3a;
    }
  }
  return c;
}`,
  },
  bibliotheque: {
    name: "Bibliothèque",
    tags: "mots chateau image",
    tones: ["#120c12", "#3a2418", "#5a3a22", "#0c080c"],
    still: 6,
    code: `
vec3 scene(vec2 p){
  float H=floor(R.y/(R.y>R.x?8.:4.)),k=floor(p.y/H),v=p.y-k*H;vec2 l=vec2(R.x*.72,R.y*.79);
  float gl=.9+.1*n(vec2(T*2.,1.)),e=length((p-l)/R.y),L=gl*(.16+.72*exp(-e*e*11.)+.24*exp(-e*2.));
  float w=13.,x=p.x+k*5.,c0=floor(x/w),u=x-c0*w,a=h(vec2(c0,k)),b=h(vec2(c0,k)+7.);
  float s1=3.+floor(a*3.),s2=s1+3.+floor(b*3.),i=u<s1?0.:u<s2?1.:2.,x0=i<.5?0.:i<1.5?s1:s2,w1=(i<.5?s1:i<1.5?s2:w)-x0;u-=x0;
  float q=h(vec2(c0*3.+i,k*5.+1.)),h0=floor(H*(.5+.3*q));vec2 o=vec2(floor(R.x*.56),floor(R.y*.62/H)*H+2.);bool gap=h(vec2(c0,k)+3.)>.86;
  float out0=0.;
  vec3 c=r3(L*.9-.1+.1*h(floor(p*.5)),#0b070c,#1a100f,#2c1a14);
  if(v<2.){c=v<1.?r3(L,#1c100c,#3a2014,#5f361e):r3(L*1.15,#3a2014,#7a4726,#c07a40);}
  else if(!gap&&v<2.+h0&&(p.y<o.y||p.y>o.y+H||abs(p.x-o.x-4.)>8.)){
    float t=v-2.,z=h(vec2(c0*7.+i,k));
    vec3 d=z<.17?#8c2f34:z<.34?#2f4f8c:z<.5?#2f6b52:z<.66?#8a5a26:z<.8?#5c3a78:z<.9?#27304a:#b59a68;
    float sh=u<1.?1.2:u>w1-2.?.55:.9;if(u>=w1-1.)sh=.28;
    c=d*sh*(.16+1.15*L);
    if(q>.4&&(t==floor(h0*.2)||t==floor(h0*.82))&&u<w1-1.)c=#e6bd62*(.2+.9*L);
    if(q<.3&&t>h0*.35&&t<h0*.62&&u>0.&&u<w1-2.)c=#e0cfa0*(.15+.85*L);
    if(t>=h0-1.)c*=1.3;
  }else if(gap&&(p.y<o.y||p.y>o.y+H||abs(p.x-o.x-4.)>13.)){
    float g=h(vec2(c0,k)+11.),X=u+x0-6.;
    if(g<.35){float r=length(vec2(X,v-2.-H*.24))/(H*.19);if(r<1.)c=r3(.5-dot(vec2(X,v-2.-H*.24)/(H*.2),vec2(-.4,.5))+.25*sin(X*1.2+T*.6),#4f93b8,#2c5f8a,#1a3558)*(.3+.9*L);else if(v<5.&&abs(X)<1.+step(v,3.)*2.)c=#a8742e*(.3+.8*L);}
    else if(g<.7){if(v<2.+H*.24&&abs(X)<=2.5)c=#9c4f34*(.25+.9*L);else{float r=v-2.-H*.24;if(r>=0.&&r<H*.36&&abs(X-1.5*sin(r*.8+T*.5))<2.6-r*.16)c=#4f9a58*(.25+.9*L);}}
  }
  float lx=floor(R.x*.11);if(abs(p.x-lx)<1.||abs(p.x-lx-13.)<1.)c=r3(L+.25,#2a180e,#5c3719,#96612f);
  else if(p.x>lx&&p.x<lx+13.&&mod(p.y,9.)<2.)c=mod(p.y,9.)<1.?#1a0f0a:r3(L+.3,#3a2211,#6e431f,#b0763a);
  vec2 z=p-o;
  float s=sp(z,@chat);if(s>0.)c=s>1.5?(fract(T*.19)<.03?#6a3a1c:#e8ffb0):(z.x<2.||mod(z.y,3.)<1.?#a8622c:#d68a44)*(.45+.55*min(L*1.6,1.));
  float yy=z.y+2.,tl=3.*sin(T*.9)*smoothstep(0.,-9.,yy-0.);if(yy<0.&&yy>-10.&&abs(z.x-7.-tl)<1.)c=mod(yy,3.)<1.?#7a4420:#a8622c;
  vec2 f0=l-vec2(0.,H*.0);f0=floor(vec2(l.x,(floor(l.y/H)+1.)*H));z=p-f0;
  if(abs(z.x)<.6&&z.y<0.&&z.y>-5.)c=#8a6230;
  z.y+=10.;if(abs(z.x)<=3.-abs(z.y)*.25&&abs(z.y)<=5.)c=abs(z.y)>4.||abs(z.x)>2.4?#8a6230:abs(z.x)<1.?#fff6d0:#ffcf70;
  for(int m=0;m<2;m++){
    float f=float(m),t=T*(.24+.05*f)+f*3.;vec2 g=floor(vec2(R.x*(.5+.36*sin(t)),R.y*(.5+.34*f*sin(t*.7)+.3*(1.-f)*cos(t*.6)+(.08-.16*f))+2.*sin(T*2.6+f*2.)));
    float y=sin(T*5.2+f*2.)>0.?sp(p-g,@livre0):sp(p-g,@livre1);
    float e2=length((p-g-vec2(6.,3.))*vec2(1.,1.2));c+=#5a78e0*floor(max(0.,1.-e2/17.)*3.+B)/3.*.3;
    if(y>0.)c=y<1.5?(f<.5?#c8493f:#3f78c8):y<2.5?#fff3d2:#c9b48a;
  }
  for(int m=0;m<12;m++){float f=float(m);vec2 g=vec2(R.x*fract(h(f)+T*.006)+2.*sin(T*.4+f),R.y*fract(h(f*3.)+T*.008));if(length(p-floor(g))<.6)c+=#ffdf9a*(.25+.2*sin(T+f))*min(1.,L*1.6);}
  return c;
}`,
  },
  dunes: {
    name: "Caravane dans les dunes",
    tags: "calme carte nature image",
    tones: ["#0b1030", "#3a2c62", "#b0705e", "#1c1020"],
    still: 8,
    code: `
vec2 dn(float x,float f){
  float w=f<.5?64.:f<1.5?88.:f<2.5?120.:150.;x=x/w+f*3.37;float j=floor(x),g=x-j,a=.45+.55*h(j+f*9.),b=.45+.55*h(j+1.+f*9.);
  float s=g<.68?sin(g/.68*1.5708):cos((g-.68)/.32*1.5708);float lo=.12;
  return vec2(lo+s*a+(g>.68?(1.-s)*0.:0.)+.1*b*g,(g-.68)*w);
}
vec3 scene(vec2 p){
  float y=p.y/R.y;
  vec3 c=r6((y-.32)*1.6,#e0936a,#a85f72,#6b4378,#3d2f6a,#1f2152,#0d1233);
  c+=vec3(.95,.9,1.)*et(p,.018)*smoothstep(.45,.75,y);
  float r=floor(min(R.x,R.y)*.2);vec2 l=floor(vec2(R.x*.66,R.y*.72));float e=length(p-l);
  c=mix(c,#ffd9b0,floor(clamp(1.-(e-r)/(r*1.3),0.,1.)*4.+B)/4.*.3);
  if(e<r){float s=n(p*.13+3.)*.55+n(p*.33)*.45;c=r4(.62-dot((p-l)/r,vec2(.35,-.3))*.6+(s-.5)*.7,#a8848c,#d8b4a4,#f5dcc0,#fff3dc);c=mix(c,r6((y-.32)*1.6,#e0936a,#a85f72,#6b4378,#3d2f6a,#1f2152,#0d1233),.12);}
  for(int i=0;i<4;i++){
    float f=float(i),x=p.x+T*(.12+.16*f);vec2 D=dn(x,f);float m=R.y*(.3-.085*f+(.1+.035*f)*D.x);
    if(i==1){
      for(int s=0;s<5;s++){
        float g=float(s),cx=R.x*1.2-mod(T*2.1+R.x*.95,R.x*1.35+80.)+g*15.;float mm=R.y*(.3-.085+(.135)*dn(cx+5.+T*.28,1.).x);
        vec2 q=vec2(p.x-floor(cx),p.y-floor(mm)+1.);float w=fract(T*.9+g*.3);
        if(s==0){if(q.x>=3.&&q.x<5.&&q.y>=0.&&q.y<7.||q.x>=2.&&q.x<6.&&q.y>=1.&&q.y<4.||abs(q.x-1.)<.6&&q.y<9.&&q.y>=0.)c=#1c1226;}
        else{float z=w<.5?sp(q,@chameau0):sp(q,@chameau1);if(z>0.)c=#1c1226;if(q.y>=8.&&q.y<10.&&abs(q.x-7.5)<1.6)c=mod(g,2.)<1.?#a83c3c:#3c6a9a;}
      }
    }
    if(p.y<m){
      float u=m-p.y,s=D.y-u*(.55+.12*f)-2.5*sin(u*.13+f);
      bool lit=s<0.||D.y>R.x;
      float g=u/(R.y*(.11+.04*f))+.16*sin(u*1.1+x*.12+2.*sin(x*.05))*(lit?1.:.2)*smoothstep(0.,6.,u);
      vec3 A1=mix(#f0b084,#a86450,f*.33),A2=mix(#c47a66,#6d3d44,f*.33),A3=mix(#8a5064,#3a2236,f*.33);
      vec3 B1=mix(#7a4a68,#3c2440,f*.33),B2=mix(#5a3860,#22142c,f*.33);
      c=lit?r3(g,A1,A2,A3):r2(g*.8,B1,B2);
      if(u<1.)c=lit?mix(#ffd9a8,#d89470,f*.33):A3;
    }else if(i<3&&p.y<m+5.&&n(vec2(x*.1+T*.9,p.y*.5+f*4.))>.68+.05*(p.y-m))c=mix(c,#f0c49c,.4);
  }
  return c;
}`,
  },
  etang: {
    name: "Étang aux carpes",
    tags: "image calme nature mer",
    tones: ["#0a2a30", "#0e4044", "#0c3238", "#061a20"],
    still: 7,
    code: `
vec3 scene(vec2 p){
  vec2 u=p/R.y;
  float a=fb(p*.035+vec2(T*.05,0.)),b=abs(n(p*.075+vec2(T*.16,-T*.1)+a*2.)-.5)+abs(n(p*.11-vec2(T*.13,T*.06))-.5);
  vec3 c=r5(a*1.15-.12+.1*sin(u.y*4.+1.),#06191f,#0a272d,#0e3a40,#135052,#1b6a66);
  if(b<.085)c=mix(c,#4fb5a4,.5);
  for(int i=0;i<4;i++){float f=float(i),P=5.+f*1.3,t=T/P+f*.31,j=floor(t),s=fract(t);vec2 o=vec2(R.x*h(vec2(j,f)),R.y*h(vec2(j,f+4.)));
    float r=s*R.y*.13,e=length(p-o);if(abs(e-r)<.6||abs(e-r*.62)<.5)c=mix(c,#8fd8cc,(1.-s)*.55);}
  for(int i=0;i<6;i++){
    float f=float(i),v=(.13+.05*h(f))*(mod(f,2.)<1.?1.:-1.),s=R.y*(.011+.006*h(f*3.));
    float best=9.,seg=0.,sh=9.;vec2 g=vec2(0.);
    for(int k=0;k<9;k++){
      float z=float(k),rr=min(R.x,R.y)*(.24+.2*h(f*4.1)),t=T*v+f*2.1-z*s*.95/rr*sign(v);
      vec2 o=R*vec2(.28+.44*h(f*6.3),(f+.5)/6.)+rr*vec2(cos(t),sin(t)),d=vec2(-sin(t),cos(t))*sign(v);
      o+=vec2(-d.y,d.x)*sin(T*3.2+f-z*.75)*s*.17*z*.45;
      float w=s*(z<1.?.72:z<2.?1.:z<4.?1.12:z<5.?.9:z<6.?.66:z<7.?.42:z<8.?.55:.85);
      float e=length(p-o)/w;if(e<best){best=e;seg=z;g=vec2(dot(p-o,d),dot(p-o,vec2(-d.y,d.x)))/w;}
      e=length(p-o-vec2(3.,-4.))/w;sh=min(sh,e);
      if(z==2.||z==5.){vec2 q=p-o;float fx=dot(q,d),fy=abs(dot(q,vec2(-d.y,d.x)));float fw=z<3.?1.:.5;if(fy>w*.7&&fy<w*(1.+.85*fw)&&fx<w*.2-(fy-w)*.5&&fx>-(fy-w*.4)*1.)c=f<2.?#ffd9c0:#e8e2d8;}
    }
    if(sh<1.&&best>=1.)c*=.62;
    if(best<1.){
      float r=h(vec2(seg,f*7.)),q=abs(g.y);vec3 k0=f<2.5?#f26a2e:f<4.5?#f6efe4:#f0b43c,k1=f<2.5?#fff1e2:f<4.5?#e0482e:#fff3cf;
      c=(r>.56&&seg>.5&&seg<7.)?k1:k0;if(seg>6.5)c=mix(k0,#fff1e2,.35);
      c*=q>.72?.72:1.;if(seg<1.&&abs(q-.55)<.2&&g.x>-.1&&g.x<.4)c=#1a1014;
    }
  }
  for(int i=0;i<11;i++){
    float f=float(i),r=R.y*(.03+.035*h(f*5.3)),x=h(f*2.7);vec2 o=vec2(R.x*(mod(f,2.)<1.?x*.26-.02:1.02-x*.26),R.y*(f+.4)/11.)+vec2(1.5*sin(T*.3+f),1.2*cos(T*.24+f*2.));
    vec2 q=p-floor(o);float e=length(q)/r,g=atan(q.y,q.x)+f*1.7+.06*sin(T*.3+f);g=abs(mod(g,6.28318)-3.14159);
    if(length(q-vec2(2.,-3.))/r<1.&&g>.22&&e>1.)c*=.55;
    if(e<1.&&(g>.22||e<.16)){float s=dot(q/r,vec2(-.5,.6));c=r4(.55-s*.6,#8fd06a,#4fa050,#2c7446,#1a4c38);if(e>.88)c=#1d5a3c;else if(abs(fract(g*2.55)-.5)>.44&&e>.15)c=#a8dc80*.8;
      if(h(f*9.1)>.6){float a1=atan(q.y,q.x),z=e/(.44*(.74+.26*cos(a1*7.+f)));if(z<1.)c=z<.3?#ffe58a:z<.62?#fff0f6:#f58ab4;}}
  }
  return c;
}`,
  },
});
Object.assign(sceneArt, {
  montgolfieres: {
    name: "Montgolfières à l’aube",
    tags: "fete calme nature",
    tones: ["#1c2a5e", "#a8688c", "#f0a878", "#1a1c3a"],
    still: 6,
    code: `
vec3 scene(vec2 p){
  float y=p.y/R.y;
  vec3 c=r6((y-.22)*1.45,#ffc08a,#e88f86,#b0688e,#6f4f90,#3e3c80,#202a62);
  c+=vec3(1.,.95,.9)*et(p,.008)*smoothstep(.75,.95,y);
  for(int i=0;i<3;i++){float f=float(i),g=fb(vec2(p.x*.02+T*(.03+.02*f)+f*7.,p.y*(.15-.02*f)+f*2.)),b=smoothstep(.15,.02,abs(y-.42-.19*f));
    if(g*b>.49)c=mix(c,i==0?#ffd0a0:i==1?#d08a9c:#7c62a4,g*b>.56?.85:.5);}
  for(int i=0;i<4;i++){
    float f=float(i),x=p.x+T*(.2+.15*f)+f*40.,m=R.y*(.3-.07*f+(.1-.01*f)*fb(vec2(x*(.022+.006*f),f*5.)));
    if(p.y<m){
      float u=(m-p.y)/(R.y*.12);
      c=i==0?r2(u,#a0668e,#d08a90):i==1?r2(u,#6a4a80,#a06a8a):i==2?r2(u,#3f3668,#6a4c7a):r2(u,#1c2044,#2c2a54);
      if(m-p.y<1.)c*=1.16;
      if(i>=2){float w=4.+f,j=floor(x/w),d=abs(x-(j+.5)*w),t0=h(j+f*9.)*6.;if(u*R.y*.12>1.&&t0>3.&&false)c*=.8;}
    }
    if(i>=2){float w=5.,j=floor(x/w),a=h(j+f*17.);if(a>.45){float X=(j+.5)*w,mm=R.y*(.3-.07*f+(.1-.01*f)*fb(vec2(X*(.022+.006*f),f*5.))),v=p.y-floor(mm)+1.,H=3.+5.*a*(f-1.)*.8;
      if(v>=0.&&v<H&&abs(x-X)<=(H-v)*.3)c=i==2?#38305f:#181a3a;}}
  }
  for(int i=0;i<7;i++){
    float f=float(i),k=f/6.,a=h(f*3.9+1.),r=R.y*(.022+.052*k*k)+1.;
    vec2 o=vec2(mod(R.x*(.14+.72*fract(f*.618+.35))+T*(.25+.5*k),R.x+r*3.)-r*1.2,R.y*(.52+.36*fract(f*.43+.22))+R.y*.018*sin(T*(.2+.1*a)+f*2.)+(i==6?R.y*.02:0.));
    o=floor(o);vec2 q=p-o;float w=r,yy=q.y/r;
    if(yy<-.35)w=r*mix(.9,.26,clamp((-yy-.35)/.95,0.,1.));else w=sqrt(max(0.,r*r-q.y*q.y));
    float b=.5+.5*sin(T*(.55+.3*a)+f*2.);b*=b;
    vec3 A1=a<.25?#e8503c:a<.45?#3f6fd0:a<.65?#f0a030:a<.82?#8a4fb0:#2f9a80,A2=a<.25?#fff0d8:a<.45?#ffd25e:a<.65?#a83a4a:a<.82?#ffb0c8:#f6ecd0;
    if(yy>-1.3&&yy<1.&&abs(q.x)<=w){
      float s=q.x/max(w,1.),g=asin(clamp(s,-1.,1.))*1.5915,n0=floor(g*1.6+.5);
      vec3 d=mod(n0+20.,2.)<1.?A1:A2;if(abs(yy-.12)<.16)d=A2*.5+A1*.5;if(yy>.84)d=A1;
      float l=.74-s*.34+yy*.16;c=d*(.42+.58*floor(l*3.+B)/3.);
      c=mix(c,#ffcf7a,clamp(-yy*.7,0.,.55)*b);
      c=mix(c,#c98a94,.34*(1.-k));
    }
    vec2 z=q-vec2(0.,-r*1.3);float W0=max(1.,floor(r*.2));
    if(z.y<0.&&z.y>-r*.34-1.&&(abs(abs(z.x)-W0)<.6))c=mix(#3a2030,#a87a88,.4*(1.-k));
    if(z.y<=-r*.34&&z.y>-r*.34-max(2.,r*.26)&&abs(z.x)<=W0)c=mix(#7a4a2c,#a87a88,.4*(1.-k));
    if(k>.3&&abs(z.x)<1.&&z.y<1.&&z.y>-2.)c=mix(c,#fff0b0,b);
  }
  return c;
}`,
  },
  cerisiers: {
    name: "Cerisiers en fleur",
    tags: "calme nature fete",
    tones: ["#141638", "#4a3468", "#b8688c", "#0e1026"],
    still: 9,
    code: `
float cl(vec2 p,out float id){
  float b=9.;id=0.;
  for(int i=0;i<22;i++){
    float f=float(i),a=h(f*2.3),t;vec2 o;
    if(i<11){t=f/10.;o=vec2(R.x*(1.04-t*.74),R.y*(.985-.055*sin(t*3.)-.1*t*t)+R.y*.035*(a-.5));}
    else if(i>18){t=.3+.36*(.62+(f-19.)*.2);o=vec2(R.x*(1.02-.76*t),R.y*(.962-.055*sin(t*3.)-.1*t*t)-R.y*.075*pow((t-.3)/.36,2.)-3.*(t-.3)/.36);}
    else{t=(f-11.)/7.;o=vec2(R.x*(-.04+t*.36),R.y*(.68+.07*t-.05*t*t)+R.y*.03*(a-.5));}
    o.y+=.8*sin(T*.5+o.x*.05);
    float r=R.y*(i>18?.021:i<11?.045-.02*t:.038-.016*t)*(.7+.5*a);
    float e=length((p-o)*vec2(.86,1.1))/r;if(e<b){b=e;id=f;}
  }
  return b;
}
vec3 scene(vec2 p){
  float z=floor(R.y*.24),d=z-p.y;vec2 q=p;
  if(d>0.)q=vec2(p.x+floor(sin(p.y*1.5+T*1.)*min(d*.07,1.5)+.5),z+d*1.4);
  float y=(q.y-z)/(R.y-z);
  vec3 c=r6(y*1.18,#e08a9a,#a85c8c,#6c4484,#413570,#25265a,#14173e);
  if(d<=0.)c+=vec3(1.,.92,1.)*et(q,.011)*smoothstep(.35,.7,y);
  float r=floor(min(R.x,R.y)*.17);vec2 l=floor(vec2(R.x*.34,R.y*.56));float e=length(q-l);
  c=mix(c,#ffc4d2,floor(clamp(1.-(e-r)/(r*1.5),0.,1.)*4.+B)/4.*.34);
  if(e<r){float s=n(q*.15+9.)*.6+n(q*.37)*.4;c=r3(.5+s*.9-.3-dot((q-l)/r,vec2(.2,-.25)),#e6b6c4,#f8dcdc,#fff6ea);}
  float g=fb(vec2(q.x*.02+T*.05,q.y*.13));if(y>.04&&y<.75&&g>.57)c=mix(c,#c8789a,floor(clamp((g-.57)*9.,0.,1.)*3.+B)/3.*.55);
  for(int i=0;i<3;i++){float f=float(i),m=z+R.y*(.085-.025*f)*(.45+1.1*fb(vec2(q.x*(.018+.012*f)+f*9.,1.)))-f;if(q.y<m)c=i==0?#7a4a80:i==1?#523668:#33264e;}
  vec2 b=vec2((q.x-R.x*.66)/(R.x*.27),0.);float ar=z+R.y*.052*(1.-b.x*b.x);
  if(abs(b.x)<1.){
    float v=q.y-ar;if(v<0.&&v>-3.)c=v>-1.5?#d8503f:#7c2434;
    if(v>=0.&&v<5.&&(mod(floor(q.x-R.x*.66+60.),6.)<1.||v>3.5))c=#c0443c;
    if(v<=-3.&&mod(floor(q.x-R.x*.66+64.),16.)<2.&&q.y>=z-2.)c=#5a1c2c;
  }
  if(d>0.){c=c*.72+#0e1030*.45;float w=n(vec2(p.x*.14,d*1.3-T*.8));if(w>.74)c+=#8a5080*.45;if(d<1.)c=#4a3260;
    vec2 j=floor(vec2(p.x-T*.8,p.y)/5.),o=floor(j*5.+4.*vec2(h(j),h(j+2.)));if(h(j+4.)>.8&&abs(floor(p.x-T*.8)-o.x)<1.&&p.y==o.y)c=#ffb8cc;}
  vec2 br=vec2(R.x*1.02-p.x,p.y);float t=br.x/(R.x*.76);
  if(t>0.&&t<1.){float Y=R.y*(.962-.055*sin(t*3.)-.1*t*t)+1.5*sin(t*19.),w=2.8*(1.-t)+.6;if(abs(p.y-Y)<w)c=p.y>Y?#5a3444:#2c1828;
    float t2=(t-.3)/.36;if(t2>0.&&t2<1.&&abs(p.y-Y+R.y*.075*t2*t2+3.*t2)<.9)c=#3a2030;}
  t=p.x/(R.x*.36);if(t<1.){float Y=R.y*(.67+.07*t-.05*t*t)+1.2*sin(t*13.),w=2.*(1.-t)+.5;if(abs(p.y-Y)<w)c=p.y>Y?#5a3444:#2c1828;}
  float id,k=cl(p,id),no=.5*h(floor(p*.5))+.5*h(p);
  if(k<.72+.5*no&&(h(floor(p*.34)+40.)>.16||k<.5)){
    vec2 u=mod(p+vec2(mod(floor(p.y/4.),2.)*2.,0.),4.);float s=.62*k+.35*no+.18*sin(id*2.);
    c=r5(s,#fff4f4,#ffd0dc,#f79ab8,#cf6690,#8a3f70);if(u.x<1.&&u.y<1.&&no>.5)c=#ffe9a8;
  }
  for(int i=0;i<22;i++){
    float f=float(i),a=h(f*3.7),v=R.y*(.045+.04*a),L=R.y*1.12,t0=T*v+h(f*9.)*L,yy=R.y*1.05-mod(t0,L);
    vec2 o=vec2(mod(R.x*h(f*5.+floor(t0/L))-T*(3.+4.*a)+7.*sin(T*(.8+a)+f),R.x+12.)-6.,yy+2.*sin(T*1.6+f*2.));
    vec2 u=p-floor(o);float w=sin(T*(2.+2.*a)+f);
    bool on=w>.35?(u.y==0.&&u.x>=0.&&u.x<3.):w>-.35?(u.x==u.y&&u.x>=0.&&u.x<2.):(u.x==0.&&u.y>=0.&&u.y<2.);
    if(a>.7)on=on||(u.y==1.&&u.x>=0.&&u.x<2.);
    if(on)c=w>0.?#ffdbe6:#f48fb2;
  }
  return c;
}`,
  },
  village: {
    name: "Village sous la neige",
    tags: "noel nord ville fete calme",
    tones: ["#0a1030", "#26306a", "#4a5a98", "#8a9ac8"],
    still: 7,
    code: `
vec3 scene(vec2 p){
  float y=p.y/R.y,S=R.y/186.;
  vec3 c=r5((y-.3)*1.7,#6a78b4,#414f94,#273472,#151e50,#0a1032);
  c+=vec3(.9,.95,1.)*et(p,.014)*smoothstep(.5,.75,y);
  vec2 k=pk(p.x*.017+2.);float m=R.y*(.36+.17*max(k.x,0.));
  if(p.y<m){float u=m-p.y;c=k.y/.017+(li(u*.17+k.y*9.)-.5)*(5.+u*.3)<0.?r3(u/R.y*7.,#a9b8e6,#6f80bd,#48578f):r2(u/R.y*6.,#43528c,#33407a);}
  for(int i=0;i<2;i++){
    float f=float(i),w=7.+4.*f,j=floor(p.x/w+f*.5),d=p.x-(j+.5-f*.5)*w,a=h(j+f*23.+3.),b=R.y*(.36-.05*f)+3.*sin(j*.8),s=floor((13.+8.*f)*(.7+.6*a)*(.5+S*.5)),u=s-(p.y-floor(b));
    if(u>0.&&u<=s&&abs(d)<=u*.17+mod(u,5.)*.5+.5)c=mod(u,5.)>3.&&d<u*.05?(i==0?#8296cc:#b8c8ec):i==0?#1c2858:#111b42;
  }
  float g0=R.y*(.33+.025*sin(p.x*.05+1.)+.012*sin(p.x*.13));
  if(p.y<g0){float u=(g0-p.y)/R.y;c=r5(u*3.+.16*sin(p.x*.07+p.y*.16)+.05*h(floor(p*.5)),#c3d0f2,#9eb0e0,#7688c4,#5364a2,#384784);}
  for(int i=0;i<8;i++){
    float f=float(i),a=h(f*4.7+2.),row=i<3?0.:i<6?1.:2.,sc=(row<.5?.72:row<1.5?1.:1.35)*max(S,.62);
    float X=R.x*(i==0?.18:i==1?.5:i==2?.8:i==3?.06:i==4?.37:i==5?.68:i==6?.2:.93),Y=R.y*(row<.5?.315:row<1.5?.235:.12)+R.y*.012*sin(f*2.);
    vec2 q=floor((p-floor(vec2(X,Y)))/sc*1.0001);float W0=9.+floor(a*3.),H=9.+floor(3.*h(f));
    float gx=mod(f,2.)<1.?-1.:1.,cx=gx*(W0-4.);
    vec2 sm=p-floor(vec2(X+cx*sc,Y+(H+W0*.8+5.)*sc));
    if(sm.y>=0.&&sm.y<R.y*.13){float v=sm.y/(R.y*.13),ax=sm.y*.28+2.5*sin(sm.y*.2-T*.9+f)*v,n0=n(vec2(p.x*.3-sm.y*.1,p.y*.25-T*1.4+f*9.));if(abs(sm.x-ax)<1.2+3.4*v&&n0>.28+.5*v)c=mix(c,#c8d2f0,.5*(1.-v));}
    float gl=length((p-vec2(X,Y+3.))/vec2(1.6,.8))/(15.*sc);if(p.y<Y&&gl<1.)c+=#c07a2c*floor((1.-gl)*3.+B)/3.*.42;
    if(abs(q.x-cx)<2.&&q.y>H&&q.y<H+W0*.8+5.)c=q.y>H+W0*.8+3.?#e6ecfc:#4a2c3a;
    if(abs(q.x)<=W0&&q.y>=0.&&q.y<H){
      vec3 w0=a<.34?#7a3038:a<.67?#8a6238:#4a4068;c=w0*(q.x<-W0*.3?1.:.74);if(mod(q.y,3.)<1.)c*=.86;
      vec2 u=vec2(abs(abs(q.x)-4.),q.y-3.);if(u.x<2.&&u.y>=0.&&u.y<4.){float o=h(f*3.+sign(q.x)+2.);c=o>.16?mix(#ffd070,#ff9a3c,u.y<1.?.5:0.)*(.94+.06*sin(T*1.3+f*3.)):#1c1a34;}
      if(abs(q.x)<1.5&&q.y<5.)c=#2c1822;
      if(q.y>H-2.)c*=.6;
    }
    float v=q.y-H,rw=W0+2.-v*1.25;
    if(v>=0.&&rw>=0.&&abs(q.x)<=rw){c=q.x<0.?r2(v*.05+.2,#dfe7fb,#f8faff):#9fb0de;if(v<1.)c=#6a7cb4;if(mod(q.x+20.,5.)<1.&&v<1.)c=#dfe7fb;}
  }
  vec2 o=floor(vec2(R.x*.53,R.y*.075));float s=floor(52.*max(S,.5)),u=s-(p.y-o.y),d=p.x-o.x;
  if(u<0.&&u>-4.&&abs(d)<3.-abs(u+2.))c=#ffe07a;
  if(u>=0.&&u<=s){
    float r=u*.2+mod(u,8.)*.95+.6;
    if(abs(d)<=r){c=mod(u,8.)>6.?(d<r*.35?#dbe5fa:#8296c6):d<-r*.3?#245a48:#133a36;
      vec2 j=floor(vec2(d+40.,u)/vec2(4.,4.)),z=mod(vec2(d+40.,u),vec2(4.,4.));float a=h(j);
      if(z.x<1.&&z.y<1.&&a>.25)c=mix(#133a36,a<.5?#ffce5a:a<.75?#ff6a5a:#7ec0ff,.62+.38*sin(T*1.1+a*40.));}
  }else if(u>s&&u<s+4.&&abs(d)<2.)c=#3a2420;
  float g=fl(p,13.,8.,2.,2.)*.35+fl(p+7.,17.,13.,4.,3.)*.6+fl(p+3.,21.,20.,6.,4.)+fl(p+vec2(2.,3.),21.,20.,6.,4.);
  return mix(c,#f4f7ff,min(g,1.)*.85);
}`,
  },
  cascade: {
    name: "Cascade",
    tags: "nature calme image jeux mer",
    tones: ["#0c2030", "#1c4a58", "#4a98a4", "#08161c"],
    still: 5,
    code: `
vec3 scene(vec2 p){
  float y=p.y/R.y,X=R.x*.5,z=R.y*.2,tp=R.y*.82;
  vec3 c=r5((y-.7)*3.1,#7fb8b4,#3f8494,#24566f,#163652,#0c1e38);
  c+=vec3(.9,1.,1.)*et(p,.014)*smoothstep(.86,.95,y);
  vec2 l=floor(vec2(R.x*.3,R.y*.91));float e=length(p-l);c=mix(c,#cfeee4,floor(clamp(1.-(e-5.)/16.,0.,1.)*3.+B)/3.*.35);if(e<R.y*.03)c=#f4fff2;
  float m=R.y*(.84+.05*fb(vec2(p.x*.05,2.))+.05*abs(p.x/R.x-.5));
  if(p.y<m){
    float a=fb(p*vec2(.07,.05)+3.),b=n(vec2(p.x*.24+2.*a,p.y*.09)),s=a*.7+b*.55-.25+.28*(y-.4)-.5*smoothstep(.1,.5,abs(p.x/R.x-.5));
    c=r5(s,#071219,#0d2029,#16323c,#24505a,#3a7478);if(fract(b*5.)<.12)c*=.72;
    if(m-p.y<3.)c=#2f6a48;
  }
  float w=R.x*(.085+.05*(1.-smoothstep(0.,.4,abs(y-.82)))+.11*smoothstep(.62,.2,y))+1.5*n(vec2(p.y*.14,1.)),u=(p.x-X-3.*sin(p.y*.02))/w;
  if(p.y<tp+2.&&p.y>z-3.&&abs(u)<1.){
    float v=n(vec2(p.x*.62,p.y*.045+T*1.5))*.62+n(vec2(p.x*1.1+9.,p.y*.1+T*2.3))*.42,ed=1.-abs(u);
    if(v+ed*.5>.38)c=r5(v*1.05+ed*.18-.08,#1c5668,#3a8898,#6fbcc4,#b4e6e4,#f2fffa);
    float ld=abs(fract(p.y/(R.y*.31)+.13*n(vec2(p.x*.16,3.)))-.5);if(ld<.05&&v>.34+ld*6.)c=#e4f8f2;
  }
  for(int i=0;i<2;i++){float f=float(i),q=mod(f,2.)<1.?p.x:R.x-1.-p.x,b=R.x*(.17+.04*f)*(.6+.9*fb(vec2(p.y*.05+f*9.,1.)))*(y>.86?1.3:1.);
    if(q<b){float a=h(floor(p*.5)+f*9.);c=r4(a*.55+.5*(q/b)-.12,#06130f,#0e2a20,#1c4a34,#33724a);}
    for(int k=0;k<4;k++){float g=float(k)+f*5.,o=R.x*(.03+.07*float(k))*(1.)+2.,L=R.y*(.1+.17*h(g)),t0=R.y*(.99-.1*h(g+3.)),v=t0-p.y;
      if(v>0.&&v<L&&abs(q-o-1.6*sin(T*.5+v*.08+g)*v/L)<.7+.9*step(.6,h(vec2(floor(p.y*.5),g))))c=h(vec2(p.y,g))>.5?#2f7a4c:#1d5538;}}
  if(p.y<z){
    float d=(z-p.y)/z,x=(p.x-X)/(R.x*.5),r=length(vec2(x*1.2,d*1.2));
    float v=.5+.5*sin(r*19.-T*2.1+1.2*n(vec2(p.x*.1,p.y*.2)));
    c=r5(.62-r*.52+.3*v*(1.-r*.6)+.15*(n(vec2(p.x*.16,p.y*.7+T*.6))-.5),#07202a,#0e3a48,#1c6070,#4a9ca4,#b0e4e0);
    if(abs(x)>.8-.35*d*d+.1*n(vec2(p.y*.3,x>0.?1.:5.))){c=h(floor(p*.34))>.6?#16323c:#0d2029;if(p.y>z-2.)c=#24505a;}
  }
  for(int i=0;i<5;i++){float f=float(i);vec2 o=vec2(X+(f-2.)*R.x*.13,z-R.y*.045*abs(f-2.)*.4-1.);float a=length((p-o)/vec2(R.x*.05*(1.+h(f)),R.y*.02*(1.+h(f+3.))));if(a<1.&&i!=2)c=p.y>o.y+1.?#2c5862:#0d2029;}
  float mi=fb(vec2(p.x*.06-T*.1*sign(p.x-X),p.y*.07-T*.35)),q=length((p-vec2(X,z))/vec2(R.x*.42,R.y*.13));
  c=mix(c,#dff6f0,floor(clamp((1.-q)*1.3*mi+.1*(1.-q),0.,1.)*5.+B)/5.*.8);
  for(int i=0;i<10;i++){float f=float(i),t=fract(T*(.1+.05*h(f))+h(f*3.));vec2 o=vec2(X+(h(f*7.)-.5)*R.x*.7*(.4+t),z+R.y*.2*t);if(length(p-floor(o))<.6)c=mix(c,#e8fff8,1.-t);}
  return c;
}`,
  },
});

/* ---- Le moteur ---- */
// Une seule toile, un seul contexte WebGL. Un programme par décor, compilé à la demande et gardé un moment.
// Une image toutes les 33 ms ; plus rien ne tourne dès que l’onglet est caché, en pause ou hors partie.
const scenery = (() => {
  const box = $("#scene"),
    names = Object.keys(sceneArt),
    seen = [];
  const grid = { cols: 0, rows: 0 };
  let glass = null, // la puce graphique : { canvas, gl, parallel, programs }
    paper = null, // sans elle : une image fixe tramée, { canvas, pen, image, from, to }
    now = null,
    before = null,
    next = null,
    mix = 1,
    feel = null,
    handle = 0,
    last = 0,
    pace = 33,
    tired = 0,
    watch = null,
    rescue;
  const still = () => motion.matches || (run ? run.conf.effects === false : preferences.effects === false);
  const awake = () => !!(now || next) && !!glass && !document.hidden && !modal.open && !still();

  /* Quel décor pour quelle question ? */
  // Les sujets, du plus précis au plus vague. Le premier décor cité est celui que l’on attend le plus.
  function topics(q) {
    const type = q.media?.type || "",
      n = run?.n,
      is = (...list) => list.includes(q.kind);
    if (is("melody", "rhythm") || /^(audio|video)/.test(type) || q.notes) return ["egaliseur", "sons"];
    if (is("zone") || n === 1) return ["carte", "carte"];
    if (is("dial")) return ["engrenages", "calcul"];
    if (is("count", "estimate", "code") || n === 9 || /\d\s*[+×÷−*/]\s*\d/.test(q.text)) return ["chiffres", "calcul"];
    if (is("gallop")) return ["train", "jeux"];
    if (is("crowd", "maze", "archer", "cards")) return ["lucioles", "jeux"];
    if (type || is("draw", "mystery", "scratch", "puzzle", "differ")) return ["vitre", "image"];
    if (n === 2) return ["bougies", "chateau"];
    if (n === 7) return ["aurore", "nord"];
    if (n === 10) return ["artifice", "fete"];
    if (is("text", "letters", "grid", "blanks") || n === 4 || n === 8) return ["bibliotheque", "mots"];
    return ["", ""];
  }
  function spin(text) {
    let s = 2166136261;
    for (let i = 0; i < text.length; i++) s = Math.imul(s ^ text.charCodeAt(i), 16777619);
    return (s ^ (s >>> 13)) >>> 0;
  }
  // Toujours le même choix pour la même suite de questions, et jamais un décor vu dans les vingt derniers.
  function choose(q, index) {
    if (Object.hasOwn(sceneArt, q.scene || "")) return q.scene;
    const [first, topic] = topics(q),
      seed = spin(q.text + index),
      fine = names.filter((id) => !sceneArt[id].broken),
      turnBy = (list, k) => list.map((_, i) => list[(i + k) % list.length]);
    const near = fine.filter((id) => topic && id !== first && sceneArt[id].tags.split(" ").includes(topic)),
      order = [...fine.filter((id) => id === first), ...turnBy(near, seed), ...turnBy(fine, seed)];
    return order.find((id) => !seen.includes(id)) || order.find((id) => id !== seen.at(-1)) || names[0];
  }

  /* La toile */
  function fit() {
    const w = box.clientWidth,
      high = box.clientHeight,
      dpr = window.devicePixelRatio || 1;
    if (!w || !high) return;
    // Environ vingt mille gros pixels, chacun fait d’un nombre entier de pixels de l’écran.
    const cell = Math.max(1, Math.round(Math.sqrt((w * high) / 20000) * dpr)) / dpr;
    const cols = Math.ceil(w / cell),
      rows = Math.ceil(high / cell);
    for (const { canvas } of [glass, paper].filter(Boolean)) {
      if (canvas.width !== cols) canvas.width = cols;
      if (canvas.height !== rows) canvas.height = rows;
      canvas.style.width = cols * cell + "px";
      canvas.style.height = rows * cell + "px";
    }
    const changed = grid.cols !== cols || grid.rows !== rows;
    Object.assign(grid, { cols, rows });
    if (!changed || !now) return;
    if (paper) paintPaper(now.id, true);
    else draw();
  }
  function open() {
    if (glass || paper) return;
    const canvas = document.createElement("canvas");
    const options = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" };
    let gl = null;
    try {
      gl = canvas.getContext("webgl", options);
    } catch {
      /* Pas de puce graphique : l’image fixe prend le relais. */
    }
    if (gl && !gl.isContextLost()) {
      glass = { canvas, gl, programs: new Map(), parallel: null };
      equip();
      box.append(canvas);
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        glass.programs.clear();
        // Le navigateur rend souvent la main tout de suite. Sinon, on passe à l’image fixe.
        clearTimeout(rescue);
        rescue = setTimeout(giveUp, 2500);
      });
      canvas.addEventListener("webglcontextrestored", () => {
        clearTimeout(rescue);
        if (!glass) return;
        equip();
        wake();
      });
    } else unfold();
    watch ??= new ResizeObserver(fit);
    watch.observe(box);
    fit();
  }
  function equip() {
    const { gl } = glass,
      { size, pixels } = sceneAtlas();
    glass.programs = new Map();
    glass.parallel = gl.getExtension("KHR_parallel_shader_compile");
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, size, size, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, pixels);
    for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, side, gl.NEAREST);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.clearColor(0, 0, 0, 1);
  }
  function build(id) {
    const { gl, programs } = glass;
    let p = programs.get(id);
    if (p) return p;
    const handle = gl.createProgram(),
      parts = [
        [gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"],
        [gl.FRAGMENT_SHADER, sceneSource(id)],
      ].map(([type, source]) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(handle, shader);
        return shader;
      });
    gl.bindAttribLocation(handle, 0, "a");
    gl.linkProgram(handle);
    p = { handle, parts, at: null, broken: false };
    programs.set(id, p);
    for (const [name, old] of programs) {
      if (programs.size <= 6) break;
      if ([id, now?.id, before?.id, next?.id].includes(name)) continue;
      gl.deleteProgram(old.handle);
      programs.delete(name);
    }
    return p;
  }
  // Vrai dès que le programme est compilé. Le décor d’avant continue de vivre en attendant.
  function settled(id) {
    const { gl, parallel } = glass,
      p = build(id);
    if (p.at || p.broken) return true;
    if (parallel && !gl.getProgramParameter(p.handle, parallel.COMPLETION_STATUS_KHR)) return false;
    if (gl.isContextLost()) return false;
    if (gl.getProgramParameter(p.handle, gl.LINK_STATUS))
      p.at = Object.fromEntries([..."RTMWFV"].map((name) => [name, gl.getUniformLocation(p.handle, name)]));
    else p.broken = sceneArt[id].broken = true;
    p.parts.forEach((shader) => gl.deleteShader(shader));
    return true;
  }
  function paint(view, reveal) {
    const { gl } = glass,
      p = build(view.id);
    if (!p.at) return;
    gl.useProgram(p.handle);
    gl.uniform2f(p.at.R, grid.cols, grid.rows);
    gl.uniform1f(p.at.T, view.time);
    gl.uniform1f(p.at.M, reveal);
    gl.uniform1f(p.at.W, view.way);
    gl.uniform1f(p.at.F, view.flip);
    gl.uniform4f(p.at.V, ...aura());
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // La correction colore le décor : une onde verte monte puis les bords restent verts, ou tout s’assombrit et respire.
  // Quatre nombres : vert, sombre, voile de lecture, hauteur de l’onde.
  function aura() {
    if (!feel) return [0, 0, 1, 2];
    const a = feel.age,
      rise = cap(a / 0.22) * feel.level;
    if (feel.win) return [rise * (0.42 + 0.58 * Math.exp(-Math.max(0, a - 0.5) * 1.7)), 0, 1, a / 0.95];
    return [0, cap(a / 0.45) * feel.level * (0.44 + 0.1 * Math.cos(a * 1.9) + 0.2 * Math.exp(-a * 1.2)), 1, 2];
  }
  function draw() {
    if (!glass || glass.gl.isContextLost() || !grid.cols) return;
    const { gl } = glass;
    if (next && settled(next.id)) {
      if (sceneArt[next.id].broken) return show(next.q, next.index);
      before = still() ? null : now;
      now = next;
      next = null;
      mix = still() ? 1 : 0;
      box.dataset.scene = now.id;
    }
    if (!now || !settled(now.id)) return;
    gl.viewport(0, 0, grid.cols, grid.rows);
    if (mix < 1) {
      if (before && settled(before.id)) paint(before, 2);
      else gl.clear(gl.COLOR_BUFFER_BIT);
    }
    paint(now, mix < 1 ? mix * mix * (3 - 2 * mix) : 2);
  }
  function beat(stamp) {
    handle = 0;
    if (!awake()) return;
    handle = requestAnimationFrame(beat);
    const gap = stamp - last;
    if (gap < pace - 4) return;
    last = stamp;
    const dt = Math.min(gap, 70) / 1000;
    // Un téléphone à la peine passe à vingt images par seconde jusqu’à la question suivante.
    tired = gap > 52 && gap < 400 ? tired + 1 : Math.max(0, tired - 0.25);
    if (tired > 14) pace = 50;
    if (now) now.time += dt;
    if (before) before.time += dt;
    if (mix < 1) mix = Math.min(1, mix + dt / 0.62);
    else before = null;
    if (feel) {
      feel.age += dt;
      if (feel.over) feel.level = Math.max(0, feel.level - dt * 2.5);
      if (!feel.level) feel = null;
    }
    draw();
  }
  function wake() {
    if (!now && !next) return;
    if (awake()) {
      if (handle) return;
      last = performance.now() - pace;
      handle = requestAnimationFrame(beat);
    } else if (glass && !document.hidden) pose();
  }
  // Une seule image, sans mouvement. La compilation en arrière-plan peut demander quelques tours d’attente.
  function pose() {
    draw();
    if (next && still() && glass) setTimeout(pose, 40);
  }

  /* L’image fixe, sans puce graphique */
  function giveUp() {
    if (!glass) return;
    glass.canvas.remove();
    glass = null;
    unfold();
    fit();
    const view = next || now;
    next = null;
    if ((now = view)) paintPaper(view.id);
  }
  function unfold() {
    const canvas = document.createElement("canvas");
    paper = { canvas, pen: canvas.getContext("2d"), to: null };
    box.append(canvas);
  }
  const grain = (x, y) => [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] / 16;
  // Un ciel tramé à quatre couleurs, des étoiles, deux rangées de montagnes et le voile de lecture.
  function landscape(id) {
    const { cols, rows } = grid,
      tones = sceneArt[id].tones.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))),
      rand = seeded(spin(id)),
      data = new Uint8ClampedArray(cols * rows * 4),
      ridge = (size, step) => {
        const points = Array.from({ length: Math.ceil(cols / step) + 2 }, () => rand() * size);
        return Array.from({ length: cols }, (_, x) => {
          const i = Math.floor(x / step);
          return lerp(points[i], points[i + 1], x / step - i) + rand() * 1.5;
        });
      };
    const far = ridge(rows * 0.16, 17),
      close = ridge(rows * 0.1, 9),
      stars = new Set(Array.from({ length: Math.round(cols * 0.7) }, () => Math.floor(rand() * cols * rows * 0.5)));
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const g = grain(x, y),
          v = (y / (rows * 0.74)) * 2,
          up = rows - y,
          i = Math.min(2, Math.floor(v + g));
        let c = tones[i];
        if (up < rows * 0.2 + far[x]) c = tones[3].map((t, k) => t * 0.55 + tones[2][k] * 0.3);
        if (up < rows * 0.11 + close[x]) c = tones[3];
        else if (i < 2 && stars.has(y * cols + x)) c = [190, 200, 230];
        const mid = cap(y / rows / 0.2) * cap((rows - y) / rows / 0.2),
          dim = 0.94 - 0.42 * mid;
        data.set([c[0] * dim, c[1] * dim, c[2] * dim, 255], (y * cols + x) * 4);
      }
    return data;
  }
  function paintPaper(id, now = false) {
    const { cols, rows } = grid;
    if (!cols) return;
    const to = landscape(id),
      from = paper.to?.length === to.length ? paper.to : new Uint8ClampedArray(to.length).fill(0),
      view = new ImageData(cols, rows),
      steps = now || still() ? 1 : 16;
    paper.to = to;
    let step = 0;
    (function lay() {
      if (!paper || paper.to !== to) return;
      step++;
      for (let i = 0; i < cols * rows; i++) {
        const source = grain(i % cols, Math.floor(i / cols)) < step / steps ? to : from;
        for (let k = 0; k < 3; k++) view.data[i * 4 + k] = source[i * 4 + k];
        view.data[i * 4 + 3] = 255;
      }
      paper.pen.putImageData(view, 0, 0);
      if (step < steps) setTimeout(lay, 36);
    })();
  }

  /* Ce que la partie appelle */
  function show(q, index = 0) {
    open();
    const id = choose(q, index),
      seed = spin(id + q.text + index);
    seen.push(id);
    if (seen.length > 20) seen.shift();
    document.body.classList.add("with-scene");
    const view = { id, q, index, way: index % 6, flip: sceneArt[id].fixed ? 0 : seed & 1, time: 0 };
    // Chaque passage commence à un autre moment du décor. Sans animation, c’est toujours le plus beau.
    view.time = still() ? sceneArt[id].still : 2 + (seed % 2600) / 100;
    if (pace > 33 && tired < 8) pace = 33;
    if (feel) feel.over = true;
    if (still()) feel = null;
    if (paper) {
      now = view;
      box.dataset.scene = id;
      return paintPaper(id);
    }
    next = view;
    build(id);
    // Une nouvelle partie part du noir, pas de la dernière image de la partie d’avant.
    if (!now) {
      glass.gl.clear(glass.gl.COLOR_BUFFER_BIT);
      draw();
    }
    wake();
  }
  function stop() {
    cancelAnimationFrame(handle);
    handle = 0;
    now = before = next = feel = null;
    mix = 1;
    if (paper) paper.to = null;
    document.body.classList.remove("with-scene");
  }
  function mood(name) {
    if (!now || !glass) return;
    feel = { win: name === "win", age: still() ? 9 : 0, level: 1 };
    wake();
    // Le prochain décor se prépare pendant la correction : rien ne saute au changement de question.
    const q = run?.questions?.[run.index + 1];
    if (!q || q.background || q.backgroundOff || run.background) return;
    const id = choose(q, run.index + 1);
    setTimeout(() => glass && now && !glass.gl.isContextLost() && build(id), 500);
  }
  document.addEventListener("visibilitychange", wake);
  modal.addEventListener("close", wake);
  motion.addEventListener?.("change", wake);
  return { show, stop, mood };
})();
