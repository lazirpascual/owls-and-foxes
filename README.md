# Owls and Foxes

A one-word clue game for practicing Codenames-style play. It is a web page with no build step, plus one optional server function.

## Run it

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

Then go to http://localhost:8000.

## Put it on your phone

Open the address on your phone and choose **Add to Home Screen**. The icons are in `icons/` and are set up in `manifest.json`.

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

The page finds Claude in one of two ways:

- **As a Claude artifact**, through `window.claude`.
- **On Vercel**, through the function in `api/claude.js`, which keeps your API key on the server.

Without either, a built-in teammate takes over. It only knows the word themes in `T` and `ALSO` in `index.html`.

### Connect Claude on Vercel

1. Create an API key in the [Claude Console](https://platform.claude.com/). API use is billed separately from a Claude subscription. Set a spend limit there, because anyone with your site's address can play.
2. In your Vercel project, open **Settings > Environment Variables** and add `ANTHROPIC_API_KEY`. Never commit the key.
3. Redeploy.

Visit `/api/claude` on your site to check: `{"ready":true}` means a key is set.

Set `CLAUDE_MODEL` to use a different model. The default is `claude-sonnet-5-6`. The function only accepts game data from your own site and limits each player to about 40 requests every 10 minutes.

## Code

The game is in `index.html`, the prompts are in `prompts.js` and the server function is in `api/claude.js`. In `index.html`:

- `T`: themes used by the built-in teammate, the rivals and the hints
- `POOL`: the words that boards are dealt from
- `LEVEL`: difficulty names and descriptions
- `deal()`, `send()`, `guess()` and `foxes()`: the game flow

Games, settings and win records are saved in the browser's local storage.

## Credits

This is an unofficial fan project. Codenames was designed by Vlaada Chvátil and is published by Czech Games Edition. This project is not affiliated with or endorsed by them.
