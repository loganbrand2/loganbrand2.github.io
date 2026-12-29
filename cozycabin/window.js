// The picture. The room was lit once by the snow outside, once by a fire, and once by a match, and each was kept as light. Then it was lit eighteen times more, by one small patch of flame at a time, so the light can move the way a filmed fire moved.
// Here they are added together the way a camera would add them, with real woods and real falling snow behind old glass, and one exposure over all of it.
// Everything is measured in metres on the wall. Nothing across is the middle of the window, and nothing up is the top of the sill.
(function () {
  'use strict';
  const WALL = { left: -1.62, top: 1.48, wide: 3.24, high: 2.54 }, BACK = 1.95, EYES = .56;                 // how far back we stand, and how high our eyes are above the sill
  const WOODS = [-.70759, .97351, .70284, .04271], FILM = [-.98778, 1.02099, .83581, -.00477];             // left, top, right, bottom of the woods picture, and of the film the drifting fog was lifted from
  const DIAL = [.26, .24, .44, .34], PLACES = { matches: [-0.4605, 0.0529, -0.2110, -0.0108], radio: [0.3212, 0.2088, 0.622, 0.0082], left: [0.5286, 0.0441], right: [0.5782, 0.0432], needle: [0.55042, 0.11106, 0.03522, -0.00056, 0.0, 0.03458], mug: [0.2591, 0.0892] };                                                         // the part of the wall the radio's light falls on, and where the things on the sill are
  const KEEP = { day: .33, fire: .30, spark: .15, dial: 1 }, SHINE = [-.62981, .36010, 1.28947, .39019], USUAL = .1105;           // how bright white is in each picture of light. where on the wall the things that mirror the flames are, and how bright the flames usually are there, for when their film can't be played
  const LOOK = {
    day: [2.55, 3.4, 4.9], dawn: [4.4, 5.2, 6.4], fire: [2.45, 1.70, 1.07], ember: [3.6, 1.38, .38], spark: [2.5, 1.58, .84], dial: [1.25, .70, .26],
    out: [.80, .89, 1.0], outDawn: [1.10, 1.12, 1.16], snow: [.60, .73, .92], expose: .66, tame: .45, veil: .05, steam: .26, grain: 1, mirror: 2.0, dusk: .20                       // tame keeps the dark trees slate, the way they were filmed, instead of navy. dusk is a little cold light from another window behind us, so the logs can just be made out with the fire out
  };

  const FILL = `#version 300 es
    out vec2 p; void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; p = vec2(q.x, 1. - q.y); gl_Position = vec4(q * 2. - 1., 0, 1); }`;
  // The snow. Every flake is a real one, cut out of a film, and falls through real space outside the glass: near ones large and quick, far ones small and slow, all of them carried the same way by the same wind. A gust gets to the near ones first and the far ones a moment later.
  const PANES = [-.77, 1.0, 1.54, 1.0], FLAKES = 11000;                                                  // the part of the wall the falling snow is drawn on: left, top, wide, high. and how many flakes are in the air out there
  const SNOW = `#version 300 es
    precision highp float; precision highp int;
    uniform float t, hour, near, dots, gone, been[12], gust[12]; uniform vec2 eye; uniform vec4 box; flat out vec4 a; flat out vec4 b; flat out vec3 c;
    const float E = ${EYES.toFixed(2)}, D = ${BACK.toFixed(2)}, V = .60, T = 6.2831853;
    vec3 dice(int i, int j) { uvec3 v = uvec3(i, j, i ^ 7919) * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return vec3(v) / 4294967295.; }
    float slow(float n) { return T * floor(n * 3600. + .5) / 3600.; }                                     // so many turns a second, nudged so that every hour ends where it began
    vec2 ago(float s) { s = clamp(s * 4., 0., 10.99); int i = int(s); return mix(vec2(been[i], gust[i]), vec2(been[i + 1], gust[i + 1]), s - float(i)); }       // how far the air has moved since s seconds ago, and how hard it blew then
    vec2 at(float t, vec2 p, float y, vec3 k, vec3 g, float blow) {                                       // where the air has taken it: long lazy bends its neighbours share, and a small flutter of its own. in a gust they lift and dip as well
      float x = p.x, z = p.y; vec2 o = vec2(.075 * sin(2.1 * z + .8 * x + .6 * y + slow(.031) * t + 1.2 * sin(.7 * x - .5 * y - slow(.047) * t)) + .027 * sin(4.7 * z - 1.9 * x + 1.7 * y + slow(.083) * t) + .009 * sin(9.1 * z + 3.3 * x - 2.9 * y - slow(.13) * t), .040 * sin(1.7 * x + 2.3 * z + 1.1 * y + slow(.059) * t));
      o += blow * vec2(.022 * sin(3.4 * z + 2.3 * x - 1.3 * y + slow(.19) * t), .036 * sin(2.7 * x + 1.6 * z + .8 * y - slow(.27) * t) + .012 * sin(6.1 * x - 2.9 * z + 1.9 * y + slow(.46) * t));
      float w = .0018 + .0105 * k.x * k.x, n = slow(.42 + .85 * k.y) * t + T * k.z; return p + o + w * vec2(sin(n) + .45 * sin(n * 2. + T * g.x), .30 * sin(n * 2. + T * g.y));
    }
    void main() {
      int i = gl_VertexID; vec3 h = dice(i, 1), k = dice(i, 2), g = dice(i, 3); float r = pow(mix(9.94, 1030., h.x), 1. / 3.), y = r - D;                                             // even through the air, so there are many more far away than near
      float n = clamp(sqrt(-2. * log(max(h.y, 1e-6))) * cos(T * h.z), -2.2, 2.6), size = .0041 * exp(.50 * n), wide = box.z * r / D + .6, high = box.w * r / D + .5, rate = floor(V * (.86 + .22 * g.z + .085 * n) / high * 3600. + .5) / 3600.;
      float f = rate * t + g.y, turn = floor(f); vec3 e = dice(i, 11 + int(turn + .5 + hour * rate * 3600.)); f -= turn; float up = E + (box.y - E) * r / D + .25;                    // each time it comes round it is another flake in another place
      float late = .20 * y; vec2 then = ago(late); float x0 = mod(e.x * wide + gone - then.x, wide) - .5 * wide, more = .35 * (x0 / wide + .5); vec2 here = ago(late + more); float pace = (here.x - ago(late + more - .1).x) * 10.;
      vec2 p = vec2(x0 - (here.x - then.x), up - f * high), now = at(t, p, y, k, g, here.y), was = at(t - .005, p + vec2(-pace * .005, rate * high * .005), y, k, g, here.y); float q = near / (near + y);
      vec2 s = eye + (now - vec2(0, E) - eye) * q, go = (now - was) * q * dots; float body = size * q * dots, soft = .0034 * abs(1. / (near + y) - .154) / .311 * dots, all = sqrt(body * body + soft * soft), l = min(length(go), 3. * all), white = mix(.55, 1., sqrt(k.z)) * exp(-.045 * y) * body * body / (all * all);
      float thick = .5 + .5 * sin(2.9 * (e.x * wide) + 1.3 * y + 2. * sin(2.3 * g.y * high + .9 * y)); if (g.x > mix(.34, 1., thick)) white = 0.;                       // it comes in thicker and thinner patches, as it does
      if (all < 1.7) { white *= all * all / 2.89; all = 1.7; }                                            // smaller than a dot of the screen, so it is fainter instead
      white *= all / (all + .8 * l); gl_PointSize = 2.1 * all + l + 2.; s.y += E; gl_Position = vec4((s - vec2(box.x, box.y - box.w)) / box.zw * 2. - 1., 0, 1);
      a = vec4(length(go) > 1e-4 ? normalize(go) : vec2(0, -1), l, gl_PointSize); b = vec4(floor(e.y * 64.), e.z * T, all, log2(max(30. / all, 12. * soft / all))); float in_ = 3.2 / (3.2 + y); c = vec3(white, white * in_ * in_, 0);
    }`;
  const FLAKE = `#version 300 es
    precision highp float; uniform sampler2D flake; flat in vec4 a; flat in vec4 b; flat in vec3 c; out vec4 o;
    void main() {
      vec2 q = (gl_PointCoord - .5) * vec2(a.w, -a.w); q -= a.xy * clamp(dot(q, a.xy), -.5 * a.z, .5 * a.z); float m = cos(b.y), n = sin(b.y); q = mat2(m, n, -n, m) * q / b.z * .46875; if (max(abs(q.x), abs(q.y)) > .47) discard;
      o = vec4(c * textureLod(flake, (vec2(mod(b.x, 8.), floor(b.x / 8.)) + .5 + q) / 8., clamp(b.w, 0., 4.)).r, 1);
    }`;
  const ROOM = `#version 300 es
    precision highp float; in vec2 p; out vec4 o;
    uniform sampler2D day, fire, cover, lean, deep, spark, dial, woods, fog, falling, steam, glow, grain, shine, blaze, glass;
    uniform vec4 see, wall, woodsAt, filmAt, dialAt, burn, mug, pin, box, shineAt; uniform vec3 sway, keep, dayC, fireC, sparkC, dialC, outC, snowC, have; uniform vec2 eye, jump, aim, pinUp;
    uniform float near, expose, veil, tame, dusk, on, shift, fine, blur, steamy, coarse, keepDial, hold, dots, mirror, rolling, usual, worn;
    const float D = ${BACK.toFixed(2)}, E = ${EYES.toFixed(2)};
    float hash(vec2 q) { vec3 a = fract(vec3(q.xyx) * .1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
    vec3 lin(vec3 c) { return mix(c / 12.92, pow((max(c, 0.) + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
    vec2 back(vec2 s, float y) { vec2 q = s - vec2(0, E); return D / (D + y) * (eye + (q - eye) * (near + y) / near) + vec2(0, E); }     // something y metres behind the wall that shows at s now: where it was in the picture that was taken
    vec2 on_(vec2 a) { return vec2((a.x - wall.x) / wall.z, (wall.y - a.y) / wall.w); }
    float far(vec2 a) { return texture(deep, on_(a)).r * .5 - .15; }
    vec2 snow(vec2 s) { return texture(falling, vec2((s.x - box.x) / box.z, 1. - (box.y - s.y) / box.w)).rg; }                          // how much falling snow is here, and how much of it is near enough to catch the fire
    vec3 view(vec2 w, float soft) {                                                                       // the woods, and the fog moving through them
      vec3 c = textureLod(woods, vec2((w.x - woodsAt.x) / (woodsAt.z - woodsAt.x), (woodsAt.y - w.y) / (woodsAt.y - woodsAt.w)), soft).rgb; vec2 f = vec2((w.x - filmAt.x) / (filmAt.z - filmAt.x), (filmAt.y - w.y) / (filmAt.y - filmAt.w));
      c += (texture(fog, f).r - .502) * .83 * smoothstep(.0, .12, f.y) * have.x; c = lin(c); float l = dot(c, vec3(.2126, .7152, .0722)); return mix(vec3(l), c, mix(tame, 1., smoothstep(.0, .42, l))) * outC;
    }
    vec3 film(vec3 x) { vec3 t = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); return clamp(t, 0., 1.); }
    void main() {
      vec2 s = vec2(see.x + p.x * see.z, see.y - p.y * see.w), a = s; float y = 0.; for (int i = 0; i < 3; i++) { y = far(a); a = back(s, y); }
      vec2 u = on_(a); if (a.y < -1.02) u = on_(vec2(a.x, -2.04 - a.y));                                    // a tall phone sees a little past the lowest log, so that one is closed off to its full thickness and the wall carries on below it
      float lens = max(shift, log2(max(1e-6, .0015 * dots * (1. - .8 * min(1., blur)) * smoothstep(.55, 1.15, length((s - vec2(0, .44)) * vec2(1., 1.25))))));                  // with the focus out in the snow, the curtains and the walls are a hair soft
      float c = texture(cover, u, lens).r; vec3 x = texture(day, u, lens).rgb * keep.x * dayC; vec2 k6 = vec2(u.x, clamp(u.y, .001, .999) * .5);                         // lean: every spot in the room sees the flames from its own side, past its own edges. six pictures of that, mixed by what the filmed flames were doing just then, are how much firelight falls here now
      float side = min(1.06, see.z * .5 + .08), play = (1. - smoothstep(side - .36, side, abs(a.x + .03))) * (1. - smoothstep(.92, 1.15, a.y)) * smoothstep(-.17, -.03, a.y);          // the flames play on the inside of the curtains, the frame and the sill, and on nothing else. the wall around them is lit by the embers and by the whole warm room, and that holds still. a narrow screen sees less of the wall, so there it stops sooner, and whatever is at the edge of a screen holds still
      float slip = dot(burn.yzw, 2. * texture(lean, k6).rgb - 1.) + dot(sway, 2. * texture(lean, k6 + vec2(0, .5)).rgb - 1.), up = smoothstep(.16, .42, a.y), flame = max(0., 1. + play * ((burn.x - 1.) * mix(.6, 1., up) + 1.25 * slip / (1. + 6. * abs(slip)) * mix(.33, 1., up)));             // a slip of light through a narrow gap would jump about, so the most it can do is held back. down among the things on the sill the shadows move about a third as far, because there are so many of them close together
      x += texture(fire, u, lens).rgb * keep.y * exp(.24 * a.x) * (outC * dusk + fireC * flame);           // the light a warm room throws back evens the wall out a little, from the side by the fire to the far one
      if (mirror > 0.) { vec2 e = vec2(a.x - shineAt.x, shineAt.y - a.y) / shineAt.zw; if (all(greaterThan(e, vec2(0))) && all(lessThan(e, vec2(1)))) {                    // the lantern, the mug and the radio mirror the flames themselves. for every spot on them it was worked out where in the hearth it looks, and how sharply
        vec3 k = texture(shine, vec2(e.x, e.y * .5)).rgb; if (k.b > .004) { float f = rolling > .5 ? dot(textureLod(blaze, k.rg, texture(shine, vec2(e.x, .5 + e.y * .5)).r * 8.).rgb, vec3(.213, .715, .072)) : usual; x += mirror * k.b * k.b * (fireC * f * mix(vec3(1.13, .97, .62), vec3(1.02, 1., .86), smoothstep(.1, .7, f)) + outC * dusk * usual); } } }
      if (sparkC.r > 0.) { vec3 e = vec3(.012), k = clamp((texture(fire, u, lens).rgb + e) / (texture(fire, u, 1.6).rgb + e), .55, 1.8); x += texture(spark, u).rgb * k * keep.z * sparkC; }          // that picture is half the size, so it borrows the fine print from the firelight
      vec2 gx = dFdx(u), gy = dFdy(u); if (a.y > 1.44) {                                                   // and a little past the top one. that would be the same log turned over, so it takes its grain from further along
        vec2 v = u - vec2(.62 / wall.z, 0); vec3 e = vec3(.004); x *= mix(vec3(1), clamp((textureGrad(fire, v, gx, gy).rgb + e) / (textureLod(fire, v, 4.6).rgb + e) * (textureLod(fire, u, 4.6).rgb + e) / (textureGrad(fire, u, gx, gy).rgb + e), .2, 4.), smoothstep(1.462, 1.512, a.y + .008 * sin(a.x * 9.) + .005 * sin(a.x * 27.)));
      }
      vec2 n0 = a - pin.xy; float line = 0.;                                                               // the radio's needle. where it points, how far along it we are, and its shadow on the card
      if (dot(n0, n0) < .0016) {
        mat2 to = inverse(mat2(pin.zw, pinUp)); vec2 r = to * n0, w = to * (n0 - vec2(.0030, -.0008)); float l = dot(r, aim), b = abs(dot(r, vec2(aim.y, -aim.x))), l2 = dot(w, aim), b2 = abs(dot(w, vec2(aim.y, -aim.x))), hub = smoothstep(.066, .080, length(r)), aa = max(fine, .006);
        line = smoothstep(aa, -aa, b - mix(.030, .011, clamp(l / .84, 0., 1.))) * smoothstep(.86 + aa, .86 - aa, l) * smoothstep(-.24 - aa, -.24 + aa, l) * hub; float shade = smoothstep(.055, -.02, b2 - .015) * smoothstep(.90, .82, l2) * smoothstep(-.28, -.20, l2) * hub;
        x *= mix(1., .62, shade * (1. - line)); x *= mix(vec3(1), vec3(.40, .062, .050), line);
      }
      if (on > 0.) { vec2 e = vec2(a.x - dialAt.x, dialAt.y - a.y) / dialAt.zw; if (all(greaterThan(e, vec2(0))) && all(lessThan(e, vec2(1)))) x += texture(dial, e).rgb * keepDial * dialC * on * (1. - .93 * line); }
      vec2 g = back(s, .2215); g = vec2((g.x + .64) / 1.28, (.91 - g.y) / .81); vec2 g1 = clamp(g, 0., 1.);                                                   // six panes of old glass. none is flat, so each bends the view its own way, and there are dust and dried drips on them
      float here = worn * step(abs(g.x - .5), .5) * step(abs(g.y - .5), .5) * smoothstep(.12, .19, y); vec3 pane = texture(glass, vec2(g1.x, g1.y * .9)).rgb; vec3 sheet = textureLod(glass, vec2((8. + g1.x * 205.) / 2048., (1303. + g1.y * 130.) / 1440.), 0.).rgb; vec2 bend = worn * (sheet.rg - .5) * .024;
      vec2 w = D / near * (s - vec2(0, E) - eye) + vec2(0, E); float size = log2(float(textureSize(woods, 0).x) / 2970.);                                       // the woods come small first and then large, and must look just as soft in both
      if (c < .998) {
        vec2 v = w + bend, m = s + bend * .7; vec3 out_; vec2 fall;
        if (blur > .02) {                                                                                 // out of focus: many looks through a wide lens
          out_ = vec3(0); fall = vec2(0); float t = 6.2832 * hash(gl_FragCoord.xy + jump); for (int i = 0; i < 14; i++) { float r = sqrt((float(i) + .5) / 14.) * blur * .020; vec2 k = r * vec2(cos(t), sin(t)); t += 2.39996; out_ += view(v + k, max(1. + 2.4 * blur, coarse)); fall += snow(m + k); } out_ /= 14.; fall /= 14.;
        } else { out_ = view(v, coarse); fall = snow(m); } out_ *= mix(vec3(1), mix(vec3(.91, .965, .94), vec3(1), sheet.b), worn);
        out_ = mix(out_, mix(snowC, out_ * .80, smoothstep(.20, .46, dot(out_, vec3(.21, .72, .07)))), clamp(fall.r * have.y, 0., 1.)) + fireC * burn.x * .085 * fall.g * have.y;          // white against the trees, a little darker than the bright fog, as falling snow is
        x += out_ * (1. - c);
      }
      float all = here * pane.r * (1. - .8 * c); if (all > .003) x = mix(x, mix(view(w, 8.5 + size), view(vec2(w.x * .6, .80), 8.5 + size), .38) * .95, all);                              // dust scatters the light, so you see all of the outside at once through it
      x += pane.b * here * (1. - .8 * c) * vec3(.27, .26, .25) * (outC * dusk + fireC * flame);          // and a little of the fire comes back off them. in front of snow, which is as pale as they are, you hardly see them
      if (steamy > 0.) { vec2 q = back(s, .04) - mug.xy; float h = max(0., (q.y - .004) / mug.w), rim = .0062 - .0085 * sqrt(max(0., 1. - q.x * q.x / .00156)); vec2 v = vec2(.5 + q.x / mug.z / (1. + .3 * h), 1. - h);                 // the steam. it comes off the whole face of the coffee, behind the near edge of the cup, and thins as it climbs until there is none
        if (h < .8 && abs(v.x - .5) < .5 && q.y > rim) { float r = .004 + .010 * h, t = 0.; for (int i = 0; i < 4; i++) { float k = textureLod(steam, v + r * vec2(float(i & 1) - .5, float(i >> 1) - .5), 0.).r; t += k * k; }
          t *= .25 * steamy * smoothstep(0., .017, q.y - rim) * (1. - smoothstep(.20, .76, h)); x = mix(x, outC * vec3(.46, .55, .64) * mix(.55, 1., smoothstep(.0, .4, h)) + fireC * burn.x * mix(.105, .045, min(1., h * 2.)), t); } }
      x += texture(glow, on_(s)).rgb * outC * veil; x *= expose;
      x *= hold;                                                                                          // and nothing here darkens the edges of the screen. the wall goes on past them, as lit as the rest of it
      vec3 t = film(x); t = mix(t * 12.92, 1.055 * pow(max(t, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, t));
      float n = texture(grain, (gl_FragCoord.xy / max(1., coarse + 1.) + jump) / 256.).r - .5, lum = dot(t, vec3(.3, .6, .1)); t += n * mix(.014, .009, smoothstep(.0, .7, lum)) * have.z * smoothstep(0., .02, hold); o = vec4(t, 1);
    }`;

  function make(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) return null;
    function program(v, f) {
      const q = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, src]) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(q, s); });
      gl.linkProgram(q); if (!gl.getProgramParameter(q, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(q));
      const at = {}; for (let i = 0, n = gl.getProgramParameter(q, gl.ACTIVE_UNIFORMS); i < n; i++) { const u = gl.getActiveUniform(q, i).name.replace('[0]', ''); at[u] = gl.getUniformLocation(q, u); } return { q, at };
    }
    const room = program(FILL, ROOM), snow = program(SNOW, FLAKE), none = gl.createVertexArray(), tex = {}, size = {}, air = { t: gl.createTexture(), f: gl.createFramebuffer(), w: 0, h: 0 };
    // kind: light is kept as light, one is a single number, plain is as it comes, grain is film grain, film is a frame of a moving picture, blaze is one that also gets blurred in steps, flake is the sheet of cut-out snowflakes
    function texture(name, pic, kind) {
      const film = kind === 'film' || kind === 'blaze', t = film && tex[name] ? tex[name] : gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      if (film && tex[name] && size[name] === pic.videoWidth) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, pic); if (kind === 'blaze') gl.generateMipmap(gl.TEXTURE_2D); return; }        // the whole picture each time. Safari does this in a blink, and takes thirty times as long if asked to fill in the old one
      if (kind === 'light') gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, pic); else if (kind === 'one' || kind === 'flake') gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, pic); else if (kind === 'grain') gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, pic); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, pic);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, kind === 'grain' ? gl.REPEAT : kind === 'light' ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, kind === 'grain' ? gl.REPEAT : kind === 'light' ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (kind === 'grain' || kind === 'film') gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); else { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
      if (tex[name] && tex[name] !== t) gl.deleteTexture(tex[name]); tex[name] = t; size[name] = pic.videoWidth || pic.width || 0;
    }
    { const n = 256, r = Float32Array.from({ length: n * n }, () => Math.random() + Math.random() + Math.random() - 1.5), at = (i, j) => r[((j + n) % n) * n + (i + n) % n], d = new Uint8Array(n * n);
      for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) d[k] = Math.max(0, Math.min(255, 127.5 + 78 * (at(i, j) + .45 * (at(i - 1, j) + at(i + 1, j) + at(i, j - 1) + at(i, j + 1))))); texture('grain', d, 'grain'); }
    const empty = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, empty); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const NAMES = ['day', 'fire', 'cover', 'lean', 'deep', 'spark', 'dial', 'woods', 'fog', 'falling', 'steam', 'glow', 'grain', 'shine', 'blaze', 'glass'], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const STILL = { been: new Float32Array(12), gust: new Float32Array(12) };
    // the falling snow is drawn first, by itself, on a sheet as fine as the screen
    function fall(m, dot) {
      const k = Math.min(1, 2048 / (PANES[2] * dot)), w = Math.max(2, Math.round(PANES[2] * dot * k)), h = Math.max(2, Math.round(PANES[3] * dot * k)), u = snow.at; gl.bindTexture(gl.TEXTURE_2D, air.t);
      if (air.w !== w || air.h !== h) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(e => gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE)); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(e => gl.texParameteri(gl.TEXTURE_2D, e, gl.LINEAR)); air.w = w; air.h = h; gl.bindFramebuffer(gl.FRAMEBUFFER, air.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, air.t, 0); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, air.f); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(snow.q); gl.bindVertexArray(none); gl.bindTexture(gl.TEXTURE_2D, tex.flake); gl.uniform1i(u.flake, 0);
      const now = (m.now || 0) + 40, hour = Math.floor(now / 3600); gl.uniform1f(u.t, now - hour * 3600); gl.uniform1f(u.hour, hour); gl.uniform1f(u.near, m.near); gl.uniform1f(u.dots, dot * k); { const a = m.air || STILL; gl.uniform1f(u.gone, m.air ? a.gone : m.drift || 0); gl.uniform1fv(u.been, a.been); gl.uniform1fv(u.gust, a.gust); } gl.uniform2fv(u.eye, m.eye); gl.uniform4fv(u.box, PANES);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.drawArrays(gl.POINTS, 0, FLAKES); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); tex.falling = air.t;
    }
    // m: see is what the screen shows (left, top, wide, high). near is how far we stand from the wall now, and eye how far the head has moved. burn is how bright the fire is against its usual, and how much of each of the six pictures of moving light to mix in.
    // air is the wind: how far it has carried the snow, and how hard it blew over the last three seconds.
    // heat is how well the fire has caught. spark is the match. dawn goes from 0 to 1 over the morning. blur is how far out of focus the woods are. on is the light behind the radio's dial, and point the way its needle points
    function draw(m) {
      if (gl.isContextLost() || !tex.day || !tex.cover || !tex.woods || !tex.deep) return false;
      const W = canvas.width, H = canvas.height, dot = W / m.see[2], u = room.at, P = PLACES, L = LOOK; gl.activeTexture(gl.TEXTURE0); if (tex.flake) fall(m, dot); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.bindVertexArray(none); gl.useProgram(room.q); gl.uniform4fv(u.box, PANES);
      NAMES.forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n] || empty); gl.uniform1i(u[n], i); });
      const heat = m.heat || 0, low = Math.min(1, heat * 1.35), fc = mix(L.ember, L.fire, Math.sqrt(low)).map(v => v * heat), dawn = m.dawn || 0, lit = tex.fire && tex.lean ? 1 : 0, sp = tex.spark ? m.spark || 0 : 0;
      gl.uniform4fv(u.see, m.see); gl.uniform4f(u.wall, WALL.left, WALL.top, WALL.wide, WALL.high); gl.uniform4fv(u.woodsAt, WOODS); gl.uniform4fv(u.filmAt, FILM); gl.uniform4fv(u.dialAt, DIAL); { const b = m.burn; gl.uniform4f(u.burn, b[0], b[1] || 0, b[2] || 0, b[3] || 0); gl.uniform3f(u.sway, b[4] || 0, b[5] || 0, b[6] || 0); } gl.uniform4fv(u.shineAt, SHINE); gl.uniform1f(u.usual, USUAL); gl.uniform1f(u.mirror, tex.shine ? L.mirror : 0); gl.uniform1f(u.rolling, tex.blaze ? 1 : 0); gl.uniform1f(u.worn, tex.glass ? 1 : 0); gl.uniform3f(u.keep, KEEP.day, KEEP.fire, KEEP.spark); gl.uniform1f(u.keepDial, KEEP.dial);
      gl.uniform3fv(u.dayC, mix(L.day, L.dawn, dawn)); gl.uniform3fv(u.fireC, fc.map(v => v * lit)); gl.uniform3fv(u.sparkC, L.spark.map(v => v * sp)); gl.uniform3fv(u.dialC, L.dial); gl.uniform3fv(u.outC, mix(L.out, L.outDawn, dawn)); gl.uniform3fv(u.snowC, mix(L.snow, [.66, .76, .92], dawn)); gl.uniform3f(u.have, tex.fog ? 1 : 0, tex.falling ? 1 : 0, L.grain);
      gl.uniform2fv(u.eye, m.eye); gl.uniform1f(u.near, m.near); gl.uniform1f(u.expose, L.expose); gl.uniform1f(u.tame, L.tame); gl.uniform1f(u.dusk, lit * L.dusk); gl.uniform1f(u.veil, tex.glow ? L.veil : 0); gl.uniform1f(u.on, tex.dial ? m.on : 0); gl.uniform1f(u.shift, -.5); gl.uniform1f(u.dots, dot); gl.uniform1f(u.blur, m.blur || 0); gl.uniform1f(u.hold, m.hold === undefined ? 1 : m.hold);
      gl.uniform1f(u.coarse, Math.max(0, Math.log2(2106 / dot * (size.woods / 2970)) + .35)); gl.uniform1f(u.steamy, tex.steam && P.mug ? L.steam * (1 + .85 * heat) : 0); gl.uniform4f(u.mug, P.mug ? P.mug[0] : 0, P.mug ? P.mug[1] : 0, .161, .149);
      const n = P.needle || [9, 9, 1, 0, 0, 1]; gl.uniform4f(u.pin, n[0], n[1], n[2], n[3]); gl.uniform2f(u.pinUp, n[4], n[5]); const aim = (m.point || 0) * Math.PI / 180; gl.uniform2f(u.aim, Math.sin(aim), Math.cos(aim)); gl.uniform1f(u.fine, .75 / dot / n[2]); const j = Math.floor((m.now || 0) * 18); gl.uniform2f(u.jump, (j * 97.3) % 256, (j * 53.9) % 256);
      gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
    }
    return { gl, draw, texture, tex, air, most: gl.getParameter(gl.MAX_TEXTURE_SIZE) };
  }
  window.oldWindow = { make, WALL, LOOK, PLACES, BACK, EYES };
})();
