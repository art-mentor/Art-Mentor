export function generateMission(detector){

switch(detector.focus){

case"Structure":

return{

title:"Build Better Structure",

description:
"Draw five heads using only circles and guide lines.",

time:"20 minutes"

};

case"Rendering":

return{

title:"Improve Rendering",

description:
"Practice light and shadow using one object.",

time:"25 minutes"

};

case"Values":

return{

title:"Paint Light",

description:
"Create a simple grayscale painting.",

time:"30 minutes"

};

default:

return{

title:"Daily Sketch",

description:
"Fill one page with quick sketches.",

time:"20 minutes"

};

}

}