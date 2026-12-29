(function () {
  'use strict';
  const root = document.documentElement, el = id => document.getElementById(id), stage = el('stage'), scene = el('scene'), hands = el('hands'), canvas = el('window'), still = el('still'), warm = el('warm'), icons = el('icons'), controls = el('controls');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), between = (v, a, b) => Math.min(b, Math.max(a, v)), smooth = t => { t = between(t, 0, 1); return t * t * (3 - 2 * t); };
  const { WALL, PLACES, BACK, EYES, make } = window.oldWindow, base = [0, 0, 1, 1], see = [0, 0, 1, 1];

  // One room for every screen, seen straight on. The window stays in the middle and its top always shows.
  const SHOTS = [[.42, -.685, 1.66, 1.345], [.5625, -.685, 1.45, 1.345], [.75, -.76, 1.40, 1.52], [1, -.90, 1.36, 1.80], [1.333, -1.06, 1.31, 2.12], [1.6, -1.06, 1.175, 2.12], [1.778, -1.17, 1.17, 2.34], [2.39, -1.53, 1.16, 3.06]];   // shape of the screen, then left, top and width of what it sees, in metres
  let sharp = 1, k0 = 1, wide = 1, tall = 1, slim = false, mute = false, lying = false, stale = true, view = null, ready = 0, fine = false, near = BACK * 1.045, handed = 0;          // sharp drops a little on a machine that can't keep up
  const follow = s => { scene.style.transform = hands.style.transform = `translate(${((WALL.left * s - base[0]) * k0).toFixed(1)}px, ${((base[1] - EYES - (WALL.top - EYES) * s) * k0).toFixed(1)}px) scale(${s.toFixed(4)})`; stand(s); };     // the still picture and the places you can touch keep step with the camera
  // A phone always gets the wide view. A page can't turn an iPhone's screen, so while the phone is upright the whole stage lies on its side, top to the right, and is the right way up once the phone is turned. If the phone turns its own screen, the page is simply wide.
  const finger = matchMedia('(hover: none) and (pointer: coarse)'), spot = e => lying ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
  function fit() {
    const iw = innerWidth, ih = innerHeight; lying = finger.matches && ih > iw && iw < 600; root.classList.toggle('lying', lying); const sw = wide = lying ? ih : iw, sh = tall = lying ? iw : ih; stage.style.width = sw + 'px'; stage.style.height = sh + 'px'; stage.style.transform = lying ? `translateX(${iw}px) rotate(90deg)` : '';
    const a = sw / sh, last = SHOTS[SHOTS.length - 1]; let i = 1; while (i < SHOTS.length - 1 && a > SHOTS[i][0]) i++;
    const p = SHOTS[i - 1], q = SHOTS[i], t = between((a - p[0]) / (q[0] - p[0]), 0, 1), [, x, y, w0] = p.map((v, n) => v + (q[n] - v) * t), w = a > last[0] ? w0 * a / last[0] : w0; k0 = sw / w; base[0] = a > last[0] ? -w / 2 : x; base[1] = y; base[2] = w; base[3] = sh / k0;
    hands.style.width = WALL.wide * k0 + 'px'; hands.style.height = WALL.high * k0 + 'px'; scene.style.width = WALL.wide * k0 + 'px'; scene.style.height = WALL.high * k0 + 'px'; 
    lay(); follow(still.hidden ? BACK / near : 1);
    const dots = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6.2e6 / (sw * sh))) * sharp, cw = Math.round(sw * dots), ch = Math.round(sh * dots); if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; } stale = true;
  }
  // The radio's controls: one strip under it, drawn where it stands at 2400 dots to the metre. On a small screen it's made bigger than the radio, so a finger can find the keys.
  // A phone gets one without the slider, because the phone's own buttons set the volume there.
  const DRAWN = 2400, zone = [0, 0, 0, 0], least = matchMedia('(hover: none)').matches ? 740 : 640;
  function lay() { slim = mute || (finger.matches && Math.min(wide, tall) < 600); root.classList.toggle('slim', slim); }
  function stand(s) {
    const u = Math.max(least, k0) * s, q = u / DRAWN, X = x => (x * s - base[0]) * k0, Y = z => (base[1] - EYES - (z - EYES) * s) * k0, [l, t, r] = PLACES.radio, half = (slim ? .223 : .172) * u, high = (slim ? .066 : .105) * u;
    const x = between(X((l + r) / 2), half + 9, Math.max(half + 9, wide - half - (lying ? (el('full').hidden ? 9 : 62) : 80))), y = Math.min(Y(-.034), tall - high - 8); el('bar').style.transform = `translate(${(x - (.4716 - .28) * DRAWN * q).toFixed(1)}px, ${(y - (-.020 + .034) * DRAWN * q).toFixed(1)}px) scale(${q.toFixed(5)})`;
    const m = Math.max(30, .05 * k0); zone[0] = Math.min(X(l), x - half) - m; zone[1] = Math.min(Y(t + .03), y) - m; zone[2] = Math.max(X(r), x + half) + m; zone[3] = y + high + m;        // the area around the radio where the controls come up
  }
  addEventListener('resize', fit);
  { const put = (id, [l, t, r, b], x = 0, y = x) => { const s = el(id).style; s.left = (l - x - WALL.left) / WALL.wide * 100 + '%'; s.top = (WALL.top - t - y) / WALL.high * 100 + '%'; s.width = (r - l + 2 * x) / WALL.wide * 100 + '%'; s.height = (t - b + 2 * y) / WALL.high * 100 + '%'; };
    put('box', PLACES.matches, .006, matchMedia('(hover: none)').matches ? .026 : .006); put('set', PLACES.radio); }
  fit();

  // The pictures arrive small first, so the window is there quickly, and then again in full detail on a screen that can show it
  // In some closed frames a page may not fetch its own files, but may still show them as pictures, so there is a second way in
  let shown = false; const asPicture = async src => { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = src; await i.decode(); return i; };
  async function picture(name) {
    for (let tries = 0; ; tries++) try {
      if (shown) return await asPicture(name);
      const r = await fetch(name).catch(() => { shown = true; }); if (shown) return await asPicture(name); if (!r.ok) throw new Error(name); const b = await r.blob();
      try { return await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); } catch (e) { const u = URL.createObjectURL(b), i = await asPicture(u); URL.revokeObjectURL(u); return i; }
    } catch (e) { if (tries > 2) throw e; await new Promise(d => setTimeout(d, 1200 * (tries + 1))); }
  }
  const KIND = { day: 'light', fire: 'light', spark: 'light', glow: 'light', dial: 'light', flake: 'flake', cover: 'one', deep: 'one', lean: 'plain', shine: 'plain', woods: 'plain', glass: 'plain' };
  async function hang(list) { await Promise.all(list.map(async ([n, f]) => { const pic = await picture(f); if (!view) return; view.texture(n, pic, KIND[n]); if (pic.close) pic.close(); })); stale = true; }

  // The moving pictures: drifting fog and steam, each lifted off a real film
  // A shared page runs in a closed frame, where a film may only be drawn if it was asked for the right way. If even that is refused, the whole film is fetched first and played from here.
  const REELS = {}, reel = src => { const v = document.createElement('video'), r = { v, src, seen: -1, want: false, whole: false, bad: false }; v.crossOrigin = 'anonymous'; v.muted = v.defaultMuted = v.playsInline = v.loop = true; ['muted', 'playsinline'].forEach(a => v.setAttribute(a, '')); v.preload = 'auto'; v.addEventListener('error', () => whole(r)); v.src = src; return r; };
  const roll = r => { r.want = true; if (r.v.paused && !document.hidden) { const p = r.v.play(); if (p) p.catch(() => {}); } }, halt = r => { r.want = false; r.v.pause(); };
  async function whole(r) {
    if (r.whole) { r.bad = true; return; } r.whole = true;
    try { const x = await fetch(r.src); if (!x.ok) throw new Error(r.src); r.v.src = URL.createObjectURL(await x.blob()); r.seen = -1; if (r.want) roll(r); } catch (e) { r.bad = true; }
  }
  const PACE = .62;                                                         // a big log fire moves slower than the small one that was filmed, and a slow one is easier to sit with
  function reels() { if (REELS.fog) return; REELS.fog = reel('fog.mp4'); REELS.steam = reel('steam.mp4'); REELS.blaze = reel('blaze.mp4'); REELS.blaze.v.defaultPlaybackRate = REELS.blaze.v.playbackRate = PACE; for (const n in REELS) roll(REELS[n]); }
  function films() { for (const n in REELS) { const r = REELS[n], v = r.v; if (r.bad || v.readyState < 2 || v.currentTime === r.seen) continue; r.seen = v.currentTime; try { view.texture(n, v, n === 'blaze' ? 'blaze' : 'film'); } catch (e) { whole(r); } } }
  const nudge = () => { for (const n in REELS) if (REELS[n].want && REELS[n].v.paused && !REELS[n].v.ended) roll(REELS[n]); };       // a phone saving its battery won't roll film until someone touches the screen

  // How a real fire's light rose and fell, and how it leaned. The same film plays in the lantern, the mug and the radio, so what you see in them and what moves on the walls is one fire
  const beat = window.fireBeat ? Object.assign(window.fireBeat, { d: Uint8Array.from(atob(window.fireBeat.w), c => c.charCodeAt(0)) }) : null;
  async function open_() {
    try {
      view = make(canvas); if (!view) throw new Error('no picture');
      const pane = hang([['glass', 'glass-s.jpg']]).catch(() => {});                                // the damp and the dust on the glass. worth a short wait, but a window is still a window without it
      await hang([['day', 'day-s.jpg'], ['cover', 'cover-s.jpg'], ['deep', 'deep.png'], ['woods', 'woods-s.jpg'], ['glow', 'glow.jpg']]); hang([['flake', 'flakes.png']]).catch(() => {}); reels(); await Promise.race([pane, new Promise(d => setTimeout(d, 2500))]);
      if (!ready) ready = performance.now(); await hang([['fire', 'fire-s.jpg'], ['lean', 'lean.jpg'], ['spark', 'spark.jpg']]); hang([['shine', 'shine.png']]).catch(() => {}); await hang([['dial', 'dial.jpg']]);
      if (canvas.width / base[2] > 760 && view.most >= 4500 && Math.min(innerWidth, innerHeight) > 600) { await hang([['day', 'day.jpg'], ['cover', 'cover.jpg']]); await Promise.all([hang([['woods', 'woods.jpg']]), hang([['glass', 'glass.jpg']]).catch(() => {})]); await hang([['fire', 'fire.jpg']]); fine = true; }
    } catch (e) { if (!ready) { view = null; canvas.remove(); [still, warm].forEach(i => { i.src = i.dataset.src; i.hidden = false; }); follow(1); hung(); shown_(); } }      // no way to draw it live here, so hang two photographs, one dark and one by the fire
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); view = null; });
  canvas.addEventListener('webglcontextrestored', () => { for (const n in REELS) REELS[n].seen = -1; fine = false; open_(); });

  // The fire. A match, a little kindling, then the logs. The way it flickers is the way a real one did
  let lit = false, tended = false, turned = -1e6, from = 0, heat = 0, spark = 0, rhythm = 0, before = 0, lamp = 0, point = 0, slow = 0, count = 0, last = 0, blur = 1, drift = Math.random(), began = 0, glow_ = '';
  const eye = [0, 0], noise = (t, s) => { const i = Math.floor(t), f = t - i, n = k => { const r = Math.sin((k + s) * 127.1) * 43758.5453; return r - Math.floor(r); }, u = f * f * (3 - 2 * f); return (n(i) * (1 - u) + n(i + 1) * u) * 2 - 1; };
  // The wind. One wind for everything out there: it carries the snow, and is what you hear. The firs hold still, because bending a photograph of a tree only warps it. The gusts come and go the way they did in five minutes of a real recording, the same one the sound is made from (sound/rhythm.py). How hard it blew every half second, one letter each
  const GUSTS = '0zxtqmiebZXVVXZdghgdZXVUUTSRQQQRRRQPONMLMNNLKKLNOOPQTWZaabbbbbbYVSPMMNPSVXZabccccbZWSPPRTUUVZgloqpnjfaVRNLJJKKKLNPQRSTUVVWWWXafnv01xqljjlquuqjcVOHDBBBBCCAAAAAAADHIJJIGDCCDCCDHMSYdhjjlortvxz0111zupmnpsuwwwwvspnljihfeefhknpqruwxvuuw02343320xvuutrpnnmnnmmlkjiiklopqqrqomjgedcbZXWXZaZYWUQNKJKMPRSTUUUUVXabaYYZdinsxzyvspmkjkmprqomjgdZYZejmlifeefgfcZVRPPONOQRRRRRRRRSRRSVYaaZXVSOKHFEEGILOQQQPPQRSTWadfhikkigdaZaaaZYWVWXXWVWWVVXYYYXXYZbhpy6///////950upmkhfeeeefhiihghjnrvxyywtpmifeeeddcaYYbfiloqqnkgcXUSQOMLKLMOPQQRRQPNNPQQOLJHHJMPQSVaeghghiiknopppnmmnnmjgeedcaXVTTSSTTUVUTRRUYchmrvx', BLEW = Array.from(GUSTS, c => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.indexOf(c) / 63), pace = k => .20 + .28 * Math.pow(k, 1.2), miles = [0];                  // pace: how fast the snow is carried, in metres a second
  BLEW.forEach((k, i) => miles.push(miles[i] + .25 * (pace(k) + pace(BLEW[(i + 1) % BLEW.length]))));
  const hour0 = [59, 87, 106, 149, 210, 226][Math.floor(Math.random() * 6)];                             // it is blowing when you get there, and the first gust is about five seconds off
  function wind(t) { const n = BLEW.length, x = Math.max(0, t) * 2, turn = Math.floor(x / n), k = x - turn * n, i = Math.floor(k), f = k - i, a = BLEW[i], b = BLEW[(i + 1) % n]; return [a + (b - a) * f, turn * miles[n] + miles[i] + .5 * f * (pace(a) + .5 * f * (pace(b) - pace(a)))]; }
  function air_(t) {                                                       // t: seconds of wind. what the picture needs to know about it
    const now = wind(t), been = new Float32Array(12), gust = new Float32Array(12); for (let i = 0; i < 12; i++) { const w = wind(t - i / 4); been[i] = now[1] - w[1]; gust[i] = w[0]; }
    return { gone: now[1], been, gust };
  }
  function light(yes) { if (yes === lit) return; lit = yes; tended = true; from = heat; turned = performance.now(); say(); crackle(); if (!still.hidden) hung(); }
  function hung() { warm.classList.toggle('lit', lit); controls.style.setProperty('--heat', lit ? 1 : 0); }
  function burning(t) {                                                // how well it has caught, some seconds after it was lit or put out
    const k = t - turned / 1000; if (calm.matches) return lit ? 1 : 0; if (!lit) return from * (.86 * Math.exp(-k / 1.0) + .14 * Math.exp(-k / 4.5)); const kindling = .27 * smooth((k - .85) / 1.9) * (1 + .07 * noise(k * 3, 3) * (1 - smooth((k - 2) / 3)));
    return Math.max(from * Math.exp(-k / 2), kindling + .73 * smooth((k - 2.7) / 4.6));
  }
  function match(t) { const k = t - turned / 1000 - .17; if (!lit || calm.matches || k > 2.4 || k < 0) return 0; return (k < .34 ? 1.02 * smooth(k / .34) : 1.02 - .27 * smooth((k - .34) / .5)) * (1 + .04 * noise(k * 4, 8)) * (1 - smooth((k - 1.25) / 1.0)) * (1 - .8 * from); }          // it comes up softly and without a sound
  function flames(at_) {                                                     // how bright the fire is against its usual, and how its light is spread about the room. it's read off a real fire, and nothing in it is made up
    if (calm.matches || !beat) return [1]; const x = (at_ !== undefined ? at_ * PACE : rhythm) * beat.fps % beat.n, i = Math.floor(x), f = x - i, j = (i + 1) % beat.n, n = beat.lo.length;
    return beat.lo.map((lo, c) => lo + (beat.hi[c] - lo) * (beat.d[i * n + c] * (1 - f) + beat.d[j * n + c] * f) / 255);
  }
  function keepTime(dt) {                                                    // the light and the little film of the same fire that the lantern and the mug mirror keep in step, without ever jumping
    const r = REELS.blaze, all = beat ? beat.n / beat.fps : 1; rhythm = (rhythm + dt * PACE) % all; if (!r || !(r.seen >= 0) || r.v.paused) return;
    const d = ((r.v.currentTime - rhythm) % all + all * 1.5) % all - all / 2; rhythm = heat < .05 ? r.v.currentTime % all : (rhythm + between(d, -.04 * dt, .04 * dt) + all) % all;
  }
  const MORNING = 25 * 60;                           // seconds from blue to the first real daylight, for anyone who stays
  function paint(ms) {
    const t = ms / 1000, s = near / BACK; see[0] = base[0] * s; see[1] = EYES + (base[1] - EYES) * s; see[2] = base[2] * s; see[3] = base[3] * s; const live = began ? t - began : 0;
    return view.draw({ see, now: calm.matches ? 0 : t, near, eye, burn: flames(), heat, spark, dawn: calm.matches ? .1 : smooth((live - 120) / MORNING), blur, on: lamp, point, drift, air: calm.matches ? null : air_(live + hour0) });
  }
  function step(ms) {
    requestAnimationFrame(step); const dt = Math.min(.1, (ms - before) / 1000 || 0); before = ms; if (!view || !ready || !view.tex.woods) return; const t = ms / 1000;
    if (!began) { began = t; canvas.style.opacity = 1; setTimeout(() => { scene.style.visibility = 'hidden'; }, calm.matches ? 0 : 1700); setTimeout(shown_, calm.matches ? 0 : 3000); }
    const live = t - began;
    const was = [heat, lamp, point, blur].join(), quiet = calm.matches, far = aims() - point; heat = burning(t); if (heat < .002) heat = 0; spark = match(t); lamp += ((radio.on ? 1 : 0) - lamp) * Math.min(1, dt * (radio.on ? 1.6 : 6)); point = quiet ? aims() : point + between(far * Math.min(1, dt * 3.2), -170 * dt, 170 * dt);
    if (quiet) { blur = 0; near = BACK; if (Math.abs(lamp - (radio.on ? 1 : 0)) < .01) lamp = radio.on ? 1 : 0; }
    else {
      const k = lit ? t - turned / 1000 : 99, to = k < 1.7 ? .5 : live < 1.7 ? 1 : 0; blur += (to - blur) * Math.min(1, dt * (to > blur ? 5 : 1.15)); if (blur < .021 && !to) blur = 0;                              // the eye goes to the match, then back out to the snow
      near = BACK * (1.045 - .090 * smooth(live / 170));                                      // you stand still, and only ever come a little closer to the glass
      keepTime(dt);
    }
    if (ms - handed > 200 || stale) { handed = ms; follow(BACK / near); if (air) air.wind(wind(live + hour0)[0]); const h = between(heat * (1 + 1.2 * (flames()[0] - 1)), 0, 1).toFixed(2); if (h !== glow_) controls.style.setProperty('--heat', glow_ = h); }
    if (!quiet) films(); else for (const n in REELS) if (REELS[n].want && !REELS[n].bad) { films(); stale = true; if (REELS[n].seen >= 0) halt(REELS[n]); }
    if (quiet && !stale && was === [heat, lamp, point, blur].join()) return; if (paint(ms)) stale = false;
    if (ms - last < 250) { count++; slow += ms - last; if (count === 120) { if (slow / count > 25 && sharp > .5) { sharp *= .82; fit(); } count = slow = 0; } } last = ms;      // if frames come late for a couple of seconds, draw a little less finely
  }

  if (matchMedia('(hover: none)').matches) root.classList.add('touch');

  // Sound. Nothing plays until someone touches the page.
  // Each sound keeps its own level here, because an iPhone ignores what a page asks for and always plays at the phone's volume.
  const sound = (id, gain) => ({ sound: el(id), level: 0, gain, step: 0 });
  let loud = .7, heard = false; const knob = () => Math.pow(loud, 1.7);                 // the radio's volume. bent so that even steps on the knob sound even
  const fire = { on: false }, outside = { on: false }, air = window.cabinSounds || null, radio = Object.assign(sound('radio-sound', knob), { on: false }), hiss = sound('static', () => knob() * .55), turnSound = sound('knob', () => .5);
  let muted = false, hush = 1, hushing = 0;
  const apply = s => { s.sound.volume = between(s.level * s.gain() * hush, 0, 1); }, start = s => { const p = s.sound.play(); if (p) p.catch(() => {}); return p; };
  function ease(s, to, secs, then) {
    clearInterval(s.step); const a = s.level, t0 = performance.now();
    const go = () => { const k = secs ? Math.min(1, (performance.now() - t0) / 1000 / secs) : 1; s.level = a + (to - a) * k; apply(s); if (k === 1) { clearInterval(s.step); if (then) then(); } };
    s.step = setInterval(go, 30); go();
  }
  const once = s => { s.level = 1; apply(s); try { s.sound.currentTime = 0; } catch (e) { /* first time */ } start(s); };
  function crackle() {                                                 // you hear the fire while it burns, and the snow falling all the time. the fire is a real one, left whole, and it never comes to an end
    const f = lit && heard; if (!air) return; if (f !== fire.on) { fire.on = f; air.fire(f, !f ? 1.6 : heat > .5 ? 5 : 6); } const under = lit || radio.on; if (heard && (!outside.on || outside.under !== under)) { air.outside(true, outside.on ? 5 : 2.6, under); outside.on = true; outside.under = under; }
  }

  // The radio. Changing the song turns the dial: this station sinks into quiet static, the needle moves over, and the next one comes up out of it
  const SONGS = [['Silent Night', 'silent-night', .30], ['O Tannenbaum', 'o-tannenbaum', .62], ['What Child Is This', 'what-child-is-this', .14], ['Lo, How a Rose E\u2019er Blooming', 'lo-how-a-rose', .78], ['O Holy Night', 'o-holy-night', .46], ['The First Nowell', 'the-first-nowell', .90], ['Coventry Carol', 'coventry-carol', .22], ['Carols of the Season', 'carols-of-the-season', .70], ['It Came Upon a Midnight Clear', 'midnight-clear', .38], ['O Little Town of Bethlehem', 'o-little-town', .84]];
  let at = 0, turn = 0, busy = false, misses = 0, changed = -1e6, slept = false; const aims = () => 222 * SONGS[at][2] - 118;          // where on the dial that station is, in degrees from straight up
  function dial() { el('song').textContent = radio.on ? 'Playing ' + SONGS[at][0] : ''; try { navigator.mediaSession.metadata = new MediaMetadata({ title: SONGS[at][0], artist: 'The old radio' }); } catch (e) { /* not every browser has it */ } }
  function tune(by, hand) {                       // hand: someone turned the dial. otherwise a song ended or the set was just switched on
    const mine = ++turn, t0 = performance.now(), s = radio.sound, same = by === 0 && s.src; at = (at + by + SONGS.length) % SONGS.length; busy = true; controls.classList.remove('tuned'); dial();
    try { hiss.sound.currentTime = Math.random() * 34; } catch (e) { /* it starts from the top */ } start(hiss); ease(hiss, 1, hand ? .45 : .9);
    const come = () => { const left = (hand ? 700 : 900) - (performance.now() - t0); setTimeout(() => { if (mine !== turn || !radio.on) return; busy = false; misses = 0; el('title').style.backgroundPositionY = -74 * at + 'px'; controls.classList.add('tuned'); ease(radio, 1, 1.3); ease(hiss, 0, 1.8, () => hiss.sound.pause()); }, Math.max(0, left)); };
    const load = () => {
      if (mine !== turn || !radio.on) return; if (!same) s.src = SONGS[at][1] + '.mp3'; s.addEventListener('playing', () => { if (mine === turn) come(); }, { once: true });
      const p = s.play(); if (p) p.catch(e => { if (mine !== turn || !radio.on || (e && e.name === 'AbortError')) return; if (e && e.name === 'NotAllowedError' || ++misses > 3) { flip(); return; } setTimeout(() => { if (mine === turn && radio.on) tune(0, false); }, 1500); });
    };
    if (hand && !s.paused) ease(radio, 0, .4, load); else { radio.level = 0; apply(radio); load(); }
  }
  function flip(by = 0) {                          // the switch
    if (!radio.on) silence(false); radio.on = !radio.on; changed = performance.now(); once(turnSound); crackle(); if (radio.on) tune(by, false); else { turn++; busy = false; dial(); [radio, hiss].forEach(s => ease(s, 0, .12, () => { if (!radio.on) s.sound.pause(); })); } say();
  }
  const skip = by => { if (!radio.on) flip(by); else tune(by, true); };
  function turnTo(v) { if (v > loud) silence(false); loud = between(v, 0, 1); [radio, hiss].forEach(apply); const n = Math.round(loud * 100), k = el('level'); k.setAttribute('aria-valuenow', n); k.setAttribute('aria-valuetext', n + ' percent'); el('cap').style.transform = `translateX(${(loud * 246.7).toFixed(1)}px)`; el('far').setAttribute('width', (30.4 + loud * 246.7).toFixed(1)); }
  const name = (b, t) => { if (b.getAttribute('aria-label') !== t) b.setAttribute('aria-label', t); };
  function say() {
    root.classList.toggle('lit', lit); root.classList.toggle('playing', radio.on); name(el('fire'), lit ? 'Put out the fire' : 'Light the fire'); name(el('radio'), radio.on ? 'Turn off the radio' : 'Turn on the radio'); tell();
    try { navigator.mediaSession.playbackState = radio.on ? 'playing' : 'none'; } catch (e) { /* not every browser has it */ }
  }
  function tell() { const b = icons.querySelector('button:hover, button:focus-visible'); if (b) { el('tell').textContent = b.getAttribute('aria-label'); const t = el('tell').style, last = b.id === 'full'; t.left = last ? 'auto' : b.offsetLeft + 10 + 'px'; t.right = last ? '10px' : 'auto'; } }        // the small pictures in the corners say what they do when you're on them

  // The controls come up when you're near the radio, and go when you leave or sit still
  let near_ = 0, hand = false; const shows = () => root.classList.contains('near'), leave = ms => { clearTimeout(near_); near_ = setTimeout(() => { if (hand) return leave(600); root.classList.remove('near'); }, ms); }, come = ms => { root.classList.add('near'); leave(ms); };
  const inside = e => { const [x, y] = spot(e); return x > zone[0] && x < zone[2] && y > zone[1] && y < zone[3]; }; let away = true;
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; if (inside(e)) { away = false; come(6000); } else if (!away) { away = true; leave(350); } }, { passive: true }); document.addEventListener('pointerleave', () => { if (shows() && !away) { away = true; leave(350); } });
  controls.addEventListener('pointerdown', () => come(6000)); controls.addEventListener('keydown', () => { if (shows()) come(6000); });
  function shown_() { icons.classList.add('up'); if (root.classList.contains('touch')) come(7500); }           // a phone has no cursor to come near with, so there they show themselves once at the start, and after that when the radio is tapped

  // You hear the morning outside as soon as the browser allows it. Some let a page make sound from the start. The rest wait for the first touch, anywhere at all, and until then the speaker in the corner is crossed out. None of this lights the fire. Only the flame in the corner and the matches do that.
  function hear() { if (heard) return; heard = true; crackle(); ear(); }
  function touch() { if (heard && !(air && air.held)) return; nudge(); if (air) air.wake(); turnSound.sound.preload = 'auto'; hear(); }
  if (air) air.playing = () => { hear(); ear(); };
  // The speaker is always there with the flame. It's crossed out while there's nothing to hear, and pressing it turns everything off or on, the fire, the snow and the radio. Everything goes on underneath, so it comes back where it would have been
  const audible = () => !muted && heard && !(air && air.held); let before_ = null;
  function ear() { const b = el('hear'), on = audible(); b.classList.toggle('on', on); name(b, on ? 'Mute the sound' : 'Turn on the sound'); tell(); }
  function silence(yes) {
    if (yes === muted) return; muted = yes; if (air) air.mute(yes); const all = [radio, hiss, turnSound], a = hush, t0 = performance.now(); if (!yes) all.forEach(s => { s.sound.muted = false; });
    const go = () => { const k = Math.min(1, (performance.now() - t0) / 250); hush = a + ((yes ? 0 : 1) - a) * k; all.forEach(apply); if (k === 1) { clearInterval(hushing); if (yes) all.forEach(s => { s.sound.muted = true; }); } }; clearInterval(hushing); hushing = setInterval(go, 30); go(); ear();
  }
  ['pointerdown', 'keydown'].forEach(n => addEventListener(n, e => { if (!e.repeat) before_ = audible(); }, { capture: true, passive: true }));       // the press itself may be the first touch, which starts the sound, so what counts is whether it was on before that
  el('hear').addEventListener('click', () => { const was = before_ === null ? audible() : before_; before_ = null; if (was) silence(true); else { silence(false); touch(); } }); addEventListener('click', () => { before_ = null; });
  const again = () => { if (heard && !document.hidden && air) air.wake(); }; ['pointerup', 'click', 'keyup'].forEach(n => addEventListener(n, again, { passive: true }));      // an iPhone only lets sound start once the finger has lifted
  ['pointerdown', 'keydown'].forEach(n => addEventListener(n, touch, { capture: true, passive: true })); addEventListener('pointerdown', nudge, { passive: true });
  const tend = () => { touch(); if (performance.now() - turned > (lit ? 2000 : 450)) light(!lit); };            // a double click counts once, and pressing again before it has caught doesn't put it back out
  el('fire').addEventListener('click', tend); el('box').addEventListener('click', tend); el('radio').addEventListener('click', () => { if (performance.now() - changed > 450) flip(); });
  let kind = 'mouse'; addEventListener('pointerdown', e => { kind = e.pointerType; }, { capture: true, passive: true }); el('set').addEventListener('click', () => { if (kind === 'mouse' ? performance.now() - changed > 450 : !radio.on) flip(); come(6000); });          // the radio itself is a switch too. under a finger it only switches on, and brings up the controls
  el('next').addEventListener('click', () => skip(1)); el('back').addEventListener('click', () => skip(-1));
  radio.sound.addEventListener('ended', () => { if (radio.on) tune(1, false); });
  radio.sound.addEventListener('pause', () => { if (radio.on && radio.sound.paused && !radio.sound.ended && !busy) flip(); });       // something else on the phone or the Mac stopped it, so the radio is off
  { const k = el('level'), value = e => { const r = k.getBoundingClientRect(); return ((e.clientX - r.left) / r.width - .0984) / .8031; }; let from_ = null;      // the slider. take hold of the cap, or press anywhere along the slot
    k.addEventListener('pointerdown', e => { if (e.button) return; hand = true; k.setPointerCapture(e.pointerId); const v = value(e); from_ = Math.abs(v - loud) < .11 ? loud - v : 0; turnTo(v + from_); }); k.addEventListener('pointermove', e => { if (hand) turnTo(value(e) + from_); }); ['pointerup', 'pointercancel'].forEach(n => k.addEventListener(n, () => { hand = false; come(6000); }));
    k.addEventListener('keydown', e => { const by = { ArrowUp: .05, ArrowRight: .05, ArrowDown: -.05, ArrowLeft: -.05, PageUp: .2, PageDown: -.2, Home: -1, End: 1 }[e.key]; if (!by || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); e.stopPropagation(); turnTo(loud + by); wake(e); });
    [controls, el('set')].forEach(t => t.addEventListener('wheel', e => { if (!radio.on || e.ctrlKey) return; e.preventDefault(); turnTo(loud - between(e.deltaY, -40, 40) / 800); come(6000); wake(true); }, { passive: false })); }          // or scroll over the radio
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || !radio.on) return; if (e.key === 'ArrowUp') turnTo(loud + .05); if (e.key === 'ArrowDown') turnTo(loud - .05); if (e.repeat) return; if (e.key === 'ArrowRight') skip(1); if (e.key === 'ArrowLeft') skip(-1); });
  try { navigator.mediaSession.setActionHandler('nexttrack', () => skip(1)); navigator.mediaSession.setActionHandler('previoustrack', () => skip(-1)); navigator.mediaSession.setActionHandler('play', () => { if (!radio.on) flip(); }); navigator.mediaSession.setActionHandler('pause', () => { if (radio.on) flip(); }); } catch (e) { /* not every browser has it */ }
  { const a = new Audio(); a.volume = .5; setTimeout(() => { if (Math.abs(a.volume - .5) > .01) { mute = true; fit(); } }, 80); }   // on an iPhone the phone's own buttons set the volume, so no slider that does nothing
  dial(); point = aims(); turnTo(loud); say(); requestAnimationFrame(step); open_();

  // Full screen
  const full = el('full'), isFull = () => document.fullscreenElement || document.webkitFullscreenElement;
  async function toggleFull() { try { if (isFull()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document); else await (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: 'hide' }); if (finger.matches && isFull() && screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (e) { /* not this time */ } }
  let lock = null;                                // in full screen, the display stays on
  async function awake() { try { if (isFull() && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } else if (!isFull() && lock) await lock.release(); } catch (e) { lock = null; } }
  if (document.fullscreenEnabled || document.webkitFullscreenEnabled) {
    full.hidden = false; full.addEventListener('click', toggleFull);
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(n => document.addEventListener(n, () => { root.classList.toggle('full', !!isFull()); name(full, isFull() ? 'Leave full screen' : 'Full screen'); tell(); wake(true); awake(); fit(); }));
    addEventListener('keydown', e => { if (!e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat && (e.key === 'f' || e.key === 'F')) toggleFull(); });
  }
  document.addEventListener('visibilitychange', () => {
    if (air) air.rest(document.hidden); if (document.hidden) return; awake(); nudge(); if (radio.on && radio.sound.paused && !busy) start(radio);
  });

  // The small pictures step out of the way when nobody is reaching for anything. They wait until the fire has been lit once, because nothing else says how
  let timer = 0; const born = performance.now();                       // everyone gets a good while to see them first
  function wake(e) { root.classList.remove('rest'); clearTimeout(timer); timer = setTimeout(() => { if (tended) root.classList.add('rest'); }, Math.max(e ? 4000 : 16000, 19000 - (performance.now() - born))); }
  addEventListener('pointerdown', () => { slept = root.classList.contains('rest') && !icons.contains(document.activeElement); }, { capture: true, passive: true });
  icons.addEventListener('click', e => { if (e.detail && slept) { e.stopImmediatePropagation(); e.preventDefault(); } slept = false; }, true);       // a tap that brings them back does only that
  ['pointerover', 'focusin'].forEach(n => icons.addEventListener(n, tell));
  document.addEventListener('click', e => { if (e.detail && document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); });   // a click shouldn't pin them open; the keyboard still can
  ['pointermove', 'pointerdown', 'keydown', 'focusin'].forEach(n => addEventListener(n, wake, { passive: true })); wake();
  window.cabin = { silence, get muted() { return muted; }, wind, air_, flames, fire, outside, air, radio, hiss, turnSound, fit, skip, flip, turnTo, zone, SONGS, get lying() { return lying; }, get busy() { return busy; }, get slim() { return slim; }, get shows() { return shows(); }, see, base, eye, light, REELS, paint: () => paint(performance.now()), hurry: s => { turned -= s * 1000; began -= s; }, get view() { return view; }, get ready() { return ready; }, get fine() { return fine; }, get sharp() { return sharp; }, get song() { return SONGS[at][0]; }, get loud() { return loud; }, get point() { return point; }, get lit() { return lit; }, get heat() { return heat; }, get blur() { return blur; }, get beat() { return beat; }, set heat(v) { heat = v; }, get near() { return near; } };
})();
