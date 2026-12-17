  // =====================================================================================================
  // THE CREW QUARTERS STAGE (methods of the board's Component class; build.py pastes this file into it)
  // The painted cabin with the crew standing in it. Each figure is a render drawn live and RE-LIT for this room:
  // darkened to the cabin's night, warmed by the lanterns, with a rim of lantern light on the side that faces
  // them and a shadow on the floor, so it stands in the painting instead of lying on top of it. Board pixels.
  // In Roblox: the painting as an image, each crew member as a ViewportFrame rig (or an image with a tint and a
  // second rim-light image), the shadows and glows as UI images.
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
    this.pImg = prog(Q, 'uniform sampler2D uTex;uniform float uDim,uT;uniform vec3 uP1,uP2;varying vec2 vUv;void main(){vec2 uv=vec2(vUv.x,1.-vUv.y),p=uv*vec2(1280.,720.);float m=max(1.-smoothstep(uP1.z-9.,uP1.z,length(p-uP1.xy)),1.-smoothstep(uP2.z-9.,uP2.z,length(p-uP2.xy)));uv+=m*vec2(sin(uT*.6)*.0025,sin(uT*.85)*.0075+sin(p.x*.3+uT*2.2)*.0012);gl_FragColor=vec4(texture2D(uTex,uv).rgb*uDim,1.);}');
    // one crew member. uR: middle and size in pixels. uUV: its cell of the sheet. uTint: the room's light on it. uRimCol: lantern light on the edge that faces it. uSil: 1 = not recruited yet, a dark shape
    this.pSpr = prog('attribute vec2 aP;uniform mat4 uO;uniform vec4 uR,uUV;uniform float uRot;varying vec2 vT;void main(){vT=uUV.xy+(aP*.5+.5)*uUV.zw;vec2 q=aP*uR.zw*.5;float c=cos(uRot),s=sin(uRot);gl_Position=uO*vec4(uR.xy+vec2(q.x*c-q.y*s,q.x*s+q.y*c),0.,1.);}',
      'uniform sampler2D uTex;uniform vec3 uTint,uRimCol,uSilCol;uniform float uA,uSil,uLit;uniform vec2 uPx;varying vec2 vT;void main(){vec4 t=texture2D(uTex,vT);float a=t.a;' +
      'float rim=clamp(a-texture2D(uTex,vT+vec2(-uPx.x*5.,-uPx.y*2.5)).a,0.,1.);vec3 c=t.rgb*uTint+uRimCol*rim*.85;c=mix(c,uSilCol*(.7+.9*dot(t.rgb,vec3(.33)))+uRimCol*rim*.55,uSil);c+=uLit*vec3(.30,.22,.10);gl_FragColor=vec4(c*a*uA,a*uA);}');
    this.pShad = prog('attribute vec2 aP;uniform vec2 uC,uS;varying vec2 vP;void main(){vP=aP;gl_Position=vec4(uC+aP*uS,0.,1.);}', 'uniform float uA;varying vec2 vP;void main(){gl_FragColor=vec4(0.,0.,0.,uA*(1.-smoothstep(.25,1.,length(vP))));}');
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
    if (typeof Image !== 'undefined') { var im = new Image(); im.onload = function () { gl.bindTexture(gl.TEXTURE_2D, self.tBg); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }; im.src = this.A.cabin; }
    this.tCrew = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tCrew); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    if (typeof Image !== 'undefined') { var ic = new Image(); ic.onload = function () { gl.bindTexture(gl.TEXTURE_2D, self.tCrew); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ic); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }; ic.src = this.A.crew; }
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
    u = use(this.pImg); tex(u.uTex, 0, this.tBg); gl.uniform1f(u.uDim, S.dim); gl.uniform1f(u.uT, S.t); gl.uniform3fv(u.uP1, S.port[0]); gl.uniform3fv(u.uP2, S.port[1]); quad(this.pImg);
    // the crew: a shadow under each, then the figures from the back of the room to the front
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); u = use(this.pShad);
    for (var h = 0; h < S.crew.length; h++) { var sh = S.crew[h]; if (sh.a <= 0.01) continue; gl.uniform2f(u.uC, sh.x / 640 - 1, 1 - (sh.y - 3) / 360); gl.uniform2f(u.uS, sh.w * 0.46 / 640, sh.w * 0.11 / 360); gl.uniform1f(u.uA, 0.55 * sh.a); quad(this.pShad); }
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = use(this.pSpr); gl.uniformMatrix4fv(u.uO, false, this.O); tex(u.uTex, 0, this.tCrew); gl.uniform2f(u.uPx, 1 / 1280, 1 / 768);
    for (var k = 0; k < S.crew.length; k++) { var c = S.crew[k]; if (c.a <= 0.01) continue; gl.uniform4f(u.uR, c.x, c.y - c.h / 2, c.w, c.h); gl.uniform4f(u.uUV, (c.i % 5) * 0.2, (c.i >> 2 > 0 && c.i >= 5 ? 0.5 : 0), 0.2, 0.5); gl.uniform1f(u.uRot, c.rot); gl.uniform3fv(u.uTint, c.tint); gl.uniform3fv(u.uRimCol, c.rim); gl.uniform1f(u.uA, c.a); gl.uniform1f(u.uSil, c.sil); gl.uniform3fv(u.uSilCol, c.silCol); gl.uniform1f(u.uLit, c.lit); quad(this.pSpr); }
    gl.disable(gl.BLEND);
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
