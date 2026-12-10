# School Streets Pitch

Pitch deck for the MUSA 5080 final: a model that forecasts next year's school-hour crashes on every street in front of a Philadelphia school. Oscar Luo, Chenyan Zhao, Xuanyu Zhou and Terry Xu.

Live: https://oscarcarrotluo.github.io/school-streets-pitch/

Arrow keys or space turn the page, N shows the speaker notes, F goes full screen, and hovering a dot at the bottom names its slide. `script.md` has the same notes as plain text. Slides 1 to 17 are the pitch; 18 to 26 are backup for questions.

The numbers come from the team repo `ppa_final`:

- `data_main.js`, for the pitch: the 2026 forecast by crash type, school zones, and the comparisons by income, school type and road class, from the main branch.

      git -C ../ppa_final archive main | tar -x -C /tmp/ppa_main
      Rscript build/export_main.R /tmp/ppa_main data_main.js

- `data.js`, for the backup slides and the Stetson drawing: the six-year replay, camera candidates and calibration, from the dev2 branch. Both branches carry the same 2026 forecast.

      Rscript build/export_dev2.R ../ppa_final build/data_branches.js data.js

US figures: NHTSA, Traffic Safety Facts, 2024 Data: Children (DOT HS 813 811).
