import { Logo } from "./logo"

export default function Footer () {
    return  <div className="shadow-2xl py-5 bg-card w-full">
      <div className="container mx-auto px-4 text-center 
      text-muted-foreground grid place-items-center dark:text-muted-foreground/80">
        <div className="flex items-center gap-1">&copy; 2026
               <Logo />
           MiniWeatherApp. All rights reserved.</div>
        <p className="text-sm">Powered by Open-Meteo & OpenStreetMap</p>
      </div>
    </div>
} 