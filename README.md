# Agent Campus

Your coding agents, at work in a place you can walk around.

**[Walk in](https://xiaoma0515.github.io/agent-campus/)** (needs a computer with a keyboard and a mouse)

![The campus from above](docs/start.jpg)

Each building is a computer. Each hall is a group of projects, each room is one project, and everyone at a desk is an agent session. Someone typing is working. Someone waving is waiting for your answer. After dark, the ones who are done go to the night market.

![An agent in the band practice room, waiting for an answer](docs/band.jpg)

## What you can do

| Key | |
| --- | --- |
| `W` `A` `S` `D`, mouse | Walk and look around. `Shift` runs, `Space` jumps, hold it to fly |
| `E` | Talk to the agent in front of you |
| `V` | Ask them to come along |
| `Q` | Take out your phone: everyone who is waiting for you |
| `T` | Teleport |
| `N` | Hire a new agent |
| `F` | Ride a horse or drive a car. There is a race track outside the walls |
| `Esc` | Free the mouse |

It follows your clock: at night it is night. To see that now, add [`?t=20:30`](https://xiaoma0515.github.io/agent-campus/?t=20:30) to the address.

![The campus at night](docs/night.jpg)

## This is a demo

The agents, projects and replies here are made up. Nothing you type leaves your browser. In daily use the same campus shows real sessions, but the part that connects to them is not in this repository.

## Run it yourself

It is a static page with no build step. Serve the folder with anything:

```
git clone https://github.com/xiaoma0515/agent-campus
cd agent-campus
python3 -m http.server 8000
```

Then open http://localhost:8000.

- `world.js`: who and what is on the campus
- `backend.js`: the made-up server that runs in the page
- `rooms.js`, `decor.js`: the furniture
- `map3d.js`, `map.js`: the campus
- `walk.js`: walking around in it

## License

[MIT](LICENSE)

## Third-party

- [three.js](https://threejs.org), MIT, bundled in `three-188c.min.js`, see `three-LICENSE.txt`
- [Barlow Condensed](https://github.com/jpt/barlow), SIL Open Font License, see `barlow-OFL.txt`
