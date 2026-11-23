# The birthday card

A card that opens in a browser. A loading screen with your art behind it →
an envelope he clicks → your goofy drawing rises out of it → it settles as
the closed cover of a card → he turns the pages → and on the last one, a
cutout stands up off the crease like a real pop-up card.

Built as plain HTML, CSS and JavaScript on purpose: **there is nothing to
install and nothing to build.** Edit a file, save it, refresh the browser.

---

## The three files

| File | What's in it | Will you edit it? |
|------|--------------|-------------------|
| `index.html` | The pages and **all your words** | Yes, this is the one |
| `style.css`  | Colours, fonts, all the motion | Maybe the colours at the top |
| `card.js`    | The opening sequence and page turning | No |

---

## Seeing it

**The quick way:** double-click `index.html`. It opens in your browser.
After that, save your changes and press <kbd>Cmd</kbd>+<kbd>R</kbd> to
refresh.

**The nicer way, in VS Code:** click the Extensions icon in the left bar,
search for **Live Server**, install it. Then right-click `index.html` →
*Open with Live Server*. Now the page refreshes itself every time you save.

> The loading screen waits for your drawings to finish downloading, then
> moves to the envelope by itself. On your own machine that's almost
> instant, so it holds for a moment on purpose rather than flashing past.
> To change that, open `card.js` and edit `MIN_LOAD_MS = 900` (it's in
> milliseconds — 900 is just under a second). Its wording lives in
> `index.html` under **SCENE 1**.

---

## Your drawings

Four of them, plus photos. Put them in the `assets` folder with exactly
these names:

| Where it shows | File to create | Good size |
|----------------|----------------|-----------|
| Behind the loading screen | `assets/loading.png` | around 2400 × 1500, landscape |
| Out of the envelope, and the card's cover | `assets/cover.png` | around 1080 × 1360, portrait |
| A page further in | `assets/last-page.png` | around 1080 × 1360, portrait |
| The pop-up that stands up at the end | `assets/popup.png` | around 900 × 900, square |
| The back cover the card shuts onto | `assets/back-cover.png` | around 1080 × 1360, portrait |
| Photos, in the cluster on the first spread | `assets/photos/01.jpg` … `04.jpg` | square-ish, any size |

**`popup.png` has to be a cutout** — a PNG with a genuinely transparent
background, not a white square. You see its edges standing up off the
paper, so a white background would show as a white card around it. The one
in there now is a placeholder kitten; swap it for yours.

`cover.png` does double duty on purpose: it's what rises out of the
envelope *and* the cover the card is closed on, because it's meant to be
the same picture. One file, so they can't drift apart.

The two card drawings are **portrait** — taller than they are wide — because
that's the shape of a card page. Draw them that way round and nothing gets
cropped. The loading one is landscape, because it fills his whole window.

PNG, and transparent background if you can, for the two card drawings —
they sit on the dark background and will look like they belong there. The
loading one covers the screen, so transparency does nothing for it; if
yours is photographic rather than drawn, save it as `loading.jpg` instead
and change that one word in `index.html` under **SCENE 1**.

Until a file exists you'll see a pretty striped placeholder saying what
belongs there. That's deliberate: the card works from day one, and each
placeholder vanishes the moment you drop the real file in. **You don't
have to change any code** — just match the filename.

The loading background is the one exception: if it's missing, you simply
get the plain dark background instead of a placeholder, because a
placeholder stretched across the whole screen would look like a mistake.

---

## The one confusing thing: a spread is two articles

When the card is open he sees **two** pages at once — a left and a right.
That pair is a *spread*, and the card's comments number them: SPREAD 1,
SPREAD 2, SPREAD 3.

Here's the part to know, because it will catch you out once:

> **A spread's left half lives in the article ABOVE the one holding its
> right half.**

That's not a quirk — it's how a real book works. The page on the left is
the *back* of the sheet he just turned. So in `index.html`:

```html
<article class="leaf">
  <div class="face front"> … the RIGHT page of this spread … </div>
  <div class="face back">  … the LEFT page of the NEXT spread … </div>
</article>
```

You never have to work this out yourself. **Every face has a comment above
it saying exactly which spread and which half it is** — read the comment,
not the structure.

---

## Writing in it

Open `index.html`. Scroll to the part marked **SCENE 3**. Each page is a
block that starts with `<article class="leaf">` and there's a comment above
each one telling you what it is.

Your words go between the tags:

```html
<h2>Happy birthday</h2>                 <!-- the heading -->
<p>One paragraph goes in here.</p>      <!-- and another p tag for each -->
<p class="signoff">— love, me</p>       <!-- this one's in handwriting -->
```

Rules, and that's all of them:

- Every paragraph gets its own `<p>` ... `</p>`.
- Don't delete the `<article class="leaf">` or `<div class="face front">`
  lines — those are the page itself.
- Apostrophes and quotes are completely safe. Type normally.

### Adding a page

Copy a whole `<article class="leaf">` … `</article>` block, paste it after
the last one, change the words inside. That's it — the arrows and the page
counter pick it up by themselves.

### A page that is nothing but a picture

Like the cover and the last page. Drop the file in `assets/` and point at it:

```html
<article class="leaf">
  <div class="face front face-art">
    <img src="assets/YOUR-FILE.png" alt="">
  </div>
  <div class="face back"></div>
</article>
```

### A page with a photo

```html
<article class="leaf">
  <div class="face front">
    <h2>Your heading</h2>
    <figure>
      <img src="assets/photos/YOUR-FILE.jpg" alt="">
      <figcaption>Your caption, or delete this line.</figcaption>
    </figure>
    <p>Something about it.</p>
  </div>
  <div class="face back"></div>
</article>
```

---

## Pages made of pieces

The first spread isn't paragraphs — it's a scrapbook: a banner, a cluster
of photos, note cards, a sticker. Each piece is a **tile**, and you build a
page by pasting tiles in.

A page becomes a scrapbook page by having `scrap` in its class, plus a
layout — `scrap-left`, `scrap-right` or `scrap-quiet`. Those are already
set; you just add tiles inside.

**A note card** — handwriting on tinted paper, with a strip of tape:

```html
<div class="tile note">
  <p>Whatever you want to say here.</p>
</div>
```

**A photo** — put the file in `assets/photos/`:

```html
<figure class="tile photo">
  <img src="assets/photos/05.jpg" alt="">
  <figcaption>Optional caption, or delete this line.</figcaption>
</figure>
```

**The photo cluster** — the group on the first spread. There's nothing
magic about four: delete a `<figure>` or paste another one in and the
cluster re-arranges itself. Nothing else needs changing.

**A sticker** — a cutout with no frame. The heart that's in there is drawn
in CSS so the card looks finished before you've made any art. Swap it for
your own whenever you like:

```html
<div class="tile sticker">
  <img src="assets/my-sticker.png" alt="">
</div>
```

**The banner** — one `<span>` per letter. `<i class="brk"></i>` starts a
new string, so HAPPY hangs above BIRTHDAY.

### Tilting a tile

Every tile is already tilted a little, by its position, so a page looks
hand-placed without you doing anything. To set one yourself:

```html
<div class="tile note" style="--rot:-4deg">
```

Minus leans left, plus leans right.

### If a note starts scrolling

A page is a fixed sheet of paper, so the tiles can't push past its edge —
they'd fall off. Instead, a note with more words than fit starts scrolling
inside itself. **That's the page telling you to start a new one.** Either
shorten it, or copy an `<article class="leaf">` block and carry on there.

---

## The pop-up

The last spread has a cutout that lies folded flat until he turns to it,
then springs up off the crease, with a shadow pooling on the page under it.

Two things control it, both in `index.html`:

- **Which page it stands on** — the `data-popup` on one of the
  `<article class="leaf">` lines. Move that word to a different article
  and the pop-up moves with it. Nothing else to change.
- **What stands up** — `assets/popup.png`. A cutout, as above.

The pages either side of it are deliberately bare. Anything you put there
would be standing behind the cutout.

> If someone has "reduce motion" switched on in their system settings, the
> cutout is simply already standing when he gets there — no fold, no
> spring. Same for every other animation in the card.

---

## The back cover

The card shuts at the end the way it started shut at the beginning: the
blank page beside it disappears and the back cover sits alone in the
middle, with the pages he's already turned stacked underneath it.

That's the article marked `data-back` — the last one in the file. Its art
is `assets/back-cover.png`.

**If you add more pages, add them above the back cover, not after it.**
Nothing comes after the back of a card.

---

## Colours

Top of `style.css`, the block under `the palette`. Change the colour codes
and refresh. `--paper` is the page, `--ink` your words, `--accent` the
headings, the `--env-*` three are the envelope.

Worth doing *after* your drawings exist, so the card sits behind them
rather than fighting them.

---

## Putting it online

1. Go to [github.com/new](https://github.com/new). Name the repo something
   that won't spoil it if he glances at the address bar — the name becomes
   part of the link. Set it to **Public** (free GitHub Pages needs public;
   nobody finds it who isn't given the link). Don't add a README — you have
   one. Click **Create repository**.

2. In VS Code, open the Terminal (<kbd>Ctrl</kbd>+<kbd>`</kbd>) and paste
   these, replacing both placeholders with your own username and repo name:

   ```bash
   git add -A
   git commit -m "the card"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
   git push -u origin main
   ```

3. On GitHub, open your repo → **Settings** → **Pages** (left sidebar).
   Under *Branch* pick **main** and **/ (root)**, click **Save**.

4. Wait about a minute, then your link is:

   ```
   https://YOUR-USERNAME.github.io/YOUR-REPO/
   ```

**Open that link yourself first**, on a different device if you can, and
click all the way through to the last page before you send it to him.

### Changing it after it's live

```bash
git add -A
git commit -m "what you changed"
git push
```

Live again within a minute. You can keep editing right up to the day —
and after.
