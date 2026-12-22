import{blurred as X,clamp as N}from"./lib.js";import{FONT as O}from"./wrapped.js";const d=1024,G="attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }",W=`precision highp float;
uniform vec2 res; uniform mat3 rot; uniform vec3 metal, page; uniform sampler2D colA, hgtA, colB, hgtB;
const float H = 0.085, D = 5.2, FIT = 1.14;
// the studio: a wide softbox overhead, a tall strip to the left, the page's colour bouncing up from below
vec3 env(vec3 d){
	vec3 c = mix(page * 0.62, vec3(0.78), smoothstep(-0.8, 0.7, d.y));
	c += 0.22 * smoothstep(0.55, 0.98, d.z);                                                  // a broad fill from the viewer's side, so a coin facing us is bright
	c += 1.05 * smoothstep(0.66, 0.88, dot(d, normalize(vec3(0.25, 0.85, 0.55))));
	c += 0.95 * smoothstep(0.10, 0.02, abs(d.x + 0.52)) * smoothstep(-0.5, 0.1, d.y);
	c -= 0.40 * smoothstep(0.26, 0.0, abs(d.x - 0.40)) * smoothstep(0.7, -0.3, d.y);         // a dark flag beside the lens: metal only reads as metal with something dark in it
	return max(c, 0.05);
}
void main(){
	vec2 q = (gl_FragCoord.xy / res * 2. - 1.) * FIT;
	vec3 o = vec3(0., 0., D), d = normalize(vec3(q, -D));
	vec3 lo = o * rot, ld = d * rot; // into the coin's own space (rot is orthonormal, so v * rot is its inverse)
	float best = 1e9; vec3 n = vec3(0.), P = vec3(0.); float face = 0.;
	float tz = ((ld.z < 0. ? H : -H) - lo.z) / ld.z; vec3 p = lo + ld * tz;
	if (tz > 0. && dot(p.xy, p.xy) <= 1.) { best = tz; P = p; face = ld.z < 0. ? 1. : -1.; n = vec3(0., 0., face); }
	float a = dot(ld.xy, ld.xy), b = dot(lo.xy, ld.xy), c = dot(lo.xy, lo.xy) - 1., disc = b * b - a * c;
	if (face == 0. && disc > 0.) { float t = (-b - sqrt(disc)) / a; p = lo + ld * t; if (abs(p.z) <= H) { best = t; P = p; n = vec3(p.xy, 0.); } }
	if (best > 1e8) { gl_FragColor = vec4(0.); return; }
	vec3 albedo = metal; float enamel = 0., frost = 0., ao = 1.;
	if (face != 0.) {
		vec2 uv = vec2(0.5 + 0.5 * face * P.x, 0.5 + 0.5 * P.y); float e = 1.6 / ${d}.; // the back is read from behind, so its x runs the other way
		#define HT(u) (face > 0. ? texture2D(hgtA, u).r : texture2D(hgtB, u).r)
		float gx = HT(uv + vec2(e, 0.)) - HT(uv - vec2(e, 0.)), gy = HT(uv + vec2(0., e)) - HT(uv - vec2(0., e));
		vec4 col = face > 0. ? texture2D(colA, uv) : texture2D(colB, uv); enamel = face > 0. ? texture2D(hgtA, uv).g : texture2D(hgtB, uv).g;
		albedo = mix(metal, col.rgb, enamel);
		n = normalize(vec3(-gx * face * 2.6, -gy * 2.6, face)); ao = 0.80 + 0.20 * HT(uv); frost = smoothstep(0.62, 0.80, HT(uv)) * smoothstep(0.90, 0.88, length(P.xy)); // proof strike: frosted relief on a mirror field
		float r = length(P.xy); n = normalize(mix(n, vec3(P.xy / r, face * 0.5), smoothstep(0.972, 1.0, r))); // the rim rolls over
	} else {
		float th = atan(P.y, P.x), reed = sin(th * 132.); // the milled edge
		vec3 tang = vec3(-P.y, P.x, 0.); float flat_ = smoothstep(H, H * 0.78, abs(P.z));
		n = normalize(vec3(P.xy, 0.) + tang * reed * 0.75 * flat_ + vec3(0., 0., sign(P.z)) * smoothstep(H * 0.72, H, abs(P.z)) * 1.1);
		ao = mix(1., 0.62 + 0.38 * (0.5 + 0.5 * cos(th * 132. + 1.57)), flat_);
	}
	vec3 N = normalize(rot * n), V = -d, R = reflect(d, N); float nv = max(dot(N, V), 0.), fr = pow(1. - nv, 5.);
	vec3 L = normalize(vec3(0.2, 0.8, 0.75)); float dif = 0.70 + 0.46 * max(dot(N, L), 0.);
	vec3 spec = env(R);
	vec3 m = albedo * mix(spec, vec3(0.55 + 0.85 * max(dot(N, L), 0.)) + 0.18 * spec, 0.75 * frost) * (1.05 + 0.25 * fr) * ao;                                   // struck metal
	m *= mix(1., 0.74, (1. - frost) * step(length(P.xy), 0.885) * abs(face) * (1. - enamel));   // the mirror field sits darker than the relief, so the lettering reads small
	vec3 g = albedo * dif * ao + (0.045 + 0.7 * fr) * spec + 0.10 * max(spec - 1.1, 0.); // glossy enamel
	vec3 c3 = mix(m, g, enamel); float pk = max(c3.r, max(c3.g, c3.b)); if (pk > 1.) c3 = mix(c3 / pk, vec3(1.), clamp((pk - 1.) * 0.45, 0., 0.85)); // highlights keep their metal's hue before they go white, so gold never turns lemon
	gl_FragColor = vec4(min(c3, 1.), 1.);
}`,L={silver:[.76,.77,.82],gold:[1,.82,.4],copper:[.95,.56,.36]},T=()=>{const t=document.createElement("canvas");return t.width=t.height=d,t},n=d/2;function z(t){t.fillStyle="rgb(90,0,0)",t.fillRect(0,0,d,d),t.strokeStyle="rgb(230,0,0)",t.lineWidth=40,t.beginPath(),t.arc(n,n,n-24,0,Math.PI*2),t.stroke(),t.fillStyle="rgb(190,0,0)";for(let l=0;l<96;l++){const s=l/96*Math.PI*2;t.beginPath(),t.arc(n+Math.cos(s)*(n-62),n+Math.sin(s)*(n-62),6.5,0,Math.PI*2),t.fill()}}function U(t,l,s,a,o,r=!1,c=8){t.save(),t.font=`800 ${o}px ${O}`,t.textAlign="center",t.textBaseline="middle";const i=[...l].map(p=>t.measureText(p).width+c);let A=-i.reduce((p,m)=>p+m,0)/2;[...l].forEach((p,m)=>{const M=(A+i[m]/2)/s;A+=i[m];const v=a+(r?-M:M);t.save(),t.translate(n+Math.cos(v)*s,n+Math.sin(v)*s),t.rotate(v+(r?-Math.PI/2:Math.PI/2)),t.fillText(p,0,0),t.restore()}),t.restore()}const H=(t,l=1.6)=>{const s=T(),a=s.getContext("2d");return X(a,l,o=>o.drawImage(t,0,0)),s};function K(t,l){const s=T(),a=s.getContext("2d"),o=n-92;a.fillStyle=t,a.fillRect(0,0,d,d),a.save(),a.beginPath(),a.arc(n,n,o+2,0,Math.PI*2),a.clip(),l(a,n,o),a.restore();const r=T(),c=r.getContext("2d");return z(c),c.fillStyle="rgb(120,255,0)",c.beginPath(),c.arc(n,n,o,0,Math.PI*2),c.fill(),{col:s,hgt:H(r)}}function Q(t,l,s){const a=T(),o=a.getContext("2d");z(o);const r=T(),c=r.getContext("2d"),i=560;return c.drawImage(t,n-i/2,n-i/2,i,i),c.globalCompositeOperation="source-in",c.fillStyle="rgb(235,0,0)",c.fillRect(0,0,d,d),o.drawImage(r,0,0),o.fillStyle="rgb(225,0,0)",l&&U(o,l,n-118,-Math.PI/2,58),s&&U(o,s,n-118,Math.PI/2,58,!0),{col:T(),hgt:H(a)}}let e,u,E,g,P;const S=new Map;function Y(){if(g=document.createElement("canvas"),g.id="bg:coin",e=g.getContext("webgl",{premultipliedAlpha:!0,preserveDrawingBuffer:!0,antialias:!1}),!e)throw new Error("the coin needs WebGL");const t=(s,a)=>{const o=e.createShader(s);if(e.shaderSource(o,a),e.compileShader(o),!e.getShaderParameter(o,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(o));return o};u=e.createProgram(),e.attachShader(u,t(e.VERTEX_SHADER,G)),e.attachShader(u,t(e.FRAGMENT_SHADER,W)),e.linkProgram(u),e.useProgram(u),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.bindAttribLocation(u,0,"p"),e.vertexAttribPointer(e.getAttribLocation(u,"p"),2,e.FLOAT,!1,0,0);const l={};E=s=>l[s]??=e.getUniformLocation(u,s)}function V(t){if(S.has(t))return S.get(t);const l=e.createTexture();return e.bindTexture(e.TEXTURE_2D,l),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),S.set(t,l),l}function j(t,l,s,a,o,r={}){e||Y();const c=1.14,i=Math.max(2,globalThis.__lite?Math.ceil(a*c*2*N(900/(a*c*2),1,1.8)):Math.ceil(a*c*2)*2);g.width<i+4&&(g.width=g.height=Math.ceil((i+4)/64)*64);const x=g.height-i;e.viewport(0,0,i,i),e.enable(e.SCISSOR_TEST),e.scissor(0,0,i+4,i+4),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.uniform2f(E("res"),i,i),e.uniform3fv(E("metal"),L[o.metal]??L.silver),e.uniform3fv(E("page"),r.page??[1,1,1]),[["colA",o.front.col],["hgtA",o.front.hgt],["colB",o.back.col],["hgtB",o.back.hgt]].map(([h,f])=>[h,V(f)]).forEach(([h,f],b)=>{e.activeTexture(e.TEXTURE0+b),e.bindTexture(e.TEXTURE_2D,f),e.uniform1i(E(h),b)});const p=h=>{const[f,b]=[Math.sin(h),Math.cos(h)],[y,w]=[Math.sin(r.tilt??0),Math.cos(r.tilt??0)],[D,B]=[Math.sin(r.turn??0),Math.cos(r.turn??0)],C=[b,y*f,-w*f],F=[0,w,y];e.uniformMatrix3fv(E("rot"),!1,[...C.map((I,R)=>B*I+D*F[R]),...C.map((I,R)=>-D*I+B*F[R]),f,-y*b,w*b]),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLES,0,3)},m=Math.min(12,Math.ceil(Math.abs(r.blur??0)/.07));let M=g,v=x;if(m<2)p(r.spin??0);else{P??=document.createElement("canvas"),P.id="bg:coin",P.width=P.height=i;const h=P.getContext("2d");h.globalCompositeOperation="lighter",h.globalAlpha=1/m;for(let f=0;f<m;f++)p((r.spin??0)+r.blur*(f/(m-1)-.5)),h.drawImage(g,0,x,i,i,0,0,i,i);M=P,v=0}const _=a*c;if(t.save(),t.globalAlpha*=r.alpha??1,t.imageSmoothingQuality="high",t.translate(l,s),t.rotate(r.roll??0),r.shadow){t.save(),t.shadowColor=`rgba(20,14,40,${.34*r.shadow})`,t.shadowBlur=12+34*r.shadow,t.shadowOffsetX=9e3,t.shadowOffsetY=6+24*r.shadow;const h=r.roll??0;t.fillStyle="#000",t.rotate(-h),t.translate(-9e3/t.getTransform().a,0),t.rotate(h),t.beginPath(),t.ellipse(0,0,a*Math.max(.13,Math.abs(Math.cos(r.spin??0))),a*Math.max(.13,Math.abs(Math.cos(r.tilt??0))),0,0,7),t.fill(),t.restore()}t.drawImage(M,0,v,i,i,-_,-_,_*2,_*2),t.restore(),r.box!==!1&&globalThis.__box?.("coin",t,l-a,s-a,a*2,a*2)}function k(t,{beat:l=2.4,flick:s=2,tau:a=.7}={}){if(t<=0)return 0;const o=Math.PI*t/l+Math.PI*2*s*(1-Math.exp(-t/a));return o-.42*Math.sin(2*o)}const J=(t,l)=>k(t+1/120,l)-k(t-1/120,l);export{j as drawCoin,K as enamelFace,k as spinAt,J as spinBlur,Q as stellarFace};
