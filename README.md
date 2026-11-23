# The birthday card

A card that opens in a browser. A loading screen with your art behind it →
an envelope he clicks → your goofy drawing rises out of it → it settles as
the closed cover of a card → and he turns the pages.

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

Three of them. Put them in the `assets` folder with exactly these names:

| Where it shows | File to create | Good size |
|----------------|----------------|-----------|
| Behind the loading screen | `assets/loading.png` | around 2400 × 1500, landscape |
| Out of the envelope, and the card's cover | `assets/cover.png` | around 1080 × 1360, portrait |
| The last page | `assets/last-page.png` | around 1080 × 1360, portrait |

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

Photos, if you add a page with one, go in `assets/photos/`.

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
