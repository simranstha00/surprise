Your drawings go in this folder, with exactly these names:

  loading.png     behind the loading screen, the first thing he sees
                  around 2400 x 1500, landscape

  cover.png       rises out of the envelope, and is the card's cover
                  around 1080 x 1360, PORTRAIT -- or a square cutout,
                  around 800 x 800, which stands on the bottom of the
                  page with paper above it. Either shape works here;
                  nothing gets cropped off a square one.

  last-page.png   the last page of the card
                  around 1080 x 1360, PORTRAIT

  yes-ending.gif  stands beside the words if he says yes, and loops
                  square, around 800 x 800, transparent background.
                  A GIF, so it moves -- around 3 seconds, and it plays
                  over and over for as long as he's on that screen.
                  Make sure it loops cleanly; the restart is visible.

cover.png appears twice in the card on purpose — out of the envelope and
then as the cover it settles onto. It's meant to be the same picture, so
it's one file.

The two card drawings are portrait, taller than wide, because that's the
shape of a card page. PNG, with a transparent background if you can.

loading.png fills his whole window, so transparency does nothing for it.
If yours is a photo rather than a drawing, save it as loading.jpg instead
and change that one word in index.html, under SCENE 1.

Until a file is here you'll see a striped placeholder in its place — except
loading.png, where you just get the plain dark background, and
yes-ending.gif, which simply isn't there and lets the words centre on
their own.

Photos, if you add a page with one, go in the photos/ folder.


background.jpg is the pattern tiled behind everything, start to finish.
It has to be a SEAMLESS tile or you will see the joins. A dark wash sits
over it so the card still reads against it; both are set near the top of
style.css.

The cutouts for the screen after the card go in the popups/ folder —
see popups/README.txt. Three to five of them.

If you have an old popup.png in here, nothing uses it any more. The
pop-up used to stand on a page inside the card; it has a whole screen to
itself now. You can delete it.
