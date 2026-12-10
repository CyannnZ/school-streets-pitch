# School Streets: what to say

Oscar Luo, Chenyan Zhao, Xuanyu Zhou and Terry Xu. About 5 minutes for slides 1 to 16, roughly 18 seconds each. Slides 17 to 19 are backup for questions. Arrow keys or space turn the page, N shows these notes on screen, F goes full screen, and hovering a dot at the bottom names its slide.

**1 · School streets**
Good afternoon. We are Oscar, Chenyan, Xuanyu and Terry. Philadelphia can run speed cameras in only five school zones at a time. We built a forecast that ranks every street fronting a K-12 school, so the city can act on next year's danger instead of last year's.

**2 · Background**
In December 2023 Pennsylvania renewed Philadelphia's speed-camera program and allowed a pilot in school zones, five at a time. In March 2025 the city's transportation office picked the first seven, on these streets. The cameras are meant to move once the first sites are evaluated, so the city will have to choose again.

**3 · Today**
Today the choice is a count. For each school, the city adds up five years of crashes on weekdays between 7 and 4, within 800 feet: five points for a death or serious injury, three for a pedestrian crash, one for speeding. The final list was also edited by hand.

**4 · Rare**
The problem is that these crashes are rare. Across all 1,826 school streets there are about 42 serious school-hour crashes a year, and 97.7 percent of street-years have none. A five-year count of something that rare is mostly noise below the very top.

**5 · One street**
We rank streets, not schools. One row is one street that fronts one campus, about the 1,600-foot legal zone. Stetson Middle School, one of the pilot zones, becomes five rows, and fourteen of its nineteen school-hour crashes are on East Allegheny Avenue. The camera goes on a street, so we name the street.

**6 · Forecast**
For each street we fit three Poisson regressions, one per crash type, because the outcomes are counts. We train on 2016 to 2022 and test on 2023 to 2025. The city's weights only combine the three forecasts at the end.

**7 · Context**
What carries the forecast? Keep only a street's own past and the AUC for serious crashes falls from 0.80 to 0.55. Nearby crashes and the type of road do the work. Neighbourhood effects, school type and a five-year history term did not help, so we kept the simpler model.

**8 · Ranking**
On the test years the forecast separates the streets that go on to have a school-hour pedestrian or serious crash with an AUC of 0.805. The city's five-year count gets 0.722. The gap holds for each crash type and is widest for serious crashes.

**9 · Reach**
Now the decision itself. We replayed six years, 2020 to 2025, picking sites each year under the same rules, with every forecast trained only on earlier years. The longer the list, the more the forecast wins: ten percent more crash points in the top 18 streets a year, twenty percent more in the top 91.

**10 · Five**
At exactly five sites, no method wins every year. Over six years the count caught 143 points, the forecast 128, and a rule that needs a street to rank high on both lists caught 130. Single years swing by twenty points, so for the cameras we recommend the rule that needs both.

**11 · Change**
So here is what changes. Every January the city refits the model and publishes the list and the code. It field-checks the top 18 school streets, not five. And the five cameras go to streets that rank high on both the forecast and the five-year count.

**12 · 2026**
For 2026, after skipping streets that already have corridor cameras, the five candidates start with Freire Charter on Market Street and a school at 5612 Greene Street on West Chelten Avenue. Two are already pilot zones, and six of the city's seven pilot zones rank in our top 50.

**13 · Who gains**
Who gains? Low-income tracts hold 43 percent of school streets and get 52 percent of the forecast's flags, because that is where next year's crashes happen. The streets that join the list when we switch from the count have twice the crash rate of the streets that leave it.

**14 · Errors**
Who is hurt when it is wrong? A crash-free low-income street is flagged 2.9 times as often as a high-income one, against 2.0 times for the count, so fines without benefit fall there. And district K-8 schools are missed: only one in ten of their crash streets is flagged.

**15 · Safeguards**
So we recommend safeguards. Refit and publish every year. Show the five-year count beside the forecast. Label existing cameras and record when they start. Keep the 60-day warning and put fines into permanent traffic calming. And report the income mix every year, with review slots for K-8 schools.

**16 · Thank you**
A forecast that ranks the whole city better, and tells you where it does not yet. Thank you. We are happy to take questions.

**17 · Checks**  (backup)
Backup. Every check the brief asks for: out-of-time testing, leave-one-council-district-out, Moran's I on residuals with neighbours whose zones do not overlap, confusion matrices and year-by-year results. MAPE is undefined because most counts are zero.

**18 · Calibration**  (backup)
Backup. By decile of the forecast, predicted and observed school-hour points line up. In the top decile the forecast was 1.80 points a street-year and the observed 1.74.

**19 · Branches**  (backup)
Backup. Our two earlier branches shared their inputs. main forecast all-hours crashes and told the fairness story; dev forecast school hours and validated each crash type. dev2 keeps dev's model, replays 5, 18 and 91 sites over six years, adds the both-lists camera rule and asks main's equity questions on one list.
