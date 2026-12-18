export const VERTEX_SHADER = `attribute vec2 p;
void main() {
  gl_Position = vec4(p, 0., 1.);
}`;

export const FRAGMENT_SHADER = `precision highp float;
uniform vec2 uRes; uniform float uTime;
uniform float uShore, uAmp, uPeriod, uRise, uEdge, uFoam, uClouds, uDepth;
uniform float uObl, uVScale, uVOpacity, uVWidth, uVStretch, uVSpeed, uWarp, uWet, uGrain;
uniform vec3 uDeep, uShallow, uFoamCol, uSand, uWetCol;

float hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 hash22(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.7); a *= .5; } return s; }

// distance F2-F1 d'un Voronoi anime : lignes fines = reseau de veines
float voro(vec2 p, float t){
  vec2 i = floor(p), f = fract(p); float d1 = 8., d2 = 8.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){
    vec2 g = vec2(float(x), float(y));
    vec2 o = .5 + .5 * sin(t + 6.2831 * hash22(i + g));
    vec2 r = g + o - f; float d = dot(r, r);
    if (d < d1){ d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return sqrt(d2) - sqrt(d1);
}

// montee rapide, descente lente
float waveLevel(float ph){
  if (ph < uRise){ float x = ph / uRise; return smoothstep(0., 1., 1. - pow(1. - x, 1.8)); }
  float x = (ph - uRise) / (1. - uRise); return 1. - x * x * (3. - 2. * x);
}
float ampVar(float c){ return .72 + .56 * hash21(vec2(c, 3.7)); }

float edgeNoise(float x, float tt){
  float broad = fbm(vec2(x * 3.2, tt * .13)) - .5;
  float hills = abs(vnoise(vec2(x * 9., tt * .4 + 4.)) - .5) - .2;
  float fine  = vnoise(vec2(x * 34., tt * .3 + 9.)) - .5;
  return (broad * .07 + hills * .03 + fine * .008) * uEdge;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes; uv.y = 1. - uv.y;
  float asp = uRes.x / uRes.y, aa = 1.5 / uRes.y;
  vec2 p = vec2(uv.x * asp, uv.y);
  float t = uTime, x = p.x;
  float delay = ((fbm(vec2(x * 1.3, 5.)) - .5) * .5 + (uv.x - .5) * .3) * uObl;
  float tx = t - delay * uPeriod;
  float cyc = floor(tx / uPeriod), ph = fract(tx / uPeriod);
  float w = waveLevel(ph), av = ampVar(cyc);

  // bord de la vague (cote sable)
  float edge = uShore + uAmp * av * w + edgeNoise(x, t);

  // ecume
  float thick = uFoam * (.025 + .05 * fbm(vec2(x * 2.6, t * .2)))
              + uClouds * .09 * pow(vnoise(vec2(x * 1.8 + 3., t * .3)), 3.);
  float rs = ph / uRise, fs = (ph - uRise) / (1. - uRise);
  thick *= .5 + .9 * (ph < uRise ? smoothstep(0., .2, rs) * (1. - .5 * rs) : .5 * (1. - smoothstep(0., .6, fs)));
  float foamTop = edge - thick;
  float foamCov = smoothstep(foamTop - .004, foamTop + .012, uv.y);
  float inWater = 1. - smoothstep(edge - aa, edge + aa, uv.y);

  // veines (entrainees par la vague)
  vec2 q = vec2(p.x * uVScale + t * .05 * uVSpeed, (uv.y - uAmp * av * w * .9) * uVScale * uVStretch);
  vec2 wv = vec2(fbm(q * .35 + vec2(0., t * .05 * uVSpeed)), fbm(q * .35 + vec2(5.2, 1.3 - t * .04 * uVSpeed)));
  q += (wv - .5) * 2. * uWarp;
  float e = voro(q, t * uVSpeed * .8);
  float line = 1. - smoothstep(0., uVWidth * (.6 + .8 * vnoise(q * .7 + 3.)), e);
  float vein = line * mix(.3, 1., smoothstep(.3, .62, fbm(q * .25 + vec2(t * .03, 7.)))) * uVOpacity;
  vec3 veinCol = mix(uFoamCol, vec3(1.), .1);

  // eau
  float d = edge - uv.y;
  vec3 water = mix(uShallow, uDeep, pow(clamp(d / uDepth, 0., 1.), .7));
  water = mix(water, uDeep, smoothstep(.10, 0., uv.y));
  water = mix(water, veinCol, vein * (1. - smoothstep(.07, .16, d)));
  vec3 foam = uFoamCol * (.97 + .05 * fbm(vec2(p.x * 9., uv.y * 40. + t * .2)));
  water = mix(water, foam, foamCov * .97);

  // sable sec + humide
  vec3 sand = uSand * (1. + (hash21(gl_FragCoord.xy) - .5) * uGrain + (fbm(p * 3.) - .5) * .02);
  float bCur  = ph < uRise ? edge : uShore + uAmp * av + edgeNoise(x, (cyc + uRise + delay) * uPeriod);
  float bPrev = uShore + uAmp * ampVar(cyc - 1.) + edgeNoise(x, (cyc - 1. + uRise + delay) * uPeriod);
  float wetCur  = (1. - smoothstep(bCur  - .07, bCur  + .004, uv.y)) * (1. - .3 * smoothstep(uRise, 1., ph));
  float wetPrev = (1. - smoothstep(bPrev - .07, bPrev + .004, uv.y)) * .7 * (1. - .6 * ph);
  float wet = max(wetCur, wetPrev) * uWet;
  sand = mix(sand, uWetCol, clamp(wet, 0., 1.));
  sand = mix(sand, veinCol, vein * wet * .5);
  float rim = smoothstep(edge - aa, edge + aa, uv.y) * (1. - smoothstep(edge + .002, edge + .012, uv.y));
  sand = mix(sand, uWetCol * .88, rim * .6);

  gl_FragColor = vec4(mix(sand, water, inWater), 1.);
}`;
