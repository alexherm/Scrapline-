/* ---- sky: vertical gradient, sunset ---- */
scene.add(new THREE.Mesh(
  new THREE.SphereGeometry(700, 32, 18),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite:false,
    uniforms:{
      hi:{value:new THREE.Color(M0.sky[0])},
      mid:{value:new THREE.Color(M0.sky[1])},
      lo:{value:new THREE.Color(M0.sky[2])},
      sunDir:{value:new THREE.Vector3(-0.6,0.5,0.4)},
      sunCol:{value:new THREE.Color(0xffe6b8)},
      night:{value:0.0}
    },
    vertexShader:`varying vec3 vp; void main(){ vp=normalize(position);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`uniform vec3 hi,mid,lo,sunCol; uniform vec3 sunDir;
      uniform float night; varying vec3 vp;
      // a cheap hash, for stars that stay put instead of crawling about
      float h3(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
      void main(){
        float h=vp.y*0.5+0.5;
        vec3 c = h<0.52 ? mix(lo,mid,smoothstep(0.34,0.52,h))
                        : mix(mid,hi,smoothstep(0.52,0.82,h));
        float d = max(dot(vp, normalize(sunDir)), 0.0);
        c += sunCol * pow(d, 320.0) * 1.9;              // the disc
        c += sunCol * pow(d, 7.0)   * 0.26;             // the glow around it
        c += sunCol * pow(d, 1.6)   * 0.05;             // and the wash across the sky
        if(night > 0.02 && vp.y > -0.03){               // stars, once it is dark
          vec3 q = floor(vp * 170.0);
          float r = h3(q);
          float st = step(0.9965, r) * (0.45 + 0.55*h3(q+7.3));
          c += vec3(st) * night * (0.55 + 0.45*smoothstep(0.0,0.45,vp.y));
        }
        gl_FragColor=vec4(c,1.0);}`
  })
));
SKYMAT = scene.children[scene.children.length-1].material;
