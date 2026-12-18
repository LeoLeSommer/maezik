export const VERTEX_SHADER = `attribute vec2 p;
void main() {
  gl_Position = vec4(p, 0., 1.);
}`;

export const FRAGMENT_SHADER = `precision highp float;
uniform vec2 uRes;
uniform float uT, uScale, uWarp, uSharp, uGlow, uSoft, uTileAmount;
uniform vec3 uTile, uWater, uDeep, uLight;
float caustic(vec2 q, float t, float inten) {
  vec2 p = q - 250.;
  vec2 i = p;
  float c = 1.;
  for (int n = 0; n < 5; n++) {
    float tt = t * (1. - 3.5 / float(n + 1));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1. / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 5.;
  return 1.17 - pow(c, 1.4);
}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes.y;
  vec2 p = uv * uScale;
  p += uWarp * vec2(sin(p.y * 1.3 + uT * .6) + .5 * sin(p.y * 2.7 - uT * .9), cos(p.x * 1.1 - uT * .5) + .5 * cos(p.x * 2.3 + uT * .8)) * .35;
  float t = uT + 23.;
  float c = caustic(p, t, .005);
  vec2 q = vec2(.8 * p.x - .6 * p.y, .6 * p.x + .8 * p.y) * 1.37 + vec2(17., -9.);
  float c2 = caustic(q, t * .85, .005);
  float lines = pow(clamp(abs(c), 0., 1.5), uSharp) + .8 * pow(clamp(abs(c2), 0., 1.5), uSharp);
  float s = caustic(p * .45 + 3., t * .6, .012);
  float soft = smoothstep(.0, .9, clamp(s, 0., 1.)) * uSoft;
  float n = .5 + .5 * sin(p.x * .8 + uT * .2) * sin(p.y * .7 - uT * .15);
  vec3 col = mix(uDeep, uWater * (.86 + .2 * n), .55 + .45 * n);
  col = mix(col, col * vec3(.7, .95, 1.05), .35 * (1. - n));
  col = mix(col, mix(col, uLight, .55), soft * .55);
  vec2 tf = abs(fract(p * .9) - .5);
  col = mix(col, uTile, smoothstep(.455, .5, max(tf.x, tf.y)) * uTileAmount);
  col += (uLight - col * .6) * clamp(lines * uGlow * 1.4, 0., 1.);
  gl_FragColor = vec4(col, 1.);
}`;
