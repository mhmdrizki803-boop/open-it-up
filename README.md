[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

# Open It Up

Take apart a ballpoint pen, a padlock or a bicycle bell. Each part is a hotspot: open the object, pick a piece, and read what it is and why it works. Curated facts stay in the app; **Rivet**, a Pollinations text model, connects the facts to something you already know.

Built for [Pollinations quest #24040](https://github.com/pollinations/pollinations/issues/24040).

## Live

https://mhmdrizki803-boop.github.io/open-it-up/

## How it works

- Three exploded-view diagrams, built with SVG and CSS.
- Every part has a short curated explanation, so the learning facts do not depend on model output.
- Rivet answers only from the selected part’s facts, using `openai/gpt-5.4-nano`.
- The page uses the [Pollinations Connect](https://github.com/pollinations/pollinations/blob/main/BRING_YOUR_OWN_POLLEN.md) drop-in. Visitors spend their own pollen; the app never asks for or stores a key.
- No account, question or part selection is stored by the app.

## Run locally

Static files — serve the folder:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Files

```
index.html   object diagrams and layout
app.js       object facts, part navigation, model call
style.css    responsive visual design
```

## License

MIT.
