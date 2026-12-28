# Owls and Foxes

A one-word clue game for practicing Codenames-style play. It is a single web page with no build step.

## Run it

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

Then go to http://localhost:8000.

## Put it on your phone

Host the folder (GitHub Pages works: **Settings > Pages**, deploy from `main`), open the address on your phone and choose **Add to Home Screen**. The icons are in `icons/` and are set up in `manifest.json`.

## How to play

Every board has 25 random cards: 9 for the owls, 8 for the foxes, 7 neutral and 1 trap. Owls always go first and foxes always go second. Find all your words before the other team finds theirs. Revealing the trap ends the game.

A clue is one word plus a number, which is how many cards it points to. The guesser gets one more guess than that number.

### Modes

- **Give clues:** you see the key and your teammate guesses.
- **Guess:** your teammate gives the clues and you pick the cards.
- **Two people, one phone:** one person gives clues, then hands the phone over with the key hidden.

### Difficulty

| Level | Rivals | Hints |
|---|---|---|
| Practice | Never play | Yes |
| Easy | About 1 word a turn, sometimes slip | Yes |
| Medium | Up to 2 words a turn | Yes |
| Hard | Up to 3 words a turn | No |
| Expert | 2 to 4 words every turn | No |

You can also play with your own words: open **Menu** and enter 25 or more under **Use your own cards**.

## The Claude teammate

When the page runs as a Claude artifact, Claude plays as your teammate through `window.claude`. Anywhere else, a built-in teammate takes over. It only knows the word themes in the `T` list in `index.html`, so it understands broad clues such as "Ocean" or "Farm".

To use Claude on your own site, replace the `ask()` function with a call to a server that holds your API key. Don't put the key in the page.

## Code

Everything is in `index.html`:

- `T`: themes used by the built-in teammate, the rivals and the hints
- `POOL`: the words that boards are dealt from
- `LEVEL`: difficulty names and descriptions
- `deal()`, `send()`, `guess()` and `foxes()`: the game flow

Games, settings and win records are saved in the browser's local storage.

## Credits

This is an unofficial fan project. Codenames was designed by Vlaada Chvátil and is published by Czech Games Edition. This project is not affiliated with or endorsed by them.
