import { useEffect, useState } from "react";

export default function TypingBubble({
    text,
    speed = 18,
    onComplete
}){

    const [display,setDisplay]=useState("");

    useEffect(()=>{

        let i=0;

        setDisplay("");

        const timer=setInterval(()=>{

            i++;

            setDisplay(text.slice(0,i));

            if(i>=text.length){

                clearInterval(timer);

                onComplete?.();

            }

        },speed);

        return()=>clearInterval(timer);

    },[text]);

    return(

        <div className="message message-show">

            {display}

        </div>

    );

}