# harry-potter-house-sorting-quiz

Two quizzes in which the Sorting Hat puts you in a Hogwarts house.

- [`childrens-quiz`](childrens-quiz) is for 5 to 7 year olds who are starting to read. It has short words, a picture for every answer, and a voice that can read it all aloud.
- [`grown-ups-quiz`](grown-ups-quiz) is for adults. The Hat asks about your reasons as well as what you'd do, questions some of your earlier answers, and shows how it decided.

## Playing them

Download this repository and open the `index.html` in either folder in a web browser. There's nothing to install. The button that saves a picture of your result only appears when a quiz is opened on claude.ai.

## Checking a change

The scripts in [`checks`](checks) play each quiz through in a real browser and say if anything went wrong. The top of each one says what it looks for. They need Node.js and Playwright:

```sh
npm install --no-save playwright
npx playwright install chromium
```

Then run any of them, for example:

```sh
node checks/childrens-quiz/games.js
node checks/grown-ups-quiz/sittings.js
```

`contrast.js` and `stills.js` for the grown-ups' quiz also need Python with Pillow and NumPy. Whatever the checks write goes in `checks/out`, which isn't kept in the repository.

After changing how the castle looks, run `node checks/grown-ups-quiz/stills.js` to redraw the still pictures. People see those where their browser can't draw the castle.
