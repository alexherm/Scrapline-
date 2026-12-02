/* ---- bloom, written by hand. three.js r128 core has no post-processing, and
   the add-on files are not bundled, so this is a bright-pass plus a separable
   blur plus an additive composite, on three small render targets. ---- */
const BLOOM = { on: TIER!=='phone' && !TVMODE, rt:null };
(function setupBloom(){
  if(!BLOOM.on) return;
  try{
    const half = t => Math.max(2, Math.floor(t/2));
    const opts = {minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter,
                  format:THREE.RGBAFormat};
    BLOOM.scene  = new THREE.WebGLRenderTarget(2,2,opts);
    BLOOM.bright = new THREE.WebGLRenderTarget(2,2,opts);
    BLOOM.blurA  = new THREE.WebGLRenderTarget(2,2,opts);
    BLOOM.quadCam= new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    BLOOM.quadScene = new THREE.Scene();

    const VERT = 'varying vec2 vUv; void main(){ vUv=uv;' +
                 ' gl_Position=vec4(position.xy,0.0,1.0); }';

    BLOOM.matBright = new THREE.ShaderMaterial({
      uniforms:{ tDiffuse:{value:null}, cut:{value:0.62} },
      vertexShader: VERT,
      fragmentShader:
        'uniform sampler2D tDiffuse; uniform float cut; varying vec2 vUv;' +
        'void main(){ vec4 c=texture2D(tDiffuse,vUv);' +
        ' float l=dot(c.rgb,vec3(0.2126,0.7152,0.0722));' +
        ' float k=smoothstep(cut,cut+0.35,l);' +
        ' gl_FragColor=vec4(c.rgb*k,1.0); }'
    });
    BLOOM.matBlur = new THREE.ShaderMaterial({
      uniforms:{ tDiffuse:{value:null}, dir:{value:new THREE.Vector2(1,0)},
                 texel:{value:new THREE.Vector2(1/512,1/512)} },
      vertexShader: VERT,
      fragmentShader:
        'uniform sampler2D tDiffuse; uniform vec2 dir; uniform vec2 texel;' +
        'varying vec2 vUv;' +
        'void main(){ vec4 sum=texture2D(tDiffuse,vUv)*0.2270270270;' +
        ' vec2 o1=dir*texel*1.3846153846; vec2 o2=dir*texel*3.2307692308;' +
        ' sum+=texture2D(tDiffuse,vUv+o1)*0.3162162162;' +
        ' sum+=texture2D(tDiffuse,vUv-o1)*0.3162162162;' +
        ' sum+=texture2D(tDiffuse,vUv+o2)*0.0702702703;' +
        ' sum+=texture2D(tDiffuse,vUv-o2)*0.0702702703;' +
        ' gl_FragColor=sum; }'
    });
    BLOOM.matMix = new THREE.ShaderMaterial({
      uniforms:{ tDiffuse:{value:null}, tGlow:{value:null}, amount:{value:0.85} },
      vertexShader: VERT,
      fragmentShader:
        'uniform sampler2D tDiffuse; uniform sampler2D tGlow; uniform float amount;' +
        'varying vec2 vUv;' +
        'void main(){ vec3 base=texture2D(tDiffuse,vUv).rgb;' +
        ' vec3 glow=texture2D(tGlow,vUv).rgb*amount;' +
        ' vec3 col=base+glow;' +
        ' float d=distance(vUv,vec2(0.5));' +      // a touch of vignette
        ' col*=1.0-smoothstep(0.55,0.92,d)*0.28;' +
        ' gl_FragColor=vec4(col,1.0); }'
    });
    BLOOM.quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2), BLOOM.matBright);
    BLOOM.quadScene.add(BLOOM.quad);
    BLOOM.sizeTo = (w,h) => {
      BLOOM.scene.setSize(w,h);
      BLOOM.bright.setSize(half(w),half(h));
      BLOOM.blurA.setSize(half(w),half(h));
      BLOOM.matBlur.uniforms.texel.value.set(1/half(w), 1/half(h));
    };
    BLOOM.rt = true;
  }catch(e){ BLOOM.on=false; }
})();
