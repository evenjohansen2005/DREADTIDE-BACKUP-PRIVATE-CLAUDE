  // =====================================================================================================
  // THE FIGHT STAGE (methods of the board's Component class; build.py pastes this file into it)
  // A painted ship deck with live 3D fighters standing on it: jointed block figures in the Roblox shape, lit to
  // match the painting, a ground shadow each, sparks and hit shapes, then one pass that is the camera (zoom,
  // roll, shake, shockwave, colour split, flash). In Roblox: a ViewportFrame holding the player's own avatar
  // and the enemy rig with a tweened camera, the painting as an image behind it, the effects as UI on top.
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
    // the painting
    this.pImg = prog(Q, 'uniform sampler2D uTex;uniform float uDim;varying vec2 vUv;void main(){gl_FragColor=vec4(texture2D(uTex,vec2(vUv.x,1.-vUv.y)).rgb*uDim,1.);}');
    // one block of a fighter: stepped light from the painting's sun, a darker seam at the edges, a drawn face on the front of a head, a rim of sky light, a white flash when hit
    this.pBox = prog('attribute vec3 aP,aN;attribute vec2 aUv;uniform mat4 uVP,uM;varying vec3 vN,vNm,vW;varying vec2 vUv;void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=normalize((uM*vec4(aN,0.)).xyz);vNm=aN;vUv=aUv;gl_Position=uVP*w;}',
      'uniform vec3 uCol,uEye,uRim;uniform float uFlash,uFace,uAlpha;varying vec3 vN,vNm,vW;varying vec2 vUv;' +
      'void main(){vec3 N=normalize(vN),L=normalize(vec3(-.55,.75,.35)),V=normalize(uEye-vW);float d=dot(N,L),lit=smoothstep(-.1,.25,d)*.55+smoothstep(.45,.75,d)*.25;' +
      'vec3 c=uCol*(vec3(.50,.56,.70)+lit*vec3(1.05,.95,.80));float e=min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y));c*=.84+.16*smoothstep(0.,.07,e);' +
      'if(uFace>.5&&vNm.z>.5){vec2 p=vUv;float qx=p.x<.5?p.x:1.-p.x;if(uFace>2.5&&p.y<.34)c=mix(c,vec3(.34,.36,.42),.92);' +
      'float eyes=1.-smoothstep(.060,.082,length((vec2(qx,p.y)-vec2(.30,.56))*vec2(1.,.78)));float brow=0.;if(uFace>1.5)brow=(1.-smoothstep(.024,.042,abs(p.y-(.80-(qx-.16)*.46))))*step(.15,qx)*step(qx,.46);' +
      'float mouth=(1.-smoothstep(.020,.036,abs(p.y-(uFace>1.5?.27:.29)+(uFace>1.5?0.:(qx-.5)*(qx-.5)*1.6))))*step(.36,qx);c=mix(c,vec3(.07,.05,.07),max(eyes,max(brow,mouth)));}' +
      'float rim=pow(1.-max(dot(N,V),0.),3.);c+=uRim*rim*.38;c=mix(c,vec3(1.),uFlash);gl_FragColor=vec4(c,uAlpha);}');
    // the shadow a fighter throws on the deck
    this.pShadow = prog('attribute vec2 aP;uniform mat4 uVP;uniform vec3 uC;uniform float uR;varying vec2 vP;void main(){vP=aP;gl_Position=uVP*vec4(uC.x+aP.x*uR,.02,uC.z+aP.y*uR*.62,1.);}', 'uniform float uA;varying vec2 vP;void main(){gl_FragColor=vec4(0.,0.,0.,uA*smoothstep(1.,.2,length(vP)));}');
    // hit shapes, drawn flat on the screen where a point of the scene lands: 0 glow, 1 ring, 2 slash arc, 3 four-point star, 4 speed lines
    this.pFx = prog('attribute vec2 aP;uniform vec2 uC,uS;uniform float uRot;varying vec2 vP;void main(){vP=aP;float c=cos(uRot),s=sin(uRot);gl_Position=vec4(uC+vec2(aP.x*c-aP.y*s,aP.x*s+aP.y*c)*uS,0.,1.);}',
      'uniform vec3 uCol;uniform float uKind,uA,uK;varying vec2 vP;void main(){float r=length(vP),an=atan(vP.y,vP.x),a=0.;' +
      'if(uKind<.5)a=pow(max(0.,1.-r),2.2);else if(uKind<1.5)a=smoothstep(.10,0.,abs(r-uK))*smoothstep(1.,.9,r);' +
      'else if(uKind<2.5){float th=.17*cos(clamp(an,-1.25,1.25)/1.25*1.5708);a=smoothstep(th,th*.25,abs(r-.70))*step(abs(an),1.25)*smoothstep(-2.45+2.5*uK,-1.25+2.5*uK,an)*step(an,-1.20+2.5*uK);}' +
      'else if(uKind<3.5)a=pow(max(0.,1.-abs(vP.x)),10.)*smoothstep(.10,0.,abs(vP.y))+pow(max(0.,1.-abs(vP.y)),10.)*smoothstep(.10,0.,abs(vP.x))+pow(max(0.,1.-r*2.2),2.);' +
      'else a=pow(abs(sin(an*17.+uK*2.)),14.)*smoothstep(.22,.62,r)*smoothstep(1.,.78,r);gl_FragColor=vec4(uCol*a*uA,1.);}');
    this.pPart = prog('attribute vec4 aA,aB;uniform mat4 uVP;uniform float uPx;varying vec4 vC;void main(){vC=aB;gl_Position=uVP*vec4(aA.xyz,1.);gl_PointSize=aA.w*uPx/gl_Position.w;}', 'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC.rgb*vC.a*pow(max(0.,1.-d),1.5),1.);}');
    this.pBright = prog(Q, 'uniform sampler2D uTex;varying vec2 vUv;void main(){vec3 c=texture2D(uTex,vUv).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.80,1.,l),1.);}');
    this.pBlur = prog(Q, 'uniform sampler2D uTex;uniform vec2 uDir;varying vec2 vUv;void main(){vec3 c=texture2D(uTex,vUv).rgb*.227;c+=(texture2D(uTex,vUv+uDir*1.385).rgb+texture2D(uTex,vUv-uDir*1.385).rgb)*.316;c+=(texture2D(uTex,vUv+uDir*3.231).rgb+texture2D(uTex,vUv-uDir*3.231).rgb)*.070;gl_FragColor=vec4(c,1.);}');
    // the camera: everything above was drawn once from a fixed place; this pass zooms on a point, rolls with the sea, shakes, bends with a shockwave and flashes
    this.pOut = prog(Q, 'uniform sampler2D uScene,uBloom;uniform vec2 uFocus,uShake,uShC;uniform vec3 uFlashCol;uniform float uZoom,uRoll,uFlash,uVig,uShR,uShA,uAb,uSat,uBl,uAsp,uImpact;varying vec2 vUv;' +
      'void main(){vec2 p=vUv-uFocus;p.x*=uAsp;float c=cos(uRoll),s=sin(uRoll);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c)/uZoom;p.x/=uAsp;vec2 uv=p+uFocus+uShake;' +
      'vec2 d=uv-uShC;d.x*=uAsp;float r=length(d);uv+=normalize(d+1e-5)*uShA*smoothstep(.09,0.,abs(r-uShR))*.05*vec2(1./uAsp,1.);vec2 dir=(uv-.5)*uAb*.012;' +
      'vec3 col=vec3(texture2D(uScene,uv+dir).r,texture2D(uScene,uv).g,texture2D(uScene,uv-dir).b)+texture2D(uBloom,uv).rgb*uBl;float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,uSat);' +
      'if(uImpact>.5){float k=step(.45,l);col=uImpact>1.5?vec3(1.-k):vec3(k);}col*=1.-uVig*smoothstep(.35,.95,length((vUv-.5)*vec2(1.1,1.)));gl_FragColor=vec4(mix(col,uFlashCol,uFlash),1.);}');
    this.bQuad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    // a unit block: 24 corners with the way each side faces and a 0..1 square on each side (the +Z side is the front: a head's face is drawn there)
    var P = [], F = [[0, 0, 1, 1, 0, 0, 0, 1, 0], [0, 0, -1, -1, 0, 0, 0, 1, 0], [1, 0, 0, 0, 0, -1, 0, 1, 0], [-1, 0, 0, 0, 0, 1, 0, 1, 0], [0, 1, 0, 1, 0, 0, 0, 0, -1], [0, -1, 0, 1, 0, 0, 0, 0, 1]], I = [];
    for (var f = 0; f < 6; f++) { var n = F[f]; for (var v = 0; v < 4; v++) { var a = v % 2 ? 0.5 : -0.5, b = v > 1 ? 0.5 : -0.5; P.push(n[0] * 0.5 + n[3] * a + n[6] * b, n[1] * 0.5 + n[4] * a + n[7] * b, n[2] * 0.5 + n[5] * a + n[8] * b, n[0], n[1], n[2], a + 0.5, b + 0.5); } I.push(f * 4, f * 4 + 1, f * 4 + 2, f * 4 + 2, f * 4 + 1, f * 4 + 3); }
    this.bBox = buf(new Float32Array(P)); this.bBoxI = buf(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER);
    this.MAXP = 1400; this.pArr = new Float32Array(this.MAXP * 8); this.bPart = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bPart); gl.bufferData(gl.ARRAY_BUFFER, this.pArr, gl.DYNAMIC_DRAW);
    this.fScene = fbo(this.gw, this.gh, true); this.fA = fbo(this.gw >> 1, this.gh >> 1); this.fB = fbo(this.gw >> 1, this.gh >> 1);
    // the painting arrives a moment after the page: until then a plain dusk colour stands in
    this.tDeck = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tDeck); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([40, 70, 120, 255]));
    if (typeof Image !== 'undefined') { var im = new Image(); im.onload = function () { gl.bindTexture(gl.TEXTURE_2D, self.tDeck); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); self.deckOk = true; }; im.src = this.A.deck; }
    this.VP = this.mm(this.mPersp(0.8727, this.gw / this.gh, 0.1, 100), this.mT(0, -1.6, 0));      // eyes 1.6 above the deck, looking level down -Z: the painting's horizon is at half height
    return !this.glErr;
  }
  mm() { var a = arguments[0]; for (var n = 1; n < arguments.length; n++) { var b = arguments[n], o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; a = o; } return a; }
  mT(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); }
  mS(x, y, z) { return new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]); }
  mRx(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
  mRy(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
  mRz(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  mPersp(fov, asp, n, f) { var t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); }
  // where a point of the scene lands: [x, y] in board pixels and its depth (works without WebGL: the labels use it)
  proj(x, y, z) { var t = 1 / Math.tan(0.8727 / 2), w = -z; return [640 + (x * t / (1280 / 720)) / w * 640, 360 - ((y - 1.6) * t) / w * 360, w]; }
  // one fighter as blocks. pose: arms and legs swing forward with a positive angle (aL aR lL lR), arms lift sideways (rL rR), the body leans forward (lean), turns (twist), the head nods (head)
  rig(F, out) {
    var p = F.pose, L = F.look, R = this.mm(this.mT(F.x, F.y, F.z), this.mRy(F.yaw), this.mRz(F.roll || 0), this.mRx(F.pitch || 0), this.mS(F.s, F.s * (F.sq || 1), F.s));
    var torso = this.mm(R, this.mT(0, 0.8, 0), this.mRx(-p.lean), this.mRy(p.twist)), head = this.mm(torso, this.mT(0, 0.8, 0), this.mRx(-p.head));
    var fr = { torso: torso, head: head, armL: this.mm(torso, this.mT(-0.62, 0.74, 0), this.mRx(-p.aL), this.mRz(-p.rL)), armR: this.mm(torso, this.mT(0.62, 0.74, 0), this.mRx(-p.aR), this.mRz(p.rR)), legL: this.mm(R, this.mT(-0.23, 0.8, 0), this.mRx(-p.lL)), legR: this.mm(R, this.mT(0.23, 0.8, 0), this.mRx(-p.lR)) };
    var base = [['torso', 0, 0.4, 0, 0.9, 0.8, 0.46, L.shirt], ['head', 0, 0.36, 0, 0.7, 0.66, 0.66, L.skin, L.face], ['armL', 0, -0.34, 0, 0.32, 0.72, 0.32, L.sleeve], ['armR', 0, -0.34, 0, 0.32, 0.72, 0.32, L.sleeve], ['armL', 0, -0.76, 0, 0.33, 0.14, 0.33, L.skin], ['armR', 0, -0.76, 0, 0.33, 0.14, 0.33, L.skin],
      ['legL', 0, -0.36, 0, 0.4, 0.72, 0.42, L.pants], ['legR', 0, -0.36, 0, 0.4, 0.72, 0.42, L.pants], ['legL', 0, -0.76, 0.03, 0.42, 0.10, 0.50, L.boots], ['legR', 0, -0.76, 0.03, 0.42, 0.10, 0.50, L.boots]].concat(L.extra || []);
    for (var i = 0; i < base.length; i++) { var b = base[i]; out.push({ m: this.mm(fr[b[0]], this.mT(b[1], b[2], b[3]), this.mS(b[4], b[5], b[6])), col: b[7], face: b[8] || 0, flash: F.flash || 0, a: F.a === undefined ? 1 : F.a }); }
  }
  glFrame(S) {
    var gl = this.gl, W = this.gw, H = this.gh, self = this, asp = W / H, VP = this.VP, u;
    var use = function (pr) { gl.useProgram(pr.p); return pr.u; };
    var attr = function (pr, name, b, n, stride, offs) { var l = gl.getAttribLocation(pr.p, name); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride || 0, offs || 0); };
    var quad = function (pr) { attr(pr, 'aP', self.bQuad, 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    var tex = function (loc, unit, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); };
    for (var i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
    // ---------- the scene, from the fixed place the painting was painted from
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fScene.f); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    u = use(this.pImg); tex(u.uTex, 0, this.tDeck); gl.uniform1f(u.uDim, S.dim); quad(this.pImg);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    u = use(this.pShadow); gl.uniformMatrix4fv(u.uVP, false, VP);
    for (var s = 0; s < S.fighters.length; s++) { var Fs = S.fighters[s], up = Math.max(0, Fs.y); if (Fs.a === 0) continue; gl.uniform3f(u.uC, Fs.x, 0, Fs.z); gl.uniform1f(u.uR, Fs.s * 0.95 / (1 + up * 0.5)); gl.uniform1f(u.uA, 0.46 / (1 + up * 1.2) * (Fs.a === undefined ? 1 : Fs.a)); quad(this.pShadow); }
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    var boxes = []; for (var q = 0; q < S.fighters.length; q++) if (S.fighters[q].a !== 0) this.rig(S.fighters[q], boxes);
    u = use(this.pBox); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3f(u.uEye, 0, 1.6, 0); gl.uniform3fv(u.uRim, S.rim);
    attr(this.pBox, 'aP', this.bBox, 3, 32, 0); attr(this.pBox, 'aN', this.bBox, 3, 32, 12); attr(this.pBox, 'aUv', this.bBox, 2, 32, 24); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bBoxI);
    for (var b = 0; b < boxes.length; b++) { var B = boxes[b]; gl.uniformMatrix4fv(u.uM, false, B.m); gl.uniform3fv(u.uCol, B.col); gl.uniform1f(u.uFlash, B.flash); gl.uniform1f(u.uFace, B.face); gl.uniform1f(u.uAlpha, B.a); gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0); }
    for (var k = 0; k < 8; k++) gl.disableVertexAttribArray(k);
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE);
    // hit shapes
    if (S.fx.length) { u = use(this.pFx); for (var x = 0; x < S.fx.length; x++) { var e = S.fx[x], pp = this.proj(e.x, e.y, e.z), sz = e.s / pp[2]; gl.uniform2f(u.uC, pp[0] / 640 - 1, 1 - pp[1] / 360); gl.uniform2f(u.uS, sz / asp, sz); gl.uniform1f(u.uRot, e.rot || 0); gl.uniform3fv(u.uCol, e.col); gl.uniform1f(u.uKind, e.kind); gl.uniform1f(u.uA, e.a); gl.uniform1f(u.uK, e.k || 0); quad(this.pFx); } }
    // sparks
    var n = Math.min(this.MAXP, this.gp ? this.gp.length : 0);
    if (n > 0) { var A = this.pArr; for (var j = 0; j < n; j++) { var p = this.gp[j], fl = 1 - p.l / p.m, o = j * 8; A[o] = p.x; A[o + 1] = p.y; A[o + 2] = p.z; A[o + 3] = p.s * (0.4 + 0.6 * fl); A[o + 4] = p.c[0]; A[o + 5] = p.c[1]; A[o + 6] = p.c[2]; A[o + 7] = Math.min(1, fl * 2) * p.a; }
      u = use(this.pPart); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1f(u.uPx, H * 0.9); gl.bindBuffer(gl.ARRAY_BUFFER, this.bPart); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A.subarray(0, n * 8));
      attr(this.pPart, 'aA', this.bPart, 4, 32, 0); attr(this.pPart, 'aB', this.bPart, 4, 32, 16); gl.drawArrays(gl.POINTS, 0, n); for (var k2 = 0; k2 < 8; k2++) gl.disableVertexAttribArray(k2); }
    gl.disable(gl.BLEND);
    // ---------- glow
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fA.f); gl.viewport(0, 0, this.fA.w, this.fA.h); u = use(this.pBright); tex(u.uTex, 0, this.fScene.t); quad(this.pBright);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fB.f); u = use(this.pBlur); tex(u.uTex, 0, this.fA.t); gl.uniform2f(u.uDir, 2 / this.fA.w, 0); quad(this.pBlur);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fA.f); tex(u.uTex, 0, this.fB.t); gl.uniform2f(u.uDir, 0, 2 / this.fA.h); quad(this.pBlur);
    // ---------- the camera
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); u = use(this.pOut); tex(u.uScene, 0, this.fScene.t); tex(u.uBloom, 1, this.fA.t);
    gl.uniform2f(u.uFocus, S.focus[0] / 1280, 1 - S.focus[1] / 720); gl.uniform2f(u.uShake, S.shake[0] / 1280, S.shake[1] / 720); gl.uniform2f(u.uShC, S.shock[0] / 1280, 1 - S.shock[1] / 720); gl.uniform3fv(u.uFlashCol, S.flashCol);
    gl.uniform1f(u.uZoom, S.zoom); gl.uniform1f(u.uRoll, S.camRoll); gl.uniform1f(u.uFlash, S.flash); gl.uniform1f(u.uVig, S.vig); gl.uniform1f(u.uShR, S.shock[2]); gl.uniform1f(u.uShA, S.shock[3]); gl.uniform1f(u.uAb, S.ab); gl.uniform1f(u.uSat, S.sat); gl.uniform1f(u.uBl, S.bloom); gl.uniform1f(u.uAsp, asp); gl.uniform1f(u.uImpact, S.impact);
    quad(this.pOut);
  }
