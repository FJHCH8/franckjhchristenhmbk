// Rendu de la visite. La caméra et les maillages sont partagés par les deux moteurs.
const cap = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smoothStep = (a, b, t) => {
  const u = cap((t - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const lerp = (a, b, u) => a + (b - a) * u;
function lens(p, aspect, dx = 0, dy = 0, t = 0) {
  // Les points intermédiaires préservent la hauteur libre au-dessus de la fontaine et sous les arcades.
  const portrait = 1 - smoothStep(0.55, 1.35, aspect);
  const keys = [
    [0, -65, 241, 1145, -0.165, 0.971],
    [0.09, -99, 214, 846, -0.124, 0.98],
    [0.207, -39, 149, 489, -0.087, 1.09],
    [0.27, 2, 111, 330, -0.084, 1.13],
    [0.365, 0, 38, 148, 0.073, 1.13],
    [0.44, 0, 28, 66, 0.037, 1.23],
    [0.51, 0, 24, 2, 0.048, 1.23],
    [0.56, 1, 25, -40, 0.051, 1.24],
    [0.642, 0, 28, -111, 0.019, 1.21],
    [0.747, -4, 30, -200, 0.036, 1.22],
    [0.855, 0, 29, -330, 0.018, 1.19],
    [0.93, 1, 29, -386, 0.065, 1.17],
    [1, 0, 32, -421, 0.178, 1.11],
  ];
  let j = 0;
  while (j < keys.length - 2 && p > keys[j + 1][0]) j++;
  const a = keys[j],
    b = keys[j + 1],
    before = keys[max0(j - 1)],
    after = keys[Math.min(j + 2, keys.length - 1)],
    f = cap((p - a[0]) / (b[0] - a[0]));
  function max0(q) {
    return Math.max(0, q);
  }
  const spline = (k) => {
    const v = b[0] - a[0],
      m = ((b[k] - before[k]) / (b[0] - before[0])) * v,
      n = ((after[k] - a[k]) / (after[0] - a[0])) * v;
    return lerp(a[k], b[k], f * f * (3 - 2 * f)) + f * (1 - f) * ((1 - f) * m - f * n);
  };
  const out = 1 - smoothStep(0.15, 0.43, p);
  const z = spline(3),
    x = spline(1) + dx * (out * 30 + 2.2) + Math.sin(t * 0.19) * (out * 8 + 0.4);
  const eye = [x, spline(2) + dy * (2 + out * 8) + Math.sin(t * 0.35) * (0.44 + out * 2.7), z];
  const yaw = Math.atan2(-x, Math.max(135, z + 130)) + dx * (0.18 - out * 0.125);
  const scale = cap(1.55 / aspect, 0.87, 1.17);
  let angle = spline(4) - dy * 0.063 + out * (0.009 - 0.055 * portrait);
  let span = spline(5) * lerp(1, scale, out) + portrait * (0.36 + 0.2 * out);
  if (p < 0.205) angle += 0.025 * (1 - smoothStep(0, 0.205, p));
  const s = Math.sin(yaw),
    c = Math.cos(yaw),
    u = Math.sin(angle),
    v = Math.cos(angle);
  const open = smoothStep(0.376, 0.493, p) * 1.58;
  return { eye, vec: [c, 0, s, -s * u, v, c * u, s * v, u, -c * v], span, aspect, p, open, t };
}
function skyDawn(aspect = 1.5) {
  const c = document.createElement("canvas"),
    w = (c.width = 544),
    h = (c.height = 272),
    g = c.getContext("2d");
  let seed = 932;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const a = Float32Array.from({ length: 65536 }, rand);
  function noise(x, y) {
    const l = Math.floor(x),
      b = Math.floor(y);
    x -= l;
    y -= b;
    const p = (b & 255) * 256,
      q = ((b + 1) & 255) * 256,
      i = l & 255,
      j = (l + 1) & 255;
    return lerp(
      lerp(a[p + i], a[p + j], x * x * (3 - 2 * x)),
      lerp(a[q + i], a[q + j], x * x * (3 - 2 * x)),
      y * y * (3 - 2 * y),
    );
  }
  const pixels = g.createImageData(w, h),
    data = pixels.data;
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const u = i / w,
        v = j / h,
        x = u * 4.8 + 9,
        y = v * 6.28 + 0.5 * Math.sin(4 * u);
      const d = Math.hypot(((u - 0.305) * aspect) / 0.65, v - 0.419);
      let density = 0,
        f = 1;
      for (let n = 0; n < 6; n++) {
        density += noise(x * f, y * f) * (0.529 / f);
        f *= 1.87;
      }
      const cloud = smoothStep(0.304, 0.677, density + 0.079 * Math.cos(v * 10) - Math.max(0, v - 0.58) * 0.25);
      const back = Math.exp(-d * 3.48),
        glow = Math.exp(-d * 10),
        fire = Math.exp(-d * 29) + 1.18 * Math.exp(-d * d * 880);
      const grain = (rand() - 0.5) * 8 + 6 * noise(x * 32, y * 35);
      const light = 0.62 + 0.44 * smoothStep(0.08, 0.42, v);
      const opacity = (1 - 0.63 * cloud) * light;
      const edge = (1 - Math.abs(cloud * 2 - 1)) * (0.3 + back);
      const horizon = Math.exp(-Math.abs(v - 0.472) * 6.8);
      data[k++] = (13 + 85 * horizon + 214 * back + 212 * glow) * opacity + 19 * edge + fire * 300 + grain;
      data[k++] = (33 + 58 * horizon + 124 * back + 157 * glow) * opacity + 17 * edge + fire * 229 + grain;
      data[k++] = (73 + 37 * horizon + 29 * back + 62 * glow) * opacity + 22 * edge + fire * 153 + grain;
      data[k++] = 255;
    }
  g.putImageData(pixels, 0, 0);
  for (let q = 0; q < 5; q++) {
    g.fillStyle = ["#7b625c75", "#594f58a8", "#393845ca", "#242c38df", "#141b25"][q];
    g.beginPath();
    g.moveTo(-2, h);
    for (let i = 0; i <= w; i++)
      g.lineTo(
        i,
        h * (0.665 + q * 0.029 - 0.084 * noise(i * 0.009, q * 3.71) - 0.023 * noise(i * 0.067, q * 2) - rand() * 0.015),
      );
    g.lineTo(w, h);
    g.fill();
  }
  return c;
}
function palaceGPU(canvas, mesh, mat) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const vs = `#version 300 es
 precision highp float;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 tex;
 layout(location=2) in vec3 tint;
 layout(location=3) in float kind;
 uniform vec3 eye;
 uniform mat3 basis;
 uniform vec4 lens;
 uniform float pass;
 out vec3 uv,light,point;
 void main(){
  vec3 p=pos;
  if(kind==1.||kind==2.){
    float hinge=kind==1.?-34.:34.;
    float a=lens.z*sign(hinge),x=p.x-hinge;
    p.x=hinge+x*cos(a)-p.z*sin(a);
    p.z=x*sin(a)+p.z*cos(a);
  }
  if(kind==3.){
    float wave=lens.w*2.8-tex.x*7.+pos.x*.014;
    p.z+=8.*tex.x*sin(wave);p.y+=tex.x*(3.*cos(wave)-3.);
  }
  if(kind==5.)p.x+=sin(lens.w+pos.z*.22)*1.1*(1.-tex.y);
  point=p;
  p.y*=pass;
  vec3 v=(p-eye)*basis;
  gl_Position=vec4(2.*v.x/lens.x/lens.y,2.*v.y/lens.x,v.z*1.00024-.8,v.z);
  uv=tex;light=tint;
 }`;
  const fs = `#version 300 es
 precision highp float;
 precision highp sampler2DArray;
 uniform sampler2DArray material;
 uniform sampler2D mirror;
 uniform vec3 eye;
 uniform float pass;
 uniform vec2 screen;
 uniform vec4 lens;
 in vec3 uv,light,point;
 out vec4 result;
 void main(){
   vec4 paint=texture(material,uv,abs(uv.z-17.)<.1?-2.65:0.);
   if(paint.a<.42||pass<0.&&point.y<.5)discard;
   float id=floor(uv.z+.5);
   vec3 col=light*paint.rgb;
   vec3 V=eye-point;
   float dist=length(V);
   V/=dist;
   bool inside=point.z<-.6&&point.y<136.&&abs(point.x)<208.;
   bool metal=id==1.||id==2.;
   vec3 N=normalize(cross(dFdx(point),dFdy(point)));
   if(metal||id==4.||id==8.||id==31.){
     vec3 env=reflect(-V,N);
     float shine=pow(max(0.,dot(env,normalize(vec3(-.72,.47,.56)))),18.);
     float glint=pow(max(0.,1.-abs(dot(N,V))),4.);
     col+=vec3(1.,.72,.37)*(shine+.18*glint)*(metal?1.:.42);
     if(metal)col+=vec3(.18,.10,.045)*pow(.5+.5*cos(env.y*19.+env.x*7.),4.);
   }
   if(inside){
     float ax=abs(point.x);
     float occlusion=.68+.32*smoothstep(0.,14.,point.y);
     if(point.y>1.&&point.y<105.&&id!=19.&&id!=0.){
       float edge=abs(ax-(point.z< -102.&&point.z> -358.?92.:207.));
       occlusion*=.82+.18*smoothstep(0.,5.,edge);
       col*=occlusion;
     }
     float d=length(vec2(abs(point.x)-74.,point.y-46.));
     col+=vec3(.47,.25,.08)*exp(-d*.055)*(.5+.48*cos((point.z+207.)*.106));
     if(pass>0.&&point.y<.05&&id==9.){
       vec2 q=gl_FragCoord.xy/screen;
       float a=.13+.33*pow(1.-clamp(V.y,0.,1.),2.);
       vec2 refraction=(paint.rg-vec2(paint.b))*.0016;
       vec3 reflected=texture(mirror,q+refraction).rgb;
       col=mix(col,reflected,a);
     }
     col+=vec3(.075,.054,.03)*smoothstep(80.,490.,dist);
   }else{
     float haze=clamp((dist-280.)*.000155,0.,.49);
     float sun=pow(max(0.,dot(V,normalize(vec3(.33,-.1,1.)))),15.);
     col=mix(col,mix(vec3(.10,.19,.33),vec3(.73,.41,.26),sun),haze);
     
     col+=vec3(.90,.44,.12)*sun*haze*.25;
     if(point.y>2.&&abs(point.x)<162.&&point.z>-.6&&point.z<55.){
       float d=length(vec3(abs(point.x)-48.,point.y-38.,point.z-26.));
       col+=vec3(.97,.44,.09)*exp(-d*.063);
     }
     if(id==19.&&point.z>300.&&point.z<461.&&abs(point.x)<61.){
       vec2 q=point.xz-vec2(0.,379.);
       float ripple=sin(length(q)*1.48-lens.w*4.)+.7*sin(q.x*.64+q.y*1.26-lens.w*3.3);
       col=mix(vec3(.045,.15,.25),vec3(.43,.58,.67),.4+.22*ripple);
       col+=vec3(1.,.86,.51)*pow(max(0.,ripple/1.7),6.);
       if(point.y>14.)col+=vec3(.37,.45,.51);
     }
   }
   
   if(point.y<.35&&abs(point.x)<700.){
     float x=abs(point.x),z=point.z;
     if(inside){
       float edge=abs(x-(z > -358. && z < -102. ? 86.:195.));
       col*=.59+.41*smoothstep(0.,27.,edge);
       float lamp=length(vec2(x-74.,mod(z+29.,56.)-28.));
       col+=vec3(.22,.102,.018)*exp(-lamp*.078);
     }else{
       col*=.65+.35*smoothstep(0.,25.,z);
       col*=.53+.47*smoothstep(59.,75.,length(vec2(x,z-379.)));
       float lamp=length(vec2(x-110.,mod(z-24.,84.)-42.));
       col+=vec3(.18,.081,.013)*exp(-lamp*.065);
     }
   }
   vec3 hi=max(col-.73,vec3(0.));
   col=min(vec3(.73),col)+.27*(1.-exp(-hi*3.7));
   result=vec4(col,1.);
 }`;
  const program = gl.createProgram();
  function attach(type, src) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, vs);
  attach(gl.FRAGMENT_SHADER, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc = Object.fromEntries(
    ["eye", "basis", "lens", "pass", "screen", "material", "mirror"].map((key) => [
      key,
      gl.getUniformLocation(program, key),
    ]),
  );
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
  for (let i = 0; i < 4; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, i === 3 ? 1 : 3, gl.FLOAT, false, 40, i * 12);
  }
  const atlas = gl.createTexture(),
    D = gl.TEXTURE_2D_ARRAY;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(D, atlas);
  gl.texStorage3D(D, 9, gl.RGBA8, 256, 256, mat.all.length);
  for (let i = 0; i < mat.all.length; i++)
    gl.texSubImage3D(D, 0, 0, 0, i, 256, 256, 1, gl.RGBA, gl.UNSIGNED_BYTE, mat.all[i]);
  gl.generateMipmap(D);
  gl.texParameteri(D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.uniform1i(loc.material, 0);
  gl.uniform1i(loc.mirror, 1);
  const ext = gl.getExtension("EXT_texture_filter_anisotropic");
  if (ext)
    gl.texParameterf(
      D,
      ext.TEXTURE_MAX_ANISOTROPY_EXT,
      Math.min(4, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
    );
  const tex = gl.createTexture(),
    fbo = gl.createFramebuffer(),
    depth = gl.createRenderbuffer();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, 480, 320);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 480, 320, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.enable(gl.DEPTH_TEST);
  const empty = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, empty);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  function pass(cam, reflect) {
    gl.bindTexture(gl.TEXTURE_2D, reflect ? empty : tex);
    gl.bindFramebuffer(gl.FRAMEBUFFER, reflect ? fbo : null);
    gl.viewport(0, 0, reflect ? 480 : canvas.width, reflect ? 320 : canvas.height);
    gl.uniform1f(loc.pass, reflect ? -1 : 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const g of mesh.ranges)
      if (cam.eye[2] >= g.near && cam.eye[2] <= g.far) gl.drawArrays(gl.TRIANGLES, g.first, g.count);
  }
  return {
    gpu: true,
    draw(cam) {
      gl.uniform3fv(loc.eye, cam.eye);
      gl.uniformMatrix3fv(loc.basis, false, cam.vec);
      gl.uniform4f(loc.lens, cam.span, cam.aspect, cam.open, cam.t);
      gl.uniform2f(loc.screen, canvas.width, canvas.height);
      if (cam.eye[2] < 55) pass(cam, true);
      pass(cam, false);
    },
  };
}

// Chemin logiciel pour les navigateurs sans WebGL. Même géométrie et mêmes textures.
// On découpe les triangles qui traversent la caméra avant la division perspective.
function palaceCPU(canvas, mesh, mat) {
  const g = canvas.getContext("2d", { alpha: true }),
    verts = mesh.vertices;
  const curve = Uint8ClampedArray.from({ length: 1536 }, (_, i) =>
    i < 185 ? i : 185 + 70 * (1 - Math.exp((185 - i) / 70)),
  );
  let pixels, depth, w, h, cx, cy, f, rgba;
  const textures = mat.all.map((c) => {
    const a = [];
    for (let d = 256; d >= 4; d /= 2) {
      let t = document.createElement("canvas");
      t.width = t.height = d;
      const q = t.getContext("2d", { willReadFrequently: true });
      q.drawImage(c, 0, 0, d, d);
      a.push({ size: d, data: q.getImageData(0, 0, d, d).data });
      c = t;
    }
    return a;
  });
  const point = () => ({ x: 0, y: 0, d: 0, u: 0, v: 0, r: 0, g: 0, b: 0 });
  const A = point(),
    B = point(),
    C = point(),
    P = point(),
    Q = point();
  const near = 0.48;
  function cut(dst, a, b) {
    const t = (near - a.d) / (b.d - a.d);
    dst.d = near;
    dst.x = lerp(a.x, b.x, t);
    dst.y = lerp(a.y, b.y, t);
    dst.u = lerp(a.u, b.u, t);
    dst.v = lerp(a.v, b.v, t);
    dst.r = lerp(a.r, b.r, t);
    dst.g = lerp(a.g, b.g, t);
    dst.b = lerp(a.b, b.b, t);
    return dst;
  }
  function triangle(a, b, c, material) {
    const z0 = 1 / a.d,
      z1 = 1 / b.d,
      z2 = 1 / c.d;
    const ax = cx + f * a.x * z0,
      bx = cx + f * b.x * z1,
      px = cx + f * c.x * z2,
      ay = cy - f * a.y * z0,
      by = cy - f * b.y * z1,
      py = cy - f * c.y * z2;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, px))),
      x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, px)));
    if (x1 < x0) return;
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, py))),
      y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, py)));
    if (y1 < y0) return;
    const area = (bx - ax) * (py - ay) - (by - ay) * (px - ax);
    if (Math.abs(area) < 0.09) return;
    const k = 1 / area,
      dx1 = (py - ay) * k,
      dy1 = (ax - px) * k,
      dx2 = (ay - by) * k,
      dy2 = (bx - ax) * k;
    const scale = Math.abs(((b.u - a.u) * (c.v - a.v) - (c.u - a.u) * (b.v - a.v)) * k);
    const tile = textures[material][cap(Math.floor(8 + 0.5 * Math.log2(scale + 1e-10)), 0, 6)],
      d = tile.size,
      mask = d - 1,
      tex = tile.data;
    const u0 = a.u * z0 * d,
      v0 = a.v * z0 * d,
      u1 = b.u * z1 * d,
      v1 = b.v * z1 * d,
      u2 = c.u * z2 * d,
      v2 = c.v * z2 * d;
    const fog = 0.00013 * cap((a.d + b.d + c.d) / 3 - 360, 0, 2600),
      r = 76 * fog,
      g = 98 * fog,
      blue = 143 * fog;
    const color = 1 - fog;
    const ar = a.r * color,
      ag = a.g * color,
      ab = a.b * color,
      br = b.r * color,
      bg = b.g * color,
      bb = b.b * color,
      cr = c.r * color,
      cg = c.g * color,
      cb = c.b * color;
    for (let y = y0; y <= y1; y++) {
      let i = y * w + x0,
        l = (x0 - ax) * dx1 + (y - ay) * dy1,
        m = (x0 - ax) * dx2 + (y - ay) * dy2;
      for (let x = x0; x <= x1; x++, l += dx1, m += dx2, i++) {
        const n = 1 - l - m;
        if (l < -0.00001 || m < -0.00001 || n < -0.00001) continue;
        const z = z0 * n + z1 * l + z2 * m;
        if (z < depth[i]) continue;
        const off =
          4 *
          ((Math.floor((u0 * n + u1 * l + u2 * m) / z) & mask) +
            (Math.floor((v0 * n + v1 * l + v2 * m) / z) & mask) * d);
        if (tex[off + 3] < 102) continue;
        const j = i * 4;
        rgba[j] = curve[(tex[off] * (ar * n + br * l + cr * m) + r) | 0];
        rgba[j + 1] = curve[(tex[off + 1] * (ag * n + bg * l + cg * m) + g) | 0];
        rgba[j + 2] = curve[(tex[off + 2] * (ab * n + bb * l + cb * m) + blue) | 0];
        rgba[j + 3] = 255;
        depth[i] = z;
      }
    }
  }
  function clipped(a, b, c, id) {
    if (c.d < near) {
      if (b.d < near) triangle(a, cut(P, b, a), cut(Q, c, a), id);
      else {
        cut(P, c, a);
        cut(Q, c, b);
        triangle(a, b, Q, id);
        triangle(a, Q, P, id);
      }
    } else if (b.d < near) clipped(c, a, b, id);
    else triangle(a, b, c, id);
  }
  function draw(cam) {
    if (canvas.width !== w || canvas.height !== h) {
      w = canvas.width;
      h = canvas.height;
      cx = w * 0.5 - 0.5;
      cy = h * 0.5 - 0.5;
      depth = new Float32Array(w * h);
      pixels = g.createImageData(w, h);
      rgba = pixels.data;
    } else {
      depth.fill(0);
      rgba.fill(0);
    }
    f = h / cam.span;
    const [ex, ey, ez] = cam.eye,
      M = cam.vec,
      cs = Math.cos(cam.open),
      sn = Math.sin(cam.open);
    const project = (i, p) => {
      let x = verts[i],
        y = verts[i + 1],
        z = verts[i + 2];
      let m = verts[i + 9];
      p.u = verts[i + 3];
      p.v = verts[i + 4];
      if (m === 1 || m === 2) {
        const s = m === 1 ? -1 : 1,
          dx = x - s * 34;
        x = s * 34 + cs * dx - sn * s * z;
        z = s * sn * dx + cs * z;
      } else if (m === 3) {
        const wave = cam.t * 2.8 - p.u * 7 + x * 0.014;
        z += 8 * p.u * Math.sin(wave);
        y += p.u * (3 * Math.cos(wave) - 3);
      }
      x -= ex;
      y -= ey;
      z -= ez;
      p.d = x * M[6] + y * M[7] + z * M[8];
      p.x = x * M[0] + z * M[2];
      p.y = x * M[3] + y * M[4] + z * M[5];
      p.r = verts[i + 6];
      p.g = verts[i + 7];
      p.b = verts[i + 8];
    };
    for (let k = mesh.ranges.length - 1; k >= 0; k--) {
      const r = mesh.ranges[k];
      if (ez < r.near || ez > r.far) continue;
      for (let i = r.first * 10, end = (r.first + r.count) * 10; i < end; i += 30) {
        if (verts[i + 2] > ez + 32 && verts[i + 12] > ez + 32 && verts[i + 22] > ez + 32) continue;
        project(i, A);
        project(i + 10, B);
        project(i + 20, C);
        const mat = verts[i + 5];
        if (A.d >= near) clipped(A, B, C, mat);
        else if (B.d >= near) clipped(B, C, A, mat);
        else if (C.d >= near) clipped(C, A, B, mat);
      }
    }
    g.putImageData(pixels, 0, 0);
  }
  return { gpu: false, draw };
}
// Lumières ponctuelles et poussières projetées dans le même repère que l'architecture.
function atmosphere(canvas, mesh) {
  const c = canvas.getContext("2d");
  const halo = document.createElement("canvas");
  halo.width = halo.height = 96;
  const a = halo.getContext("2d"),
    g = a.createRadialGradient(48, 48, 0, 48, 48, 48);
  for (const [f, v] of [
    [0, "#fffada"],
    [0.051, "#ffdea7bd"],
    [0.17, "#ffad4366"],
    [0.49, "#ff9b2b21"],
    [1, "#ff970000"],
  ])
    g.addColorStop(f, v);
  a.fillStyle = g;
  a.fillRect(0, 0, 96, 96);
  const dust = Array.from({ length: 145 }, (_, i) => [
    Math.sin(i * 599) * 90,
    Math.cos(i * 481) * 80,
    ((i * 171.149) % 205) + 16,
  ]);
  return (cam, time) => {
    const w = canvas.width,
      h = canvas.height,
      [ex, ey, ez] = cam.eye,
      b = cam.vec,
      f = h / cam.span;
    c.clearRect(0, 0, w, h);
    c.globalCompositeOperation = "lighter";
    for (let [x, y, z, r, power] of mesh.lights) {
      if ((z < 0 && ez > 10) || (z > 0 && ez < -3) || (z < -355 && ez > -245) || (z < -114 && ez > 0)) continue;
      x -= ex;
      y -= ey;
      z -= ez;
      const d = x * b[6] + y * b[7] + z * b[8];
      if (d < 4) continue;
      const q = f / d,
        X = w / 2 + q * (x * b[0] + z * b[2]),
        Y = h / 2 - q * (x * b[3] + y * b[4] + z * b[5]);
      if (X < 0 || Y < 0 || X > w || Y > h) continue;
      const s = Math.min(q * r, h * 0.31);
      c.globalAlpha = cap(power * (0.93 + 0.07 * Math.sin(time * 4 + x + y)));
      c.drawImage(halo, X - s, Y - s, 2 * s, 2 * s);
    }

    if (ez > 437 && ez < 1230) {
      const fade = smoothStep(437, 463, ez);
      c.fillStyle = "#ffedcd";
      for (let j = 0; j < 12; j++) {
        const a = (Math.PI * j) / 6;
        for (let i = 0; i < 10; i++) {
          const u = (i * 0.1234 + time * 0.87 + j * 0.07) % 1;
          const radius = 13 + u * 36 + Math.sin(j * 23 + 7 * i) * u * 2;
          const x = radius * Math.sin(a) - ex,
            y = 54 + 26 * u - 68 * u * u - ey,
            z = 379 + radius * Math.cos(a) - ez;
          const d = x * b[6] + y * b[7] + z * b[8];
          if (d < 4) continue;
          const X = w / 2 + (f * (x * b[0] + z * b[2])) / d,
            Y = h / 2 - (f * (x * b[3] + y * b[4] + z * b[5])) / d;
          c.globalAlpha = fade * (0.22 + 0.58 * u);
          const size = cap((f * 0.32) / d, 0.53, 2.4);
          c.fillRect(X, Y, size, size * (1 + u));
        }
      }
    }
    const amount = 0.18 + 0.43 * smoothStep(0.25, 0.68, cam.p);
    for (let i = 0; i < dust.length; i++) {
      const [x, y, z] = dust[i],
        depth = 17 + ((z + ez * 0.085 + 88) % 210);
      const u = w / 2 + ((x + Math.sin(time * 0.29 + i) * 3 - ex * 0.06) * f) / depth;
      const v = h / 2 + ((y + Math.cos(time * 0.31 + i) * 4 + ey * 0.09) * f) / depth;
      const k = cap((f / depth) * 0.55, 0.6, 6);
      c.globalAlpha = amount * (0.54 + 0.46 * Math.sin(i + time * 0.62));
      c.drawImage(halo, u - k, v - k, 2 * k, 2 * k);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  };
}
