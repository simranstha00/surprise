/* The sequence and the page turning — your words live in index.html, colours in style.css. MIN_LOAD_MS below is the one knob. */

var MIN_LOAD_MS = 900;         /* never flash by faster than this */
var MAX_LOAD_MS = 6000;        /* give up waiting after this and go anyway */
var TURN_MS     = 980;         /* must match the leaf transition in style.css */
var POPUP_COUNT = 24;          /* how many cutouts fill the screen after the card */
var OPEN_MS     = 1000;        /* must match the .opened letter transition */

var body    = document.body;
var loading = document.getElementById('loading');
var scene   = document.getElementById('scene');
var bookSc  = document.getElementById('book-scene');
var envelope= document.getElementById('envelope');
var prompt  = document.getElementById('prompt');
var letter  = document.querySelector('.letter');
var book    = document.getElementById('book');
var leaves  = Array.prototype.slice.call(document.querySelectorAll('.leaf'));
var prevBtn = document.getElementById('prev');
var nextBtn = document.getElementById('next');
var counter = document.getElementById('counter');
var again   = document.getElementById('again');
var onward  = document.getElementById('onward');

/* The act: what happens once the card has shut. */
var field    = document.getElementById('field');
var proposal = document.getElementById('proposal');
var yesEnd   = document.getElementById('yes-end');
var noEnd    = document.getElementById('no-end');

var page  = 0;                 /* which leaf is face up on the right */
var busy  = false;             /* true while something is animating */
var timers = [];

/* The back cover, found the same way: the card shuts onto it as it started shut on the front. */
var backLeaf = document.querySelector('.leaf[data-back]');
var backPage = backLeaf ? leaves.indexOf(backLeaf) : -1;


/* ---------- scenes ---------------------------------------- */

function show(el){
  [loading, scene, bookSc, field, proposal, yesEnd, noEnd].forEach(function(s){
    s.classList.toggle('is-active', s === el);
  });
}

function later(fn, ms){ timers.push(setTimeout(fn, ms)); }
function clearTimers(){ timers.forEach(clearTimeout); timers = []; }


/* ---------- the loading screen ----------------------------- */

/* Hold the loading screen until every image has really decoded, then step to the envelope on its own. */

function whenImagesReady(done){
  var pending = Array.prototype.slice.call(document.images)
                 .filter(function(img){ return !img.complete; });

  var left = pending.length;
  var finished = false;

  function finish(){
    if (finished) return;
    finished = true;
    done();
  }
  function tick(){ if (--left <= 0) finish(); }

  if (!left) return finish();

  pending.forEach(function(img){
    img.addEventListener('load', tick);
    img.addEventListener('error', tick);     /* a missing file shouldn't hang it */
  });

  /* slow connection or a file that never answers — go anyway */
  later(finish, MAX_LOAD_MS);
}

var startedAt = Date.now();
whenImagesReady(function(){
  var held = Date.now() - startedAt;
  later(function(){ show(scene); }, Math.max(0, MIN_LOAD_MS - held));
});

function openEnvelope(){
  if (busy) return;

  /* step one: flap back, drawing rises and waits to be looked at */
  if (!body.classList.contains('lifted')) {
    busy = true;
    body.classList.add('lifted');
    later(function(){
      prompt.textContent = 'click it again';
      busy = false;
    }, 1150);
    return;
  }

  /* step two: it breaks out of the envelope and settles onto the cover */
  if (!body.classList.contains('opened')) {
    busy = true;

    /* Measured on click, not at load, in case he resized; the card is invisible but laid out, and already 'shut'. */
    var from = letter.getBoundingClientRect();
    var to   = leaves[0].getBoundingClientRect();

    /* take the lift back off to find where it sits untransformed — the final transform is measured from there */
    var lift  = new DOMMatrixReadOnly(getComputedStyle(letter).transform);
    var w     = letter.offsetWidth  || 1;
    var h     = letter.offsetHeight || 1;
    var fromX = from.left - lift.m41 + w / 2;
    var fromY = from.top  - lift.m42 + h / 2;

    /* Whichever of width and height fits: the smaller keeps the whole drawing on screen in a narrow window. */
    var scale = Math.min(to.width / w, to.height / h);
    var root  = document.documentElement.style;
    root.setProperty('--cover-scale',  scale.toFixed(4));
    root.setProperty('--cover-x',      Math.round(to.left + to.width  / 2 - fromX) + 'px');
    root.setProperty('--cover-y',      Math.round(to.top  + to.height / 2 - fromY) + 'px');
    /* everything scales up together, so divide the corner down to land on 7px */
    root.setProperty('--cover-radius', (7 / scale).toFixed(2) + 'px');

    body.classList.add('opened');

    later(function(){
      show(bookSc);
      busy = false;
    }, OPEN_MS);
  }
}

envelope.addEventListener('click', openEnvelope);
envelope.addEventListener('keydown', function(e){
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnvelope(); }
});


/* ---------- the field of cutouts --------------------------- */

/* Try a few names under assets/popups/ and keep whichever actually decode, so three files or five both work. */

var POPUP_TRIES = 6;           /* 01..06; she was asked for three to five */
var fieldBuilt  = false;
var fieldTimer  = null;

function findCutouts(cb){
  var srcs = [], pending = POPUP_TRIES;

  for (var i = 1; i <= POPUP_TRIES; i++) {
    (function(n){
      var src = 'assets/popups/' + (n < 10 ? '0' + n : n) + '.png';
      var img = new Image();
      img.onload  = function(){ srcs[n] = src; settle(); };
      img.onerror = function(){ settle(); };
      img.src = src;
    })(i);
  }

  function settle(){
    if (--pending) return;
    /* srcs is sparse and indexed by number, so filter keeps her order */
    cb(srcs.filter(function(s){ return !!s; }));
  }
}

/* Seeded, so a layout she dislikes can be nudged rather than re-rolled. mulberry32 because the obvious LCG runs past 2^53. */
function seeded(a){
  return function(){
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* A cell per cutout, each jittered inside its own — uniform random clumps at this count. Cells dealt shuffled so the wave is not a sweep. */
function scatterCells(count, rand){
  var cols = Math.max(1, Math.ceil(Math.sqrt(count * 1.5)));
  var rows = Math.max(1, Math.ceil(count / cols));

  var X0 = 8, X1 = 92, Y0 = 10, Y1 = 88;     /* keep clear of the edges */
  var cw = (X1 - X0) / cols;
  var ch = (Y1 - Y0) / rows;

  var cells = [];
  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) cells.push([c, r]);
  }

  /* Fisher-Yates on the same seeded source, so the whole layout stays reproducible */
  for (var i = cells.length - 1; i > 0; i--) {
    var j = Math.floor(rand() * (i + 1));
    var tmp = cells[i]; cells[i] = cells[j]; cells[j] = tmp;
  }

  return cells.slice(0, count).map(function(cell){
    /* the middle 64% of the cell, so neighbours keep their distance */
    return {
      left: X0 + cell[0] * cw + cw * (0.18 + 0.64 * rand()),
      top:  Y0 + cell[1] * ch + ch * (0.18 + 0.64 * rand())
    };
  });
}

function buildField(srcs){
  var art = document.getElementById('field-art');
  var rand = seeded(20261124);
  var spots = scatterCells(POPUP_COUNT, rand);
  art.textContent = '';

  for (var i = 0; i < POPUP_COUNT; i++) {
    var holder = document.createElement('div');
    holder.className = 'field-one';

    /* Where it ends up: its own cell, jittered. */
    var leftPct = spots[i].left;
    var topPct  = spots[i].top;
    holder.style.left = leftPct + '%';
    holder.style.top  = topPct + '%';
    holder.style.setProperty('--size', (90 + Math.round(rand() * 150)) + 'px');
    holder.style.setProperty('--tilt', (-14 + rand() * 28).toFixed(1) + 'deg');

    /* Offsets back to the start below the bottom middle, so each copy travels outward and it opens like a bloom. */
    holder.style.setProperty('--dx', (50 - leftPct).toFixed(2) + 'vw');
    holder.style.setProperty('--dy', (104 - topPct).toFixed(2) + 'vh');

    /* a little spin on the way out, so they turn as they travel */
    holder.style.setProperty('--spin', (-40 + rand() * 80).toFixed(1) + 'deg');

    /* the wave: each one a little after the last, shuffled so it is not a sweep from one corner */
    holder.style.transitionDelay = (rand() * BLOOM_STAGGER).toFixed(2) + 's';

    if (srcs.length) {
      var img = document.createElement('img');
      img.className = 'popup-art';
      img.alt = '';
      img.src = srcs[i % srcs.length];
      holder.appendChild(img);
    } else {
      var ph = document.createElement('div');
      ph.className = 'ph popup-art';
      ph.textContent = 'your cutouts go in assets/popups';
      holder.appendChild(ph);
    }

    art.appendChild(holder);
  }
}

/* The handover is a timer, not transitionend: under reduced motion the folds are 0.01ms and art that never decodes may not animate at all. */
function startField(){
  show(field);
  if (fieldBuilt) { armHandover(); return; }

  findCutouts(function(srcs){
    buildField(srcs);
    fieldBuilt = true;

    /* Reading a layout property commits the folded state so the fold has something to animate from — rAF stops firing in a tab that is not painting. */
    void document.getElementById('field-art').offsetHeight;

    body.classList.add('field-up');
    armHandover();
  });
}

function armHandover(){
  clearTimeout(fieldTimer);
  fieldTimer = setTimeout(goToProposal, FIELD_MS);
}

function goToProposal(){
  clearTimeout(fieldTimer);
  if (!field.classList.contains('is-active')) return;   /* he already left */
  show(proposal);
}

/* How long the bloom takes; these two have to agree with the transition on .field-one in style.css. */
var BLOOM_STAGGER = 1.15;      /* seconds between the first and the last */
var BLOOM_TRAVEL  = 1.05;      /* seconds for one cutout to reach its place */
var BLOOM_HOLD    = 1.1;       /* a beat to look at it before the question */

var FIELD_MS = (BLOOM_STAGGER + BLOOM_TRAVEL + BLOOM_HOLD) * 1000;

/* a click skips the rest of the wave for anyone impatient */
field.addEventListener('click', goToProposal);


/* ---------- the question ---------------------------------- */

/* Five yeses: the question then four confirms, one per .ask line. Round n costs n escapes before Yes can be clicked; No never moves. */

var asks    = Array.prototype.slice.call(document.querySelectorAll('#proposal .ask'));
var ROUNDS  = asks.length;
var yesBtn  = document.getElementById('yes');
var yesSlot = document.querySelector('.yes-slot');
var noBtn   = document.getElementById('no');
var round   = 1;

var dodges    = 0;             /* escapes managed so far this round */
var lastDodge = 0;

var YES_EDGE  = 14;            /* closest it lands to a screen edge */
var YES_SCARE = 132;           /* how near the pointer gets before it bolts */
var YES_COOL  = 300;           /* ms, so one mouse sweep costs one escape */
var YES_READ  = 750;           /* ms of stillness after a round, to read the new line */
var settleUntil = 0;

function msNow(){ return window.performance ? performance.now() : +new Date(); }

function yesCaught(){ return dodges >= round; }

function clamp(v, lo, hi){ return v < lo ? lo : (v > hi ? hi : v); }

function gap(ax, ay, bx, by){
  var dx = ax - bx, dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}

/* the button is pinned to the screen, so moving it is one transform */
function putYes(x, y){
  yesBtn.style.transform = 'translate(' + Math.round(x) + 'px, ' + Math.round(y) + 'px)';
}

/* home is the hole it left in the row, read fresh in case the row moved */
function sendYesHome(){
  var s = yesSlot.getBoundingClientRect();
  putYes(s.left, s.top);
}

/* Two rings of candidates around the pointer, clamped on screen, any landing on No discarded; furthest wins. */
function dodgeFrom(px, py){
  var r = yesBtn.getBoundingClientRect();
  var w = r.width, h = r.height;
  var maxX = Math.max(YES_EDGE, window.innerWidth  - w - YES_EDGE);
  var maxY = Math.max(YES_EDGE, window.innerHeight - h - YES_EDGE);
  var no = noBtn.getBoundingClientRect();
  var bx = null, by = null, best = -1;

  for (var i = 0; i < 24; i++) {
    var a = (i % 12) * (Math.PI / 6) + Math.random() * 0.5;
    var d = i < 12 ? 240 : 420;
    var x = clamp(px + Math.cos(a) * d - w / 2, YES_EDGE, maxX);
    var y = clamp(py + Math.sin(a) * d - h / 2, YES_EDGE, maxY);

    /* No has to stay reachable, so keep off it with a margin */
    if (x < no.right + 16 && x + w > no.left - 16 &&
        y < no.bottom + 16 && y + h > no.top - 16) continue;

    /* capped, or it would only ever use the far corners */
    var score = Math.min(gap(px, py, x + w / 2, y + h / 2), 460) + Math.random() * 90;
    if (score > best) { best = score; bx = x; by = y; }
  }

  /* everything sat on No — tiny screen. Opposite corner. */
  if (bx === null) {
    bx = px > window.innerWidth  / 2 ? YES_EDGE : maxX;
    by = py > window.innerHeight / 2 ? YES_EDGE : maxY;
  }

  putYes(bx, by);
  dodges++;
  lastDodge = msNow();
}

function setRound(n){
  round = n;
  dodges = 0;
  lastDodge = msNow();
  settleUntil = msNow() + YES_READ;   /* it stands still while he reads */
  asks.forEach(function(p){
    p.classList.toggle('is-on', +p.getAttribute('data-round') === n);
  });
  sendYesHome();
}

/* With a mouse he never touches it — it leaves as the pointer closes in. */
if (!window.matchMedia || window.matchMedia('(hover: hover)').matches) {
  proposal.addEventListener('pointermove', function(e){
    if (e.pointerType === 'touch') return;
    if (yesCaught() || msNow() < settleUntil) return;
    if (msNow() - lastDodge < YES_COOL) return;
    var r = yesBtn.getBoundingClientRect();
    if (gap(e.clientX, e.clientY, r.left + r.width / 2, r.top + r.height / 2)
        < YES_SCARE + r.width / 2) dodgeFrom(e.clientX, e.clientY);
  });
}

yesBtn.addEventListener('click', function(e){
  /* Escapes still owed, so the press is one of them — this is all a touchscreen does, and it keeps the button reachable by keyboard. */
  if (!yesCaught()) {
    var r = yesBtn.getBoundingClientRect();
    dodgeFrom(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
    return;
  }
  if (round >= ROUNDS) { show(yesEnd); return; }
  setRound(round + 1);
});

/* The row moves when the window does: home if it has not run, otherwise dragged back inside the new screen. */
function reseatYes(){
  if (dodges === 0) { sendYesHome(); return; }
  var r = yesBtn.getBoundingClientRect();
  putYes(clamp(r.left, YES_EDGE, Math.max(YES_EDGE, window.innerWidth  - r.width  - YES_EDGE)),
         clamp(r.top,  YES_EDGE, Math.max(YES_EDGE, window.innerHeight - r.height - YES_EDGE)));
}
window.addEventListener('resize', reseatYes);
window.addEventListener('orientationchange', reseatYes);
window.addEventListener('load', reseatYes);

noBtn.addEventListener('click', function(){ show(noEnd); });

/* Back to the first round rather than the one he left: he is being asked again, not resuming a transaction. */
Array.prototype.forEach.call(
  document.querySelectorAll('.back'),
  function(btn){
    btn.addEventListener('click', function(){
      setRound(1);
      show(proposal);
    });
  }
);

/* Without this, a second run opens mid-chase on a field that never rebuilds. */
function resetAct(){
  clearTimeout(fieldTimer);
  setRound(1);
  body.classList.remove('field-up');
  document.getElementById('field-art').textContent = '';
  fieldBuilt = false;
}


/* ---------- turning the pages ----------------------------- */

/* 'shut' while nothing is turned, so style.css centres the cover and hides the blank left-hand page. */

function stack(){
  var n = leaves.length;
  leaves.forEach(function(leaf, i){
    /* Turned pages at 0..n-1, untouched at n+1..2n — sharing 1..n let a page he had turned draw over the one he was on. */
    leaf.style.zIndex = leaf.classList.contains('turned') ? i : 2 * n - i;
  });
}

/* One click remembered while a page is in the air, and only one: mashing should not wind up a queue. */
var pending = 0;

function turn(dir){
  if (busy) { pending = dir; return; }

  var i = dir > 0 ? page : page - 1;
  if (i < 0 || i > leaves.length - 1) return;
  if (dir > 0 && page >= leaves.length - 1) return;   /* last page, nothing to turn */

  busy = true;
  var leaf = leaves[i];
  leaf.style.zIndex = 2 * leaves.length + 1;          /* the one in flight, clear of both piles */
  leaf.classList.toggle('turned', dir > 0);
  page += dir;

  update();
  later(function(){
    stack();
    busy = false;
    var next = pending;
    pending = 0;
    if (next) turn(next);                             /* the click he made mid-turn */
  }, TURN_MS);
}

function update(){
  prevBtn.disabled = page === 0;
  nextBtn.disabled = page >= leaves.length - 1;
  counter.textContent = (page + 1) + ' / ' + leaves.length;
  body.classList.toggle('shut', page === 0);
  body.classList.toggle('closed', page === backPage);
}

onward.addEventListener('click', startField);

nextBtn.addEventListener('click', function(){ turn(1); });
prevBtn.addEventListener('click', function(){ turn(-1); });

/* he's on a laptop — some people reach for the arrow keys */
document.addEventListener('keydown', function(e){
  if (!bookSc.classList.contains('is-active')) return;
  if (e.key === 'ArrowRight') turn(1);
  if (e.key === 'ArrowLeft')  turn(-1);
});

/* clicking the page itself turns it: right side forward, left side back */
book.addEventListener('click', function(e){
  if (e.target.closest('button, a')) return;
  var r = book.getBoundingClientRect();
  turn(e.clientX - r.left > r.width / 2 ? 1 : -1);
});


/* ---------- open it again --------------------------------- */

/* "open it again" is in the card and once more in each ending, so neither ending is a dead end. */
Array.prototype.forEach.call(
  document.querySelectorAll('#again, .restart'),
  function(btn){ btn.addEventListener('click', startOver); }
);

function startOver(){
  clearTimers();
  resetAct();
  busy = false;
  pending = 0;                       /* a click held from before the restart is not his any more */
  page = 0;
  leaves.forEach(function(l){ l.classList.remove('turned'); });
  stack();
  update();
  body.classList.remove('lifted', 'opened');
  prompt.textContent = 'click to open';
  /* straight back to the sealed envelope — everything is loaded by now, so there is nothing to wait for */
  show(scene);
}


stack();
update();
setRound(1);
