// A vinyl record on a dark table, drawn in one pass. Each pixel sends a ray from the camera
// to the table, and the grooves catch the light the way brushed metal does.
export const vertex = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

export const fragment = `#version 300 es
precision highp float;
uniform vec2 uRes, uOff, uKey;
uniform float uElev, uDist, uRoll, uSpin, uTrack, uTrackOn, uTracks, uLight, uTime;
uniform sampler2D uLabel;
out vec4 frag;

const float LABEL = .345, INNER = .41, OUTER = .955;

float hash(float n){ return fract(sin(n * 91.345) * 47453.545); }
float hash2(vec2 v){ return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(float x){ float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.), f * f * (3. - 2. * f)); }

// Light along a groove: brightest where the half vector is square to it
float sheen(vec3 T, vec3 L, vec3 V, float tight){
  float d = dot(T, normalize(L + V));
  return pow(max(1. - d * d, 0.), tight);
}

void main(){
  vec2 uv = (gl_FragCoord.xy * 2. - uRes) / min(uRes.x, uRes.y) - uOff;
  float cr = cos(uRoll), sr = sin(uRoll);
  uv = mat2(cr, -sr, sr, cr) * uv;

  vec3 ro = uDist * vec3(0., sin(uElev), cos(uElev));
  vec3 fw = normalize(-ro), rt = vec3(1., 0., 0.), up = cross(rt, fw);
  vec3 rd = normalize(uv.x * rt + uv.y * up + 1.8 * fw);

  vec3 moon = vec3(.84, .92, 1.), blue = vec3(.05, .24, 1.);
  vec3 key = vec3(uKey.x, 1.05, uKey.y), rim = vec3(-1.9, .5, -1.5);
  vec3 col = vec3(0.);

  if (rd.y < -.001) {
    vec3 P = ro + rd * (-ro.y / rd.y);
    float r = length(P.xz), w = fwidth(r);
    vec3 V = -rd, Lk = normalize(key - P), Lr = normalize(rim - P);

    // the table: a pool of blue light that dies away, and the record's own shadow
    float pool = exp(-dot(P.xz - vec2(-1., -1.), P.xz - vec2(-1., -1.)) * .5);
    float shade = smoothstep(.96, 1.5, length(P.xz - vec2(.1, .08)));
    vec3 table = blue * .13 * pool * shade + moon * .004 * exp(-r * .8) * shade;

    vec3 T = vec3(-P.z, 0., P.x) / max(r, .0001);
    float a = atan(P.z, P.x) + uSpin;

    // vinyl
    float pos = (OUTER - r) / (OUTER - INNER) * uTracks;
    float edge = abs(fract(pos + .5) - .5);
    float inTracks = step(INNER, r) * step(r, OUTER);
    float gap = (1. - smoothstep(.02, .05, edge)) * inTracks;
    float fine = clamp(1. - w * 340., 0., 1.);
    float groove = mix(.72, .35 + .75 * hash(floor(r * 620.)), fine);
    groove *= .7 + .6 * noise(r * 70.);
    float wob = (noise(r * 46. + sin(a) * .5) - .5) * .07 + sin(a * 2.) * .012;
    vec3 Tw = normalize(T + vec3(P.x, 0., P.z) / max(r, .001) * wob);
    float k = sheen(Tw, Lk, V, 130.) * 1.05 + sheen(Tw, Lk, V, 16.) * .035;
    float m = sheen(Tw, Lr, V, 90.) * 1.1 + sheen(Tw, Lr, V, 10.) * .06;
    float fall = 1. / (1. + dot(key - P, key - P) * .4);
    float smoothPart = max(gap, 1. - inTracks);
    vec3 vinyl = vec3(.0012, .0016, .0026);
    vinyl += moon * k * groove * fall * 1.15 * (1. - smoothPart * .72);
    vinyl += blue * m * groove * .62 * (1. - smoothPart * .6);

    // the track being read
    float band = smoothstep(0., .1, pos - uTrack) * (1. - smoothstep(.9, 1., pos - uTrack)) * inTracks;
    float sweep = .5 + .5 * pow(.5 + .5 * cos(atan(P.z, P.x) - uTime * .55), 3.);
    vinyl += blue * band * uTrackOn * (.3 + .55 * groove) * sweep;
    vinyl *= 1. - uTrackOn * .4 * (1. - band);

    // the outer lip
    float lip = smoothstep(.985, .993, r) * (1. - smoothstep(.995, 1., r));
    vinyl += (moon * .3 * pow(max(dot(normalize(vec3(P.x, .0, P.z)), Lk), 0.), 2.) + blue * .7 * pow(max(dot(normalize(vec3(P.x, 0., P.z)), Lr), 0.), 2.)) * lip;

    // the paper label
    float cs = cos(uSpin), ss = sin(uSpin);
    vec2 q = mat2(cs, ss, -ss, cs) * P.xz / LABEL;
    vec3 paper = texture(uLabel, q * .5 + .5).rgb;
    paper = pow(paper, vec3(2.2));
    float lit = (max(Lk.y, 0.) * fall * 1.9 + .1 + .2 * max(Lr.y, 0.));
    float ring = 1. - .35 * smoothstep(.006, .0, abs(r - LABEL * .86));
    vinyl = mix(vinyl, paper * lit * ring, 1. - smoothstep(LABEL - w, LABEL + w, r));
    vinyl *= smoothstep(.013 - w, .013 + w, r);

    col = mix(vinyl, table, smoothstep(1. - w, 1. + w, r));
  }

  // haze in the beam
  col += blue * .011 * exp(-length(uv - vec2(-.9, 1.1)) * 1.1);
  col *= uLight;
  col = col / (1. + col * .55);
  col = pow(col, vec3(1. / 2.2));
  col += (hash2(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * .035;
  frag = vec4(col, 1.);
}`
