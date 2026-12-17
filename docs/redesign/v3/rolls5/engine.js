  // =====================================================================================================
  // THE LIVE 3D ENGINE (these are methods of the board's Component class; build.py pastes this file into it)
  // A real mesh drawn with WebGL: a plain fruit that morphs into the Devil Fruit, lit by shaders, with bloom,
  // light shafts, a shockwave that bends the picture and colour split on impact. In Roblox the same pictures
  // come from a ViewportFrame mesh or from frames rendered in Blender; nothing here is a video.
  // =====================================================================================================
  glInit(cv) {
    var gl = cv.getContext('webgl', { antialias: true, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: true });
    if (!gl) { this.glErr = 'no webgl'; return false; }
    this.gl = gl; this.gw = cv.width; this.gh = cv.height; var self = this;
    var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { self.glErr = (self.glErr || '') + ' | ' + gl.getShaderInfoLog(s) + ' @@ ' + src.slice(0, 60); } return s; };
    var prog = function (vs, fs) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision highp float;\n' + fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) self.glErr = (self.glErr || '') + ' | link ' + gl.getProgramInfoLog(p); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (var i = 0; i < n; i++) { var info = gl.getActiveUniform(p, i); u[info.name.replace('[0]', '')] = gl.getUniformLocation(p, info.name); } return { p: p, u: u }; };
    var NOISE = 'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
      'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}' +
      'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(7.1,3.3);a*=.5;}return s;}';
    var QUAD = 'attribute vec2 aP;varying vec2 vUv;void main(){vUv=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}';
    // ---- the room behind the fruit: deep night, the colour of the power, and (for the Sun God) a burning star
    this.pBg = prog(QUAD, NOISE +
      'varying vec2 vUv;uniform float uT,uSun,uDark,uEnergy,uAsp;uniform vec2 uC;uniform vec3 uColA,uColB;' +
      'void main(){vec2 p=(vUv-uC)*vec2(uAsp,1.);float r=length(p),a=atan(p.y,p.x);' +
      'vec3 col=mix(vec3(.030,.045,.11),vec3(.008,.011,.03),smoothstep(0.,.95,r));' +
      'col+=uColB*.55*uEnergy*exp(-r*2.2)+uColA*.10*uEnergy*fbm(p*3.+vec2(0.,-uT*.12))*exp(-r*1.3);' +
      'float sw=fbm(vec2(a*2.4+r*3.-uT*.35,r*5.-uT*.6));' +                               // the star: a disc, a boiling edge, streamers
      'float R=.215+.012*sin(uT*2.);float disc=smoothstep(R+.012,R-.012,r);' +
      'float cor=exp(-max(r-R,0.)*(7.-3.5*sw))*(0.55+.9*sw);' +
      'float rays=pow(.5+.5*sin(a*9.+uT*.25+sw*2.),6.)*exp(-max(r-R,0.)*2.4)+pow(.5+.5*sin(a*23.-uT*.4),14.)*exp(-max(r-R,0.)*4.)*.6;' +
      'vec3 hot=mix(vec3(1.,.36,.05),vec3(1.,.80,.42),clamp(cor*.8,0.,1.));float core=smoothstep(R,0.,r);' +
      'col+=uSun*(hot*(cor*.62+rays*.36)+mix(vec3(1.,.42,.06),vec3(1.,.74,.26),core)*disc*1.05);' +
      'col*=1.-uDark;gl_FragColor=vec4(col,1.);}');
    // ---- the dial on the floor: seven rings drawn by maths, in true perspective
    this.pRing = prog('attribute vec2 aP;uniform mat4 uVP;uniform float uY,uS;varying vec2 vP;void main(){vP=aP*uS;gl_Position=uVP*vec4(aP.x*uS,uY,aP.y*uS,1.);}',
      'varying vec2 vP;uniform float uT,uLit,uPulse,uAll,uFade;uniform vec3 uCols[7];' +
      'void main(){float r=length(vP),a=atan(vP.y,vP.x);vec3 col=vec3(0.);' +
      'for(int i=0;i<7;i++){float fi=float(i);float R=1.25+fi*.34;float on=step(fi,uLit+.01);' +
      'float w=.012+.010*on;float line=smoothstep(w,0.,abs(r-R));' +
      'float dash=step(.5,fract(a*(3.+fi)/6.2832*4.+uT*(.10+.03*fi)*(mod(fi,2.)<.5?1.:-1.)));' +
      'float glow=exp(-abs(r-R)*(on>.5?16.:60.));' +
      'vec3 c=mix(vec3(1.,.78,.26)*.22,uCols[i],on);if(uAll>.5)c=mix(c,vec3(1.,.93,.72),.75);' +
      'col+=c*(line*(on>.5?1.6:.5*(.4+.6*dash))+glow*(on>.5?.55+.9*uPulse*step(abs(fi-uLit),.5):.04));}' +
      'float tick=smoothstep(.006,0.,abs(fract(a/6.2832*72.)-.5)-.47)*smoothstep(.06,0.,abs(r-3.62));col+=vec3(1.,.78,.26)*tick*.35;' +
      'gl_FragColor=vec4(col*uFade*smoothstep(4.2,3.4,r),1.);}');
    // ---- the fruit: one mesh, two shapes. uMorph blends the plain fruit into the Devil Fruit; uTake is the front of the glowing veins
    this.pFruit = prog(
      'attribute vec3 aDir;attribute vec4 aSw;attribute vec3 aN1;uniform mat4 uVP,uM;uniform float uMorph,uTake,uT,uSq0,uSq1;varying vec3 vN,vW;varying vec4 vSw;varying float vMk;varying vec3 vDir;' +
      'void main(){float dim=1.-.20*exp(-pow(acos(clamp(aDir.y,-1.,1.))/.30,2.));' +
      'float h=aSw.y*.060+aSw.x*.050;float mk=clamp(uMorph*2.2-(aDir.y*.5+.5)*1.2,0.,1.);mk=mk*mk*(3.-2.*mk);' +
      'float R=dim*(1.+h*mk);vec3 p=aDir*R;p.y*=mix(uSq0,uSq1,mk);' +
      'vec3 n=normalize(mix(aDir,aN1,mk));vec4 w=uM*vec4(p,1.);vW=w.xyz;vN=mat3(uM)*n;vSw=aSw;vMk=mk;vDir=aDir;gl_Position=uVP*w;}',
      'varying vec3 vN,vW;varying vec4 vSw;varying float vMk;varying vec3 vDir;uniform vec3 uEye,uVein,uRim;uniform float uTake,uT,uHot,uSil,uGlow;' +
      'void main(){vec3 N=normalize(vN),V=normalize(uEye-vW);float grad=smoothstep(-.95,.45,vDir.y);' +
      'vec3 plain=mix(vec3(.46,.52,.24),vec3(.70,.66,.34),smoothstep(-.6,.8,vDir.y));' +                                   // an ordinary fruit
      'vec3 body=mix(vec3(.30,.07,.72),mix(vec3(.80,.66,.98),vec3(.99,.98,1.),smoothstep(.5,1.,grad)),smoothstep(0.,.5,grad));' +
      'body=mix(body*.42,body,vSw.y);vec3 gold=vec3(1.,.70,.15);vec3 real=mix(body,gold,vSw.x);vec3 alb=mix(plain,real,vMk);' +
      'vec3 L1=normalize(vec3(-.45,.75,.55)),L2=normalize(vec3(.7,.1,-.6));float d1=max(dot(N,L1),0.)*.9+.25*pow(max(dot(N,L1)*.5+.5,0.),2.);float d2=max(dot(N,L2),0.);' +
      'vec3 H=normalize(L1+V);float sp=pow(max(dot(N,H),0.),90.)*1.4+pow(max(dot(N,H),0.),14.)*.18;float fr=pow(1.-max(dot(N,V),0.),3.);' +
      'vec3 col=alb*(vec3(.10,.11,.18)+d1*vec3(.86,.82,.74)+d2*uRim*.55)+sp*vec3(.8);col=mix(col,vec3(0.),uSil)+fr*uRim*(.30+.9*max(uHot,0.));' +
      'float sweep=vDir.y*.5+.5+.10*sin(vDir.x*9.+vDir.z*7.);float edge=exp(-abs(sweep-uTake)*22.)*step(.001,uTake)*step(uTake,1.3);' +   // the hot front of the takeover
      'float taken=smoothstep(uTake,uTake-.06,sweep);col+=uVein*vSw.x*taken*(.75*uGlow+.15*sin(uT*9.+vDir.y*14.))+uVein*edge*1.5+gold*vSw.x*vMk*.18;' +
      'gl_FragColor=vec4(col,1.);}');
    // ---- soft white things (the Sun God's cloud): spheres shaded as one mass
    this.pPuff = prog('attribute vec3 aP,aN;attribute vec3 aC;uniform mat4 uVP,uM;uniform float uGrow,uT;varying vec3 vN,vW;varying float vK;' +
      'void main(){vec3 c=aC;float wob=1.+.06*sin(uT*1.3+c.x*4.+c.z*3.);vec3 p=c+aP*uGrow*wob;p.y+=.03*sin(uT*.9+c.x*3.);vec4 w=uM*vec4(p,1.);vW=w.xyz;vN=mat3(uM)*normalize(mix(aN,normalize(vec3(c.x,.9,c.z)),.5));vK=aN.y;gl_Position=uVP*w;}',
      'varying vec3 vN,vW;varying float vK;uniform vec3 uEye,uTint,uBase;uniform float uSil;void main(){vec3 N=normalize(vN),V=normalize(uEye-vW);float d=dot(N,normalize(vec3(-.3,.9,.4)))*.5+.5;d=d*d*(3.-2.*d);float fr=pow(1.-max(dot(N,V),0.),2.);' +
      'vec3 col=mix(vec3(.42,.34,.62),vec3(1.),d)*uBase+fr*uTint*.45;col=mix(col,vec3(0.),uSil);gl_FragColor=vec4(col,1.);}');
    // ---- sparks and motes: points that add light
    this.pPart = prog('attribute vec4 aP;attribute vec4 aC;uniform mat4 uVP;uniform float uPx;varying vec4 vC;void main(){vC=aC;vec4 q=uVP*vec4(aP.xyz,1.);gl_Position=q;gl_PointSize=aP.w*uPx/max(q.w,.1);}',
      'varying vec4 vC;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);float a=smoothstep(.5,0.,r);gl_FragColor=vec4(vC.rgb*vC.a*a*a,1.);}');
    // ---- light that spills: keep the bright parts, blur them, pull shafts out from the star
    this.pBright = prog(QUAD, 'varying vec2 vUv;uniform sampler2D uTex;uniform float uTh;void main(){vec3 c=texture2D(uTex,vUv).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(uTh,uTh+.45,l),1.);}');
    this.pBlur = prog(QUAD, 'varying vec2 vUv;uniform sampler2D uTex;uniform vec2 uD;void main(){vec3 c=texture2D(uTex,vUv).rgb*.227;c+=(texture2D(uTex,vUv+uD*1.385).rgb+texture2D(uTex,vUv-uD*1.385).rgb)*.316;c+=(texture2D(uTex,vUv+uD*3.231).rgb+texture2D(uTex,vUv-uD*3.231).rgb)*.070;gl_FragColor=vec4(c,1.);}');
    this.pShaft = prog(QUAD, 'varying vec2 vUv;uniform sampler2D uTex;uniform vec2 uC;uniform float uDen;void main(){vec2 d=(vUv-uC)*uDen/36.;vec2 uv=vUv;vec3 c=vec3(0.);float w=1.;for(int i=0;i<36;i++){uv-=d;c+=texture2D(uTex,uv).rgb*w;w*=.955;}gl_FragColor=vec4(c/30.,1.);}');
    // ---- the last pass: bend, split, glow, grade. uImpact draws the black-and-white hit frames
    this.pOut = prog(QUAD, NOISE + 'varying vec2 vUv;uniform sampler2D uScene,uBloom,uShaft;uniform vec2 uC;uniform float uWave,uWaveA,uAb,uFlash,uT,uBloomK,uShaftK,uImpact,uAsp,uBars,uVig;' +
      'void main(){vec2 p=(vUv-uC)*vec2(uAsp,1.);float r=length(p);vec2 dir=p/max(r,.0001)/vec2(uAsp,1.);' +
      'float ring=exp(-pow((r-uWave)*9.,2.))*uWaveA;vec2 uv=vUv-dir*ring*.05;' +                 // the shockwave pushes the picture outward as it passes
      'float ab=uAb*(.004+r*.02)+ring*.012;vec3 c=vec3(texture2D(uScene,uv+dir*ab).r,texture2D(uScene,uv).g,texture2D(uScene,uv-dir*ab).b);' +
      'c+=texture2D(uBloom,uv).rgb*uBloomK+texture2D(uShaft,uv).rgb*uShaftK;c+=vec3(1.,.95,.85)*ring*.35;' +
      'c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);' +                                               // film curve
      'if(uImpact>.5){float l=dot(c,vec3(.3,.6,.1));float a=atan(p.y,p.x);float ln=step(.62,hash(vec2(floor(a*38.),3.)))*smoothstep(.20,.42,r);float k=max(step(.30,l),ln);c=vec3(uImpact>1.5?1.-k:k);}' +
      'c+=uFlash;c*=1.-uVig*smoothstep(.45,1.05,length((vUv-.5)*vec2(1.25,1.)));c+=(hash(vUv*vec2(1280.,720.)+uT)-.5)*.018;' +
      'c*=step(uBars,vUv.y)*step(vUv.y,1.-uBars);gl_FragColor=vec4(c,1.);}');
    // ---- geometry
    var buf = function (data, tgt) { var b = gl.createBuffer(); gl.bindBuffer(tgt || gl.ARRAY_BUFFER, b); gl.bufferData(tgt || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
    this.bQuad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    this.ext32 = !!gl.getExtension('OES_element_index_uint'); var m = this.makeFruit(this.glLite ? 64 : this.ext32 ? 118 : 72); this.fruitN = m.idx.length; this.fruitT = m.idx.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; this.bDir = buf(m.dir); this.bSw = buf(m.sw); this.bN1 = buf(m.n1); this.bIdx = buf(m.idx, gl.ELEMENT_ARRAY_BUFFER);
    var ms = this.makeFruit(this.glLite ? 28 : 40); this.sFruitN = ms.idx.length; this.sFruitT = ms.idx.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; this.sDir = buf(ms.dir); this.sSw = buf(ms.sw); this.sN1 = buf(ms.n1); this.sIdx = buf(ms.idx, gl.ELEMENT_ARRAY_BUFFER);   // a light copy of the fruit, for the many small ones of a roll of several
    var st = this.makeStalk(); this.stalkN = st.idx.length; this.bStP = buf(st.p); this.bStN = buf(st.n); this.bStC = buf(st.c); this.bStI = buf(st.idx, gl.ELEMENT_ARRAY_BUFFER);
    var pf = this.makePuffs(); this.puffN = pf.idx.length; this.bPfP = buf(pf.p); this.bPfN = buf(pf.n); this.bPfC = buf(pf.c); this.bPfI = buf(pf.idx, gl.ELEMENT_ARRAY_BUFFER);
    this.MAXP = 2600; this.pArr = new Float32Array(this.MAXP * 8); this.bPart = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bPart); gl.bufferData(gl.ARRAY_BUFFER, this.pArr, gl.DYNAMIC_DRAW);
    // ---- targets to draw into
    var fbo = function (w, h, depth) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      if (depth) { var rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); }
      return { f: f, t: t, w: w, h: h }; };
    this.fScene = fbo(this.gw, this.gh, true); this.fA = fbo(this.gw / 2, this.gh / 2); this.fB = fbo(this.gw / 2, this.gh / 2); this.fC = fbo(this.gw / 4, this.gh / 4); this.fD = fbo(this.gw / 4, this.gh / 4); this.fS = fbo(this.gw / 2, this.gh / 2);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return !this.glErr;
  }
  // a sphere made from a cube, with the swirl pattern of a Devil Fruit worked out for every point
  makeFruit(N) {
    var rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(4242);
    var nc = 34, C = [], spin = [], off = [];
    for (var i = 0; i < nc; i++) { var ph = Math.acos(1 - 2 * (i + 0.5) / nc), th = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5); var x = Math.cos(th) * Math.sin(ph) + (rnd() - 0.5) * 0.16, y = Math.cos(ph) + (rnd() - 0.5) * 0.16, z = Math.sin(th) * Math.sin(ph) + (rnd() - 0.5) * 0.16, l = Math.hypot(x, y, z); C.push([x / l, y / l, z / l]); spin.push(rnd() < 0.5 ? -1 : 1); off.push(rnd()); }
    var sm = function (a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    var field = function (d) {     // ridge (the raised spiral), dome (the bump of the cell)
      var b1 = -2, b2 = -2, c1 = 0;
      for (var k = 0; k < nc; k++) { var dt = d[0] * C[k][0] + d[1] * C[k][1] + d[2] * C[k][2]; if (dt > b1) { b2 = b1; b1 = dt; c1 = k; } else if (dt > b2) b2 = dt; }
      var a1 = Math.acos(Math.min(1, b1)), a2 = Math.acos(Math.min(1, b2)), rho = a1 / (0.5 * (a1 + a2) + 1e-6), c = C[c1];
      var up = Math.abs(c[1]) > 0.92 ? [1, 0, 0] : [0, 1, 0], T = [up[1] * c[2] - up[2] * c[1], up[2] * c[0] - up[0] * c[2], up[0] * c[1] - up[1] * c[0]], tl = Math.hypot(T[0], T[1], T[2]); T = [T[0] / tl, T[1] / tl, T[2] / tl];
      var B = [c[1] * T[2] - c[2] * T[1], c[2] * T[0] - c[0] * T[2], c[0] * T[1] - c[1] * T[0]];
      var ang = Math.atan2(d[0] * B[0] + d[1] * B[1] + d[2] * B[2], d[0] * T[0] + d[1] * T[1] + d[2] * T[2]);
      var phase = spin[c1] * ang / 6.2832 + 1.9 * Math.pow(Math.min(rho, 2), 0.85) + off[c1];
      var ridge = sm(0.5, 0.93, 0.5 + 0.5 * Math.cos(6.2832 * phase)); ridge = Math.min(1, ridge * sm(1.0, 0.70, rho) + sm(0.11, 0.05, rho));
      return [ridge, Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(rho, 1), 2.4)))];
    };
    var shape = function (d, f) { var top = Math.acos(Math.max(-1, Math.min(1, d[1]))), dim = 1 - 0.20 * Math.exp(-Math.pow(top / 0.30, 2)), R = dim * (1 + f[1] * 0.060 + f[0] * 0.050); return [d[0] * R, d[1] * R * 0.96, d[2] * R]; };
    var dirOf = function (face, u, v) { var a = u * 2 - 1, b = v * 2 - 1, p = [[1, b, -a], [-1, b, a], [a, 1, -b], [a, -1, b], [a, b, 1], [-a, b, -1]][face], l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l]; };
    var V = (N + 1) * (N + 1) * 6, dir = new Float32Array(V * 3), sw = new Float32Array(V * 4), n1 = new Float32Array(V * 3), idx = V > 65535 ? new Uint32Array(N * N * 36) : new Uint16Array(N * N * 36), e = 1 / N * 0.5, q = 0, w = 0;
    for (var f = 0; f < 6; f++) for (var j = 0; j <= N; j++) for (var i2 = 0; i2 <= N; i2++) {
      var u = i2 / N, v = j / N, d = dirOf(f, u, v), fd = field(d), o = q * 3;
      dir[o] = d[0]; dir[o + 1] = d[1]; dir[o + 2] = d[2]; sw[q * 4] = fd[0]; sw[q * 4 + 1] = fd[1]; sw[q * 4 + 2] = u; sw[q * 4 + 3] = v;
      var du = dirOf(f, u + e, v), dv = dirOf(f, u, v + e), p0 = shape(d, fd), pu = shape(du, field(du)), pv = shape(dv, field(dv));   // the true shape's normal, from two nearby points
      var ax = pu[0] - p0[0], ay = pu[1] - p0[1], az = pu[2] - p0[2], bx = pv[0] - p0[0], by = pv[1] - p0[1], bz = pv[2] - p0[2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, nl = Math.hypot(nx, ny, nz) || 1;
      if (nx * d[0] + ny * d[1] + nz * d[2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
      n1[o] = nx / nl; n1[o + 1] = ny / nl; n1[o + 2] = nz / nl; q++;
    }
    for (var f2 = 0; f2 < 6; f2++) for (var j2 = 0; j2 < N; j2++) for (var i3 = 0; i3 < N; i3++) { var a0 = f2 * (N + 1) * (N + 1) + j2 * (N + 1) + i3, b0 = a0 + 1, c0 = a0 + N + 1, d0 = c0 + 1; idx[w++] = a0; idx[w++] = b0; idx[w++] = c0; idx[w++] = b0; idx[w++] = d0; idx[w++] = c0; }
    return { dir: dir, sw: sw, n1: n1, idx: idx };
  }
  makeStalk() {   // the curly stalk: a tube along a line that rises and then spirals in
    var pts = [], i, k, seg = 70, ring = 10;
    for (i = 0; i <= seg; i++) { var t = i / seg, x, y, z, r = 0.085 * (1 - 0.5 * t);
      if (t < 0.3) { var s = t / 0.3; x = 0.02 * s * 7; y = 0.80 + 0.46 * s; z = 0; }
      else { var s2 = (t - 0.3) / 0.7, a = Math.PI + s2 * Math.PI * 3.1, rr = 0.25 * (1 - 0.72 * s2); x = 0.14 + 0.25 + rr * Math.cos(a); y = 0.80 + 0.46 * 0.98 - rr * Math.sin(a) + 0.02; z = 0.10 * s2; }
      pts.push([x, y, z, r]); }
    var P = [], Nn = [], Cc = [], I = [];
    for (i = 0; i <= seg; i++) { var p = pts[i], a1 = pts[Math.min(seg, i + 1)], a0 = pts[Math.max(0, i - 1)], tx = a1[0] - a0[0], ty = a1[1] - a0[1], tz = a1[2] - a0[2], tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl;
      var ux = -ty, uy = tx, uz = 0, ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; var vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux;
      for (k = 0; k < ring; k++) { var an = k / ring * 6.2832, cx = Math.cos(an), sx = Math.sin(an), nx = ux * cx + vx * sx, ny = uy * cx + vy * sx, nz = uz * cx + vz * sx; P.push(p[0] + nx * p[3], p[1] + ny * p[3], p[2] + nz * p[3]); Nn.push(nx, ny, nz); Cc.push(i / seg, 0, 0); } }
    for (i = 0; i < seg; i++) for (k = 0; k < ring; k++) { var a = i * ring + k, b = i * ring + (k + 1) % ring, c = a + ring, d = b + ring; I.push(a, b, c, b, d, c); }
    return { p: new Float32Array(P), n: new Float32Array(Nn), c: new Float32Array(Cc), idx: new Uint16Array(I) };
  }
  makePuffs() {   // the cloud: a ring of soft spheres round the fruit's shoulders, each vertex remembers the centre of its sphere
    var rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(77), P = [], Nn = [], Cc = [], I = [], base = 0, la = 8, lo = 12;
    for (var b = 0; b < 52; b++) { var topRow = b >= 34, a = (topRow ? (b - 34) / 18 : b / 34) * 6.2832 + (rnd() - 0.5) * 0.25, rr = (topRow ? 0.90 : 1.0) + (rnd() - 0.5) * 0.12, cx = rr * Math.cos(a), cz = rr * Math.sin(a), cy = (topRow ? 0.60 : 0.40) + 0.07 * Math.sin(a * 3) + (rnd() - 0.5) * 0.10, r = topRow ? 0.13 + rnd() * 0.12 : 0.17 + rnd() * 0.20;
      for (var i = 0; i <= la; i++) for (var j = 0; j <= lo; j++) { var t = i / la * Math.PI, p = j / lo * 6.2832, nx = Math.sin(t) * Math.cos(p), ny = Math.cos(t), nz = Math.sin(t) * Math.sin(p); P.push(nx * r, ny * r * 0.82, nz * r); Nn.push(nx, ny, nz); Cc.push(cx, cy, cz); }
      for (var i2 = 0; i2 < la; i2++) for (var j2 = 0; j2 < lo; j2++) { var q = base + i2 * (lo + 1) + j2; I.push(q, q + 1, q + lo + 1, q + 1, q + lo + 2, q + lo + 1); }
      base += (la + 1) * (lo + 1); }
    return { p: new Float32Array(P), n: new Float32Array(Nn), c: new Float32Array(Cc), idx: new Uint16Array(I) };
  }
  // ---- small matrix kit
  m4mul(a, b) { var o = new Float32Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return o; }
  m4persp(fov, asp, n, f) { var t = 1 / Math.tan(fov / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; }
  m4look(e, c) { var zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], zl = Math.hypot(zx, zy, zz); zx /= zl; zy /= zl; zz /= zl; var xx = zz, xz = -zx, xl = Math.hypot(xx, xz) || 1; xx /= xl; xz /= xl; var yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
    return new Float32Array([xx, yx, zx, 0, 0, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]); }
  m4model(ry, rx, s, tx, ty, tz) { var cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx); return new Float32Array([cy * s, sx * sy * s, -cx * sy * s, 0, 0, cx * s, sx * s, 0, sy * s, -sx * cy * s, cx * cy * s, 0, tx, ty, tz, 1]); }
  // ---- one picture. S holds everything the timeline decided for this instant
  glFrame(S) {
    var gl = this.gl, W = this.gw, H = this.gh, self = this, asp = W / H;
    var eye = [S.shake[0] * 0.02, 0.55 + S.shake[1] * 0.02, S.dist], ctr = [0, 0.20, 0], VP = this.m4mul(this.m4persp(S.fov, asp, 0.5, 80), this.m4look(eye, ctr)); for (var sy = 0; sy < 4; sy++) VP[sy * 4 + 1] += (S.shiftY || 0) * VP[sy * 4 + 3];
    var M = this.m4model(S.rotY, S.rotX, S.scale, 0, S.lift, 0);
    // where the fruit's heart lands on the screen (0..1): the star sits there, the shockwave starts there
    var cx4 = [VP[4] * (S.lift + 0.1) + VP[12], VP[5] * (S.lift + 0.1) + VP[13], 0, VP[7] * (S.lift + 0.1) + VP[15]], scr = [cx4[0] / cx4[3] * 0.5 + 0.5, cx4[1] / cx4[3] * 0.5 + 0.5];
    var use = function (pr) { gl.useProgram(pr.p); return pr.u; };
    var attr = function (pr, name, b, n, stride, offs) { var l = gl.getAttribLocation(pr.p, name); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride || 0, offs || 0); };
    var quad = function (pr) { attr(pr, 'aP', self.bQuad, 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    var tex = function (u, unit, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, unit); };
    for (var i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
    // ---------- the scene
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fScene.f); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    var u = use(this.pBg); gl.uniform1f(u.uT, S.t); gl.uniform1f(u.uSun, S.sun); gl.uniform1f(u.uDark, S.dark); gl.uniform1f(u.uEnergy, S.energy); gl.uniform1f(u.uAsp, asp); gl.uniform2f(u.uC, scr[0], scr[1]); gl.uniform3fv(u.uColA, S.colA); gl.uniform3fv(u.uColB, S.colB); quad(this.pBg);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    u = use(this.pRing); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1f(u.uY, -1.18); gl.uniform1f(u.uS, 4.3); gl.uniform1f(u.uT, S.t); gl.uniform1f(u.uLit, S.lit); gl.uniform1f(u.uPulse, S.pulse); gl.uniform1f(u.uAll, S.allGold); gl.uniform1f(u.uFade, S.ringFade); gl.uniform3fv(u.uCols, S.ringCols); quad(this.pRing);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    if (S.fruit > 0) {
      u = use(this.pFruit); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uM, false, M); gl.uniform1f(u.uMorph, S.morph); gl.uniform1f(u.uTake, S.take); gl.uniform1f(u.uT, S.t); gl.uniform1f(u.uSq0, 0.93); gl.uniform1f(u.uSq1, 0.96);
      gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uVein, S.vein); gl.uniform3fv(u.uRim, S.rim); gl.uniform1f(u.uHot, S.hot); gl.uniform1f(u.uSil, S.sil); gl.uniform1f(u.uGlow, S.glow);
      attr(this.pFruit, 'aDir', this.bDir, 3); attr(this.pFruit, 'aSw', this.bSw, 4); attr(this.pFruit, 'aN1', this.bN1, 3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bIdx); gl.drawElements(gl.TRIANGLES, this.fruitN, this.fruitT, 0);
      for (var k = 0; k < 8; k++) gl.disableVertexAttribArray(k);
      u = use(this.pPuff);                                               // the stalk uses the soft shader too, tinted
      gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uM, false, M); gl.uniform1f(u.uGrow, 1); gl.uniform1f(u.uT, 0); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uTint, S.morph > 0.5 ? [1.0, 0.6, 0.1] : [0.2, 0.14, 0.06]); gl.uniform3fv(u.uBase, S.morph > 0.5 ? [1.0, 0.70, 0.18] : [0.34, 0.24, 0.12]); gl.uniform1f(u.uSil, S.sil);
      attr(this.pPuff, 'aP', this.bStP, 3); attr(this.pPuff, 'aN', this.bStN, 3); var lc = gl.getAttribLocation(this.pPuff.p, 'aC'); if (lc >= 0) { gl.disableVertexAttribArray(lc); gl.vertexAttrib3f(lc, 0, 0, 0); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bStI); gl.drawElements(gl.TRIANGLES, this.stalkN, gl.UNSIGNED_SHORT, 0);
      if (S.cloud > 0.01) { gl.uniform1f(u.uGrow, S.cloud); gl.uniform1f(u.uT, S.t); gl.uniform3fv(u.uTint, [1.0, 0.80, 0.50]); gl.uniform3fv(u.uBase, [1, 1, 1]); gl.uniform1f(u.uSil, S.sil);
        attr(this.pPuff, 'aP', this.bPfP, 3); attr(this.pPuff, 'aN', this.bPfN, 3); attr(this.pPuff, 'aC', this.bPfC, 3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bPfI); gl.drawElements(gl.TRIANGLES, this.puffN, gl.UNSIGNED_SHORT, 0); }
      for (var k2 = 0; k2 < 8; k2++) gl.disableVertexAttribArray(k2);
    }
    if (S.orb && S.orb.length) {                                         // a roll of several: the small ones circling the dial
      var Ms = S.orb.map(function (o) { return self.m4model(o.ry, 0.12, o.s, o.x, o.y, o.z); });
      u = use(this.pFruit); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1f(u.uMorph, 0); gl.uniform1f(u.uT, S.t); gl.uniform1f(u.uSq0, 0.93); gl.uniform1f(u.uSq1, 0.96); gl.uniform3fv(u.uEye, eye); gl.uniform1f(u.uSil, 0);
      attr(this.pFruit, 'aDir', this.sDir, 3); attr(this.pFruit, 'aSw', this.sSw, 4); attr(this.pFruit, 'aN1', this.sN1, 3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.sIdx);
      for (var oi = 0; oi < Ms.length; oi++) { var ob = S.orb[oi]; gl.uniformMatrix4fv(u.uM, false, Ms[oi]); gl.uniform1f(u.uTake, ob.take); gl.uniform3fv(u.uVein, ob.col); gl.uniform3fv(u.uRim, ob.col); gl.uniform1f(u.uHot, ob.hot); gl.uniform1f(u.uGlow, ob.glow); gl.drawElements(gl.TRIANGLES, this.sFruitN, this.sFruitT, 0); }
      for (var k3 = 0; k3 < 8; k3++) gl.disableVertexAttribArray(k3);
      u = use(this.pPuff); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1f(u.uGrow, 1); gl.uniform1f(u.uT, 0); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uTint, [0.2, 0.14, 0.06]); gl.uniform3fv(u.uBase, [0.34, 0.24, 0.12]); gl.uniform1f(u.uSil, 0);
      attr(this.pPuff, 'aP', this.bStP, 3); attr(this.pPuff, 'aN', this.bStN, 3); var lc2 = gl.getAttribLocation(this.pPuff.p, 'aC'); if (lc2 >= 0) { gl.disableVertexAttribArray(lc2); gl.vertexAttrib3f(lc2, 0, 0, 0); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bStI);
      for (var oj = 0; oj < Ms.length; oj++) { gl.uniformMatrix4fv(u.uM, false, Ms[oj]); gl.drawElements(gl.TRIANGLES, this.stalkN, gl.UNSIGNED_SHORT, 0); }
      for (var k4 = 0; k4 < 8; k4++) gl.disableVertexAttribArray(k4);
    }
    // sparks
    var n = Math.min(this.MAXP, this.gp ? this.gp.length : 0);
    if (n > 0) { var A = this.pArr; for (var j = 0; j < n; j++) { var p = this.gp[j], f = 1 - p.l / p.m, o = j * 8; A[o] = p.x; A[o + 1] = p.y; A[o + 2] = p.z; A[o + 3] = p.s * (0.4 + 0.6 * f); A[o + 4] = p.c[0]; A[o + 5] = p.c[1]; A[o + 6] = p.c[2]; A[o + 7] = Math.min(1, f * 2) * Math.min(1, p.l * 12) * p.a; }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); u = use(this.pPart); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1f(u.uPx, H * 0.9);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bPart); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A.subarray(0, n * 8)); attr(this.pPart, 'aP', this.bPart, 4, 32, 0); attr(this.pPart, 'aC', this.bPart, 4, 32, 16); gl.drawArrays(gl.POINTS, 0, n); gl.depthMask(true); for (var k3 = 0; k3 < 8; k3++) gl.disableVertexAttribArray(k3); }
    // ---------- light that spills
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    var pass = function (pr, dst, set) { gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null); gl.viewport(0, 0, dst ? dst.w : W, dst ? dst.h : H); var uu = use(pr); set(uu); quad(pr); };
    pass(this.pBright, this.fA, function (uu) { tex(uu.uTex, 0, self.fScene.t); gl.uniform1f(uu.uTh, 0.78); });
    pass(this.pShaft, this.fS, function (uu) { tex(uu.uTex, 0, self.fA.t); gl.uniform2f(uu.uC, scr[0], scr[1]); gl.uniform1f(uu.uDen, 0.9); });
    pass(this.pBlur, this.fB, function (uu) { tex(uu.uTex, 0, self.fA.t); gl.uniform2f(uu.uD, 2 / W, 0); });
    pass(this.pBlur, this.fA, function (uu) { tex(uu.uTex, 0, self.fB.t); gl.uniform2f(uu.uD, 0, 2 / H); });
    pass(this.pBlur, this.fC, function (uu) { tex(uu.uTex, 0, self.fA.t); gl.uniform2f(uu.uD, 4 / W, 0); });
    pass(this.pBlur, this.fD, function (uu) { tex(uu.uTex, 0, self.fC.t); gl.uniform2f(uu.uD, 0, 4 / H); });
    pass(this.pBlur, this.fC, function (uu) { tex(uu.uTex, 0, self.fD.t); gl.uniform2f(uu.uD, 8 / W, 0); });
    pass(this.pBlur, this.fD, function (uu) { tex(uu.uTex, 0, self.fC.t); gl.uniform2f(uu.uD, 0, 8 / H); });
    // ---------- the picture the player sees
    pass(this.pOut, null, function (uu) { tex(uu.uScene, 0, self.fScene.t); tex(uu.uBloom, 1, self.fD.t); tex(uu.uShaft, 2, self.fS.t); gl.uniform2f(uu.uC, scr[0], scr[1]); gl.uniform1f(uu.uWave, S.wave); gl.uniform1f(uu.uWaveA, S.waveA); gl.uniform1f(uu.uAb, S.ab); gl.uniform1f(uu.uFlash, S.flash); gl.uniform1f(uu.uT, S.t);
      gl.uniform1f(uu.uBloomK, S.bloom); gl.uniform1f(uu.uShaftK, S.shaft); gl.uniform1f(uu.uImpact, S.impact); gl.uniform1f(uu.uAsp, asp); gl.uniform1f(uu.uBars, S.bars); gl.uniform1f(uu.uVig, S.vig); });
  }
