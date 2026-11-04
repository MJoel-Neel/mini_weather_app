import { getWeatherIconPath } from "@/utils/weatherIcons";
import { useEffect, useState } from "react";

interface WeatherIconcardProps {
    code: number;
    className?: string;
    isDay?: number
}

export function WeatherIconcard({ 
    code, 
    className = '',
    isDay
}: WeatherIconcardProps) {
    const [iconSrc, setIconSrc] = useState<string>('')
    useEffect(() => {
        setIconSrc(getWeatherIconPath(code, isDay))
    }, [code, isDay])
    //const iconSrc = getWeatherIconPath(code, isDay)
    return ( <div>
        <div>
            { iconSrc ?
            <img 
            src={iconSrc.toString()}
            className={className}
            loading='lazy'
        /> : 
        <span className={className}>

        </span>
        }
        </div>
    </div>
        
    );
}
