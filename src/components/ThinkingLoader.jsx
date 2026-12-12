import { useEffect,useState } from "react";

const thoughts=[

"Looking carefully...",

"Checking proportions...",

"Finding construction lines...",

"Looking for confidence...",

"Comparing shapes...",

"Thinking..."

];

export default function ThinkingLoader(){

const[index,setIndex]=useState(0);

useEffect(()=>{

const timer=setInterval(()=>{

setIndex(prev=>(prev+1)%thoughts.length);

},1400);

return()=>clearInterval(timer);

},[]);

return(

<div
style={{
display:"flex",
alignItems:"center",
gap:"12px",
padding:"18px 0",
fontWeight:600,
color:"#6b5ed8"
}}
>

<div
style={{
width:"14px",
height:"14px",
borderRadius:"50%",
background:"#7b61ff",
animation:"pulse 1s infinite"
}}
/>

{thoughts[index]}

</div>

);

}