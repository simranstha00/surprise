/* ==========================================================
   The sequence and the page turning.

   You shouldn't need to edit this file. All your content and
   your words live in index.html, and the colours in style.css.

   The one thing you might want to change is MIN_LOAD_MS below —
   the shortest time the loading screen stays up.
   ========================================================== */

var MIN_LOAD_MS = 900;         /* never flash by faster than this */
var MAX_LOAD_MS = 6000;        /* give up waiting after this and go anyway */
var TURN_MS     = 980;         /* must match the leaf transition in style.css */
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

var page  = 0;                 /* which leaf is face up on the right */
var busy  = false;             /* true while something is animating */
var timers = [];

/* Which spread the pop-up belongs to. Found from the data-popup attribute
   in index.html rather than written in here as a number, so moving the
   attribute to a different page moves the pop-up, and adding pages before
   it can't quietly point this at the wrong one. */
var popupLeaf  = document.querySelector('.leaf[data-popup]');
var popupPage  = popupLeaf ? leaves.indexOf(popupLeaf) : -1;
var popupTimer = null;

/* The back cover, found the same way. The card shuts onto it the way it
   started shut on the front one. */
var backLeaf = document.querySelector('.leaf[data-back]');
var backPage = backLeaf ? leaves.indexOf(backLeaf) : -1;


/* ---------- scenes ---------------------------------------- */

function show(el){
  [loading, scene, bookSc].forEach(function(s){ s.classList.toggle('is-active', s === el); });
}

function later(fn, ms){ timers.push(setTimeout(fn, ms)); }
function clearTimers(){ timers.forEach(clearTimeout); timers = []; }


/* ---------- the loading screen ----------------------------- */

/* Hold on the loading screen until every drawing and photo has really
   finished downloading, so the envelope never opens onto a half-loaded
   picture on his machine. Then step to the envelope on its own — his
   first click should be the envelope itself. */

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

    /* Where the drawing is now, and where the cover is sitting. Measured
       here, when he clicks — not when the page loaded — because he may have
       resized the window in between. The card scene is invisible at this
       point but it is laid out, so the cover can be measured, and it is
       already 'shut', so what we measure is the centred cover he's about
       to land on. */
    var from = letter.getBoundingClientRect();
    var to   = leaves[0].getBoundingClientRect();

    /* The drawing is lifted, so take the lift back off to find where it
       sits untransformed — that's what the final transform is measured from. */
    var lift  = new DOMMatrixReadOnly(getComputedStyle(letter).transform);
    var w     = letter.offsetWidth  || 1;
    var h     = letter.offsetHeight || 1;
    var fromX = from.left - lift.m41 + w / 2;
    var fromY = from.top  - lift.m42 + h / 2;

    /* Whichever of width and height fits. On his laptop the drawing and the
       cover are the same shape, so both come out the same and it lands
       exactly. In a narrow window the card drops to one wide page instead of
       a spread, and taking the smaller keeps the whole drawing on screen and
       centred rather than letting it overshoot. */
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


/* ---------- turning the pages ----------------------------- */

/* While nothing has been turned, the card is still closed on its cover:
   body gets 'shut', and style.css hides the blank left-hand page and
   centres the cover so it reads as a card rather than an open book.
   update() runs at load, at the start of every turn and from 'open it
   again', which is exactly when that can change. */

function stack(){
  var n = leaves.length;
  leaves.forEach(function(leaf, i){
    /* turned pages pile up on the left, untouched ones on the right */
    leaf.style.zIndex = leaf.classList.contains('turned') ? i : n - i;
  });
}

function turn(dir){
  if (busy) return;

  var i = dir > 0 ? page : page - 1;
  if (i < 0 || i > leaves.length - 1) return;
  if (dir > 0 && page >= leaves.length - 1) return;   /* last page, nothing to turn */

  busy = true;
  var leaf = leaves[i];
  leaf.style.zIndex = leaves.length + 1;              /* the one in flight goes on top */
  leaf.classList.toggle('turned', dir > 0);
  page += dir;

  update();
  later(function(){ stack(); busy = false; }, TURN_MS);
}

/* The pop-up stands only while its own spread is the one showing.

   Going TO it waits out the page turn first, so the cutout starts rising
   as the page lands rather than through it. Going AWAY takes it down at
   once — the fold takes .35s against a .98s turn, so it is flat and gone
   well before the turning page sweeps over where it stood.

   Clearing the pending rise on the way out is what stops a cutout that was
   on its way up from arriving on a page he has already left. */

function setPopup(){
  if (popupPage < 0) return;                 /* no page is marked data-popup */
  clearTimeout(popupTimer);
  if (page === popupPage) {
    popupTimer = setTimeout(function(){ body.classList.add('popped'); }, TURN_MS);
  } else {
    body.classList.remove('popped');
  }
}

function update(){
  prevBtn.disabled = page === 0;
  nextBtn.disabled = page >= leaves.length - 1;
  counter.textContent = (page + 1) + ' / ' + leaves.length;
  body.classList.toggle('shut', page === 0);
  body.classList.toggle('closed', page === backPage);
  setPopup();
}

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

again.addEventListener('click', function(){
  clearTimers();
  busy = false;
  page = 0;
  leaves.forEach(function(l){ l.classList.remove('turned'); });
  stack();
  update();
  body.classList.remove('lifted', 'opened');
  prompt.textContent = 'click to open';
  /* straight back to the sealed envelope — everything's loaded by now,
     so there's nothing to wait for and no loading screen to sit through */
  show(scene);
});


stack();
update();
