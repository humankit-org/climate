Great work so far, here's a list of notes:

General:
- Make a PLAN.md and update AGENTS.md

Hollow pie chart graphs:
- Bundle EU together, if possible. Clicking on it splits into small countries
- Clicking on a country is VERY laggy, which may also be causing some of the below bugs
- Clicking on a country again does not zoom out, and clicking on another country from the first highlights both still.
- Clicking on a country does not make the pie chart move nearly enough to the left. The zoom should be dependent on the size of the country in the pie chart, less zoom for larger countries as otherwise obviously it will leave the frame.
- Remove the inner per GDP circle, only have an inner population circle, switch it to instead have an option between switching the outer with regular emissions or trade-adjusted emissions and then remove the last chart (the trade-adjusted emissions chart in the last slide)
- Turn emissions by gas and emissions by source into a single slide, and make it two bar charts instead.
- clicking on the rest of the world switches to another hollow pie chart where there's no clicking countries interactibility. It shouldn't be switching pie charts at all, but zoom in on the original so it doesn't seem like the rest of the world is 100% by being all of the new pie chart.

Temperature slide:
- Bar chart does not align with 1.37 degrees on the axis
- Bar chart needs to be larger and in the dead center. Remove


Next two issues i want you to work on:
When clicking a country, i want it to transition to a UI where there are 4 things on screen. From left to right:
1. The pie chart zoomed in. The entire pie chart is not visible, but large, over halfway offscreen, zoomed in to only the relevant country and fills about the left 1/4th of the screen
2. A info box with information about this country. Emissions, population, ratio, etc. This info box is as tall as the current "large" info box on the right that's always there
3. A single bar "chart" (just a single bar, like warmingbar) that shows this countrys emissions in industry percentages. If i swipe left or right, it goes to another single bar that shows the countrys emissions in source of emission, and another that shows the countrys import/export percentages. Like i'm swiping between different bars that show different ways the country is emitting it's stuff. For now, i just need you to make a good framework for this "carousel" of bars, and we'll work on sourcing data later
4. The regular info-box that's usually there, but what it says might change dependent on which country is clicked, or what bar is currently visible.
