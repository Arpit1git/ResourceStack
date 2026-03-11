import { useEffect } from "react";
import { useState } from "react"

export const useOnlineStatus = () => {
   
     const [isOnline, setIsOnline] = useState(navigator.onLine);

   //  // console.log("navigator.onLine :",navigator.onLine); // boolean 
     

     useEffect(() => {
        const handleOnline = ()=>setIsOnline(true);
        const handleOffline = ()=>setIsOnline(false);
        
        window.addEventListener('online',handleOnline);
        window.addEventListener('offline',handleOffline);

        return ()=>{
            window.removeEventListener('online',handleOnline);
            window.removeEventListener('offline',handleOffline);
        }

     }, [])
     

  return  isOnline;
}

/* 
The Logic (Why we remove it):

Prevent Memory Leaks: If you navigate to a different page where this hook isn't used, but you didn't remove the listener, the browser is still holding onto a reference to your old component. It keeps trying to "tap it on the shoulder," even though the component is dead. This eats up memory (RAM).

Prevent Double Listening: In React, components sometimes unmount and remount quickly. If you didn't remove the old listener, you would add a second one. Then a third. Suddenly, one internet glitch triggers your code 50 times at once!
*/
