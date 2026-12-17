  // =====================================================================================================
  // THE FISHING STAGE (methods of the board's Component class; build.py pastes this file into it)
  // The sunset-pier painting with living water: the sea shimmers, rings spread from the float and bend the picture,
  // a shadow comes up under the surface (its size, shape and glow say what is biting), drops fly, then one pass
  // for glow and flash. Board pixels, x right, y down. In Roblox: the painting as an image; rings, shadow and
  // drops as UI images and tweens; the bending of the water is the one thing that needs an EditableImage or is left out.
  // =====================================================================================================
  glInit(cv) {
    var gl = cv.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true });
    if (!gl) { this.glErr = 'no webgl'; return false; }
    this.gl = gl; this.gw = cv.width; this.gh = cv.height; var self = this;
    var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) self.glErr = (self.glErr || '') + ' | ' + gl.getShaderInfoLog(s) + ' @@ ' + src.slice(0, 50); return s; };
    var prog = function (vs, fs) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision highp float;' + fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) self.glErr = (self.glErr || '') + ' | link ' + gl.getProgramInfoLog(p); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (var i = 0; i < n; i++) { var nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); } return { p: p, u: u }; };
    var buf = function (d, target) { var b = gl.createBuffer(), tg = target || gl.ARRAY_BUFFER; gl.bindBuffer(tg, b); gl.bufferData(tg, d, gl.STATIC_DRAW); return b; };
    var fbo = function (w, h, depth) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      if (depth) { var r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); } return { f: f, t: t, w: w, h: h }; };
    var Q = 'attribute vec2 aP;varying vec2 vUv;void main(){vUv=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}';
    // the painting with its water alive. uFl: the float. uRip: two rings (age, age, strength, strength). uSh: the shadow under the surface (x, y, size, how dark); uShBox: a box shape; uShCol: its glow
    this.pImg = prog(Q, 'uniform sampler2D uTex;uniform float uDim,uT,uAsp,uShBox;uniform vec2 uFl;uniform vec4 uRip,uSh;uniform vec3 uShCol;varying vec2 vUv;' +
      'void main(){vec2 uv=vec2(vUv.x,1.-vUv.y);float water=smoothstep(.605,.64,uv.y);uv.x+=sin(uv.y*150.+uT*1.7)*.0010*water;' +
      'vec2 d=(uv-uFl)*vec2(uAsp,2.3);float r=length(d);vec2 n=d/(r+1e-4);float w=(sin(r*95.-uRip.x*10.)*exp(-uRip.x*1.1)*uRip.z+sin(r*95.-uRip.y*10.)*exp(-uRip.y*1.1)*uRip.w)*exp(-r*7.)*water;uv+=n*w*.004;' +
      'vec3 c=texture2D(uTex,uv).rgb*uDim;c+=vec3(1.,.95,.8)*max(w,0.)*.22;' +
      'vec2 sd=(uv-uSh.xy)*vec2(uAsp,2.3);float sl=mix(length(sd),max(abs(sd.x),abs(sd.y))*1.15,uShBox);float body=(1.-smoothstep(uSh.z*.55,uSh.z,sl))*uSh.w*water;' +
      'c*=1.-.72*body;c+=uShCol*(1.-smoothstep(0.,uSh.z*1.9,sl))*.40*uSh.w*water;gl_FragColor=vec4(c,1.);}');
    // soft shapes: 0 glow, 1 ring, 3 four-point star
    this.pFx = prog('attribute vec2 aP;uniform vec2 uC,uS;uniform float uRot;varying vec2 vP;void main(){vP=aP;float c=cos(uRot),s=sin(uRot);gl_Position=vec4(uC+vec2(aP.x*c-aP.y*s,aP.x*s+aP.y*c)*uS,0.,1.);}',
      'uniform vec3 uCol;uniform float uKind,uA,uK;varying vec2 vP;void main(){float r=length(vP),a=0.;if(uKind<.5)a=pow(max(0.,1.-r),2.2);else if(uKind<1.5)a=(1.-smoothstep(0.,.10,abs(r-uK)))*(1.-smoothstep(.9,1.,r));' +
      'else a=pow(max(0.,1.-abs(vP.x)),10.)*(1.-smoothstep(0.,.10,abs(vP.y)))+pow(max(0.,1.-abs(vP.y)),10.)*(1.-smoothstep(0.,.10,abs(vP.x)))+pow(max(0.,1.-r*2.2),2.);gl_FragColor=vec4(uCol*a*uA,1.);}');
    this.pPart = prog('attribute vec4 aA,aB;uniform mat4 uO;varying vec4 vC;void main(){vC=aB;gl_Position=uO*vec4(aA.xy,300.,1.);gl_PointSize=aA.w;}', 'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC.rgb*vC.a*pow(max(0.,1.-d),1.5),1.);}');
    this.pBright = prog(Q, 'uniform sampler2D uTex;varying vec2 vUv;void main(){vec3 c=texture2D(uTex,vUv).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.78,1.,l),1.);}');
    this.pBlur = prog(Q, 'uniform sampler2D uTex;uniform vec2 uDir;varying vec2 vUv;void main(){vec3 c=texture2D(uTex,vUv).rgb*.227;c+=(texture2D(uTex,vUv+uDir*1.385).rgb+texture2D(uTex,vUv-uDir*1.385).rgb)*.316;c+=(texture2D(uTex,vUv+uDir*3.231).rgb+texture2D(uTex,vUv-uDir*3.231).rgb)*.070;gl_FragColor=vec4(c,1.);}');
    this.pOut = prog(Q, 'uniform sampler2D uScene,uBloom;uniform vec2 uFocus,uShake,uShC;uniform vec3 uFlashCol;uniform float uZoom,uFlash,uVig,uShR,uShA,uBl,uAsp;varying vec2 vUv;' +
      'void main(){vec2 uv=(vUv-uFocus)/uZoom+uFocus+uShake;vec2 d=uv-uShC;d.x*=uAsp;float r=length(d);uv+=normalize(d+1e-5)*uShA*(1.-smoothstep(0.,.09,abs(r-uShR)))*.04*vec2(1./uAsp,1.);' +
      'vec3 col=texture2D(uScene,uv).rgb+texture2D(uBloom,uv).rgb*uBl;col*=1.-uVig*smoothstep(.45,1.,length((vUv-.5)*vec2(1.1,1.)));gl_FragColor=vec4(mix(col,uFlashCol,uFlash),1.);}');
    this.bQuad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    this.MAXP = 900; this.pArr = new Float32Array(this.MAXP * 8); this.bPart = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bPart); gl.bufferData(gl.ARRAY_BUFFER, this.pArr, gl.DYNAMIC_DRAW);
    this.fScene = fbo(this.gw, this.gh, true); this.fA = fbo(this.gw >> 1, this.gh >> 1); this.fB = fbo(this.gw >> 1, this.gh >> 1);
    this.tBg = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tBg); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([8, 12, 30, 255]));
    if (typeof Image !== 'undefined') { var im = new Image(); im.onload = function () { gl.bindTexture(gl.TEXTURE_2D, self.tBg); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }; im.src = this.A.pier; }
    this.O = new Float32Array([2 / 1280, 0, 0, 0, 0, -2 / 720, 0, 0, 0, 0, -1 / 400, 0, -1, 1, 0, 1]);      // board pixels to the screen; a bigger z is nearer
    return !this.glErr;
  }
  mm() { var a = arguments[0]; for (var n = 1; n < arguments.length; n++) { var b = arguments[n], o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; a = o; } return a; }
  mT(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); }
  mS(x, y, z) { return new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]); }
  mRx(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
  mRy(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
  mRz(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  glFrame(S) {
    var gl = this.gl, W = this.gw, H = this.gh, self = this, asp = W / H, u;
    var use = function (pr) { gl.useProgram(pr.p); return pr.u; };
    var attr = function (pr, name, b, n, stride, offs) { var l = gl.getAttribLocation(pr.p, name); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride || 0, offs || 0); };
    var quad = function (pr) { attr(pr, 'aP', self.bQuad, 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    var tex = function (loc, unit, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); };
    for (var i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fScene.f); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    u = use(this.pImg); tex(u.uTex, 0, this.tBg); gl.uniform1f(u.uDim, S.dim); gl.uniform1f(u.uT, S.t); gl.uniform1f(u.uAsp, asp); gl.uniform2f(u.uFl, S.fl[0] / 1280, S.fl[1] / 720); gl.uniform4fv(u.uRip, S.rip); gl.uniform4f(u.uSh, S.sh[0] / 1280, S.sh[1] / 720, S.sh[2], S.sh[3]); gl.uniform3fv(u.uShCol, S.shCol); gl.uniform1f(u.uShBox, S.shBox); quad(this.pImg);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    if (S.fx.length) { u = use(this.pFx); for (var x = 0; x < S.fx.length; x++) { var e = S.fx[x]; gl.uniform2f(u.uC, e.x / 640 - 1, 1 - e.y / 360); gl.uniform2f(u.uS, e.s / 640, e.s / 360); gl.uniform1f(u.uRot, e.rot || 0); gl.uniform3fv(u.uCol, e.col); gl.uniform1f(u.uKind, e.kind); gl.uniform1f(u.uA, e.a); gl.uniform1f(u.uK, e.k || 0); quad(this.pFx); } }
    var n = Math.min(this.MAXP, this.gp ? this.gp.length : 0);
    if (n > 0) { var A = this.pArr; for (var j = 0; j < n; j++) { var p = this.gp[j], fl = 1 - p.l / p.m, o = j * 8; A[o] = p.x; A[o + 1] = p.y; A[o + 2] = 0; A[o + 3] = p.s * (0.4 + 0.6 * fl); A[o + 4] = p.c[0]; A[o + 5] = p.c[1]; A[o + 6] = p.c[2]; A[o + 7] = Math.min(1, fl * 2) * p.a; }
      u = use(this.pPart); gl.uniformMatrix4fv(u.uO, false, this.O); gl.bindBuffer(gl.ARRAY_BUFFER, this.bPart); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A.subarray(0, n * 8));
      attr(this.pPart, 'aA', this.bPart, 4, 32, 0); attr(this.pPart, 'aB', this.bPart, 4, 32, 16); gl.drawArrays(gl.POINTS, 0, n); for (var k3 = 0; k3 < 8; k3++) gl.disableVertexAttribArray(k3); }
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fA.f); gl.viewport(0, 0, this.fA.w, this.fA.h); u = use(this.pBright); tex(u.uTex, 0, this.fScene.t); quad(this.pBright);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fB.f); u = use(this.pBlur); tex(u.uTex, 0, this.fA.t); gl.uniform2f(u.uDir, 2 / this.fA.w, 0); quad(this.pBlur);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fA.f); tex(u.uTex, 0, this.fB.t); gl.uniform2f(u.uDir, 0, 2 / this.fA.h); quad(this.pBlur);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); u = use(this.pOut); tex(u.uScene, 0, this.fScene.t); tex(u.uBloom, 1, this.fA.t);
    gl.uniform2f(u.uFocus, S.focus[0] / 1280, 1 - S.focus[1] / 720); gl.uniform2f(u.uShake, S.shake[0] / 1280, S.shake[1] / 720); gl.uniform2f(u.uShC, S.shock[0] / 1280, 1 - S.shock[1] / 720); gl.uniform3fv(u.uFlashCol, S.flashCol);
    gl.uniform1f(u.uZoom, S.zoom); gl.uniform1f(u.uFlash, S.flash); gl.uniform1f(u.uVig, S.vig); gl.uniform1f(u.uShR, S.shock[2]); gl.uniform1f(u.uShA, S.shock[3]); gl.uniform1f(u.uBl, S.bloom); gl.uniform1f(u.uAsp, asp);
    quad(this.pOut);
  }
