# School Streets: what to say

Oscar Luo, Chenyan Zhao, Xuanyu Zhou and Terry Xu. About 4.8 minutes for slides 1 to 17 (717 words), roughly 17 seconds each; slides 3 to 5 share one map card and can go quickly. Slides 18 to 26 are backup for questions. Arrow keys or space turn the page, N shows these notes on screen, F goes full screen, and hovering a dot at the bottom names its slide.

**1 · School streets**
Good afternoon. We are Oscar, Chenyan, Xuanyu and Terry. We built a model that forecasts next year's school-hour crashes on every street in front of a Philadelphia school, so the city can protect students before the crash.

**2 · Background**
Traffic crashes are a leading cause of death for American children. In 2024, 1,032 children 14 and under were killed and about 160,000 injured: three deaths and 440 injuries a day. In Philadelphia, if nothing changes, our model expects 33 speeding-related crashes, 163 pedestrian crashes and 49 that kill or seriously injure someone on school streets in school hours next year. Our goal is to predict where.

**3 · Speeding**
Here is next year, one crash type at a time, from the smallest impact to the largest. Speeding first: about 33 school-hour crashes. Hunting Park, Overbrook and Olney carry the most, and the highest street is North Broad Street at Multi-Cultural Academy.

**4 · Pedestrian**
Pedestrian crashes are far more common: about 163 next year. Logan Square, Cobbs Creek and Olney carry the most, and the highest single street is Market Street at Freire Charter School, about one and a half a year.

**5 · KSI**
And the worst outcome: about 49 crashes that kill or seriously injure someone, close to the 51 we saw in 2025. Hunting Park, Logan Square and Olney carry the most, and the highest single street is West Girard Avenue at High School of the Future.

**6 · Today**
How does the city decide today? It counts five years of school-hour crashes within 800 feet of each school: serious injuries, pedestrian crashes and speeding. The final list was edited by hand.

**7 · Coverage**
A count also leaves most of the city blank. Serious school-hour crashes are rare, about 42 a year, and in 2021 to 2025, 330 of 456 school zones had none. A count scores them all zero and cannot tell them apart. The forecast gives every zone and every street a number.

**8 · One street**
So we rank streets, not schools. One row is one street that fronts one campus, about the legal zone. Stetson Middle School becomes five rows, and 14 of its 19 school-hour crashes are on East Allegheny Avenue.

**9 · Context**
What predicts next year? A street's own past is not enough: with only its own history, the AUC for serious crashes falls from 0.80 to 0.55. Crashes nearby, on the school's other streets and in a ring around it, and the type of road do the work.

**10 · Forecast**
We fit three Poisson regressions, one each for pedestrian, speeding and serious-injury crashes. Trained on 2016 to 2022 and tested on 2023 to 2025, each separates next year's crash streets with an AUC of about 0.80.

**11 · Top ten**
Adding the three forecasts gives each street one danger score. Six of the ten most dangerous school streets for 2026 are on Broad Street, and the top ten percent of streets carry 43 percent of the expected danger. That is where to start.

**12 · Income**
Low-income tracts hold 43 percent of school streets, but had 52 percent of serious school-hour crashes in 2023 to 2025 and hold half of our 2026 top ten percent. High-income tracts: 28 percent of streets, 20 percent of both. Protection should start with low-income school streets.

**13 · Schools**
District high schools have 16 percent of school streets but a quarter of the top ten percent; a high-school street carries 1.5 times the danger of a K-8 street. K-8 schools are 40 percent of streets and a quarter of the list.

**14 · Big roads**
The road matters most. Major arterials are 11 percent of school streets but two thirds of our top ten percent. Local streets are 41 percent of school streets and none of it.

**15 · Use it**
How can the city use this? Refit and publish the list every January. Put police and crossing guards on the top streets at arrival and dismissal. Alert parents and map safer routes. Fund more school buses where walking is most dangerous. And add speed cameras, which state law now allows.

**16 · The law**
In December 2023 Pennsylvania renewed Philadelphia's speed-camera program and allowed cameras in school zones, five at a time. In March 2025 the city named seven pilot zones from past crash counts; six of them are already in our 2026 top fifty. When the cameras move, a forecast shows where danger is heading.

**17 · Thank you**
This is our forecast for every school zone in Philadelphia next year. Thank you. We are happy to take questions.

**18 · Ranking**  (backup)
On the test years the forecast separates the streets that go on to have a school-hour pedestrian or serious crash with an AUC of 0.805. The city's five-year count gets 0.722. The gap holds for each crash type and is widest for serious crashes.

**19 · Reach**  (backup)
We replayed six years, 2020 to 2025, picking sites each year under the same rules, with every forecast trained only on earlier years. The longer the list, the more the forecast wins: ten percent more crash points in the top 18 streets a year, twenty percent more in the top 91.

**20 · Five**  (backup)
At exactly five sites, no method wins every year. Over six years the count caught 143 points, the forecast 128, and a rule that needs a street to rank high on both lists caught 130. Single years swing by twenty points.

**21 · 2026 sites**  (backup)
If asked where the cameras should go in 2026: after skipping streets that already have corridor cameras, the five candidates start with Freire Charter on Market Street and a school at 5612 Greene Street on West Chelten Avenue. Two are already pilot zones.

**22 · Errors**  (backup)
Who is hurt when it is wrong? A crash-free low-income street is flagged 2.9 times as often as a high-income one, against 2.0 times for the count. And district K-8 schools are missed: only one in ten of their crash streets is flagged.

**23 · Safeguards**  (backup)
Refit and publish every year. Show the five-year count beside the forecast. Label existing cameras and record when they start. Keep the 60-day warning and put fines into permanent traffic calming. Report the income mix every year, with review slots for K-8 schools.

**24 · Checks**  (backup)
Every check the brief asks for: out-of-time testing, leave-one-council-district-out, Moran's I on residuals with neighbours whose zones do not overlap, confusion matrices and year-by-year results. MAPE is undefined because most counts are zero.

**25 · Calibration**  (backup)
By decile of the forecast, predicted and observed school-hour points line up. In the top decile the forecast was 1.80 points a street-year and the observed 1.74.

**26 · Data**  (backup)
Crashes from OpenDataPhilly and the city's transportation office, 2013 to 2025; school parcels, street centerlines, speed limits and signals; SEPTA bus ridership and ACS income by tract. National figures from NHTSA.
