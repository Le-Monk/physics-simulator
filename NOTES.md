# Physics Simulator

After each commit, push it to GitHub.

## How to run

This is a plain HTML/CSS/JavaScript site with no build step. Open `index.html` in a browser, or start a local server in this folder with `python -m http.server 8000` and visit `http://localhost:8000`.

## Where it is published

It is currently a local project only. It is not published to a public URL yet.

## What's done

- Added the first Build First feature: controls for environment, starting height, starting velocity, and optional custom gravity.
- Added sample Earth, Moon, and Mars values.
- Added a live equation readout that updates as controls change.
- Added a visual motion stage: the object follows the selected starting height, velocity, and gravity, with Play, Pause, and Reset controls.
- Added planet-themed backgrounds for Earth, Moon, Mars, and Custom settings.
- Added a Slope slide physics model alongside Free fall.
- Added a responsive layout for computers and phones.
- Improved the phone layout with wrapped equations, larger touch targets, stacked small-screen readouts, and no sideways scrolling.

## What's next

- Build feature 3: refine the navigation.
- Add more advanced controls later.
- Logging in is a Maybe Later item and is not included.
