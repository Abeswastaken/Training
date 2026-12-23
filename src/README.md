# Trainer sources

Everything the live site is built from. Edit here, then from this folder run `python3 build_all.py`.

- `dist/` (not committed): artifact pages `<name>-trainer.html` (title ends in FB-Enable) and standalone `full*.html` for tests.
- Tests: `cd dist && node ../tests/<test>.js` (Playwright). Each prints `ERR []` or `all checks passed` when nothing went wrong. `testsvc.js` plays every service call of every trainer.
- `build_site.py` writes the public folders at the repo root (crumb nav, FB-Enable stripped, Google Form feedback).
- Trainers share one page frame, `app.js` (parts of it are filled in by `inline.py` from `rz*.js`, `ac_svg.js` and `fw_plus.js`: edit those files, not the marked regions). Each `build_*.py` puts its own systems into that frame.
- A trainer system has three parts: a model without any drawing (`*_sim.js`), a drawing that only shows the model's state (`*_art.js`), and the object that ties them to the page (sliders, switches, faults, checks, part texts).
  - Heating: `furnace*.js`, `oil*.js`, `hyd*.js`, shared drawing helpers in `heat_art.js`. Combustion: `comb_sim.js`, `comb_art.js`, `comb.js`.
  - Airflow (`build_air.py`): `air_sim.js` (house, blower tables, ducts, coil, moist air), `air_art.js`, `air_chart.js` (pressure along the way, blower chart, psychrometric chart: also usable in lessons), `air_sheet.js` (the Test sheet tab), `air.js`, `air_cards.js`.
  - Boilers (`build_boil.py`): `boil_sim.js`, `boil_art.js`, `boil_steam.js`, `boil.js` for hot water and steam; `sta_sim.js`, `sta_art.js`, `sta_cards.js`, `sta.js` for the reducing station and the trap station. `/hydronics/` and `/steam/` are the same page with some systems hidden (`ONLY` in `build_site.py`).
- What a system can hand to the frame (all optional, see `fw_plus.js`): `status(S)` the sentence under the drawing; `checks` `[id, label, text(S,F,V,sim), flag]`, flag 1 = free, 2 = a test the learner does on the drawing, and a text returned as `[text, 0]` means "can't tell in this state"; `prove` `{fault: [checks, any one of them proves it; a list inside the list needs all]}`; `cmp` the healthy and faulty comparison after a call; `na(k)` faults that don't apply now; `show(S)` on a slider or switch; `hide(k)` for parts that aren't in the drawing now; `opts` may be a function; `g` sorts switches under headings; `q:1` also puts a switch in the service ticket; `sheet` `{html(sim), draw(sim, el)}` fills an extra tab (needs `<button data-tab="sheet">` and `#p-sheet` in the page body), and `data-totab="sheet"` on a button opens it; `at` (0 to 1) where a phone's drawing starts scrolled; `data-n` on a `.part` its own name for the tooltip.
- Lessons: `lesson/lesson.js` + `lesson/kit.js`. `lesson/run.js` runs a trainer's own model inside a lesson; `heat_run.js` and `comb_run.js` hold the scenes for heating and combustion.
- Shared drawing library: `rz.js` (gradients, parts), `rz_cards.js` (part-card pictures).
- `oneoff/`: edit scripts that were already applied. Do not rerun.
