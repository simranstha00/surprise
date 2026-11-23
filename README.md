# The birthday card

A card that opens in a browser. Splash with your drawing → an envelope he
clicks → your drawing rises out of it → it fills the screen and becomes a
card he turns the pages of.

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

> While testing, the splash screen takes a couple of seconds before the
> envelope appears. To skip it while you work, open `card.js` and change
> `SPLASH_MS = 2400` to `SPLASH_MS = 0`. Put it back when you're done.

---

## Your drawings

Put them in the `assets` folder with exactly these names:

| Where it shows | File to create | Good size |
|----------------|----------------|-----------|
| The splash screen | `assets/happy-birthday.png` | around 1200 × 700 |
| Inside the envelope, and page 1 | `assets/drawing.png` | around 1200 × 760 |

PNG, and transparent background if you can — it'll sit on the dark
background and look like it belongs there.

Until those files exist you'll see a pretty striped placeholder saying
"your drawing goes here". That's deliberate: the card works from day one,
and the placeholder vanishes the moment you drop the real file in. **You
don't have to change any code** — just match the filename.

Photos for the inside pages go in `assets/photos/`.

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

Worth doing *after* your drawing exists, so the card sits behind it rather
than fighting it.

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
