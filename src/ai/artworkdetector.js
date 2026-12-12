export function detectArtwork(profile){

const artTypes=profile.artTypes||[];

let result={

category:"Sketch",

focus:"Structure",

difficulty:"Beginner",

confidence:82,

strength:"Line Confidence",

weakness:"Construction",

};

if(artTypes.includes("Digital Art")){

result.category="Digital Painting";

result.focus="Rendering";

result.strength="Brush Control";

result.weakness="Lighting";

}

if(artTypes.includes("Painting")){

result.category="Painting";

result.focus="Values";

result.strength="Color Choice";

result.weakness="Contrast";

}

return result;

}