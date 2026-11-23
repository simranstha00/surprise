/* ==========================================================
   The sequence and the page turning.

   You shouldn't need to edit this file. All your content and
   your words live in index.html, and the colours in style.css.

   The one thing you might want to change is SPLASH_MS below —
   how long your "happy birthday" drawing stays on screen before
   the envelope appears.
   ========================================================== */

var SPLASH_MS = 2400;          /* how long the splash holds */
var TURN_MS   = 980;           /* must match the leaf transition in style.css */
var OPEN_MS   = 1000;          /* must match the .opened letter transition */

var body    = document.body;
var splash  = document.getElementById('splash');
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


/* ---------- scenes ---------------------------------------- */

function show(el){
  [splash, scene, bookSc].forEach(function(s){ s.classList.toggle('is-active', s === el); });
}

function later(fn, ms){ timers.push(setTimeout(fn, ms)); }
function clearTimers(){ timers.forEach(clearTimeout); timers = []; }


/* ---------- the opening ----------------------------------- */

/* Scene 1 → 2, on its own. His first click should be the envelope. */
later(function(){ show(scene); }, SPLASH_MS);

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

  /* step two: it breaks out of the envelope and fills the screen */
  if (!body.classList.contains('opened')) {
    busy = true;

    /* how much it has to grow to cover his window, whatever size it is */
    var w = letter.offsetWidth || 1;
    var h = letter.offsetHeight || 1;
    var fill = Math.max(window.innerWidth / w, window.innerHeight / h) * 1.08;
    document.documentElement.style.setProperty('--fill-scale', fill.toFixed(3));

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

function update(){
  prevBtn.disabled = page === 0;
  nextBtn.disabled = page >= leaves.length - 1;
  counter.textContent = (page + 1) + ' / ' + leaves.length;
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
  show(splash);
  later(function(){ show(scene); }, SPLASH_MS);
});


stack();
update();
