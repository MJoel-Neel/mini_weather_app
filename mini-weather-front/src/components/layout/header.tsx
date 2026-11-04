import { Link, NavLink } from "react-router"
import { useEffect, useState } from "react";
import { Search, Sun, Moon, Home, CalendarDays, Clock } from 'lucide-react';
import MenuDropdown from "./menuDropdown";
import type { NavLinksSchema } from "@/types/header.type";
import { useIsday, useSetTheme, useTheme, useToggle } from "@/store/selectors/useWeatherStore.selector";
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Logo } from "./logo";

export default function Header() {
    const theme = useTheme()
    const setTheme = useSetTheme()
    const isDay = useIsday()
    const [isDark, setIsDark] = useState<boolean>(() => {
        return theme === 'dark' ? true : false
    });
    const toggle = useToggle()

    //THEME CONFIGURATION
    useEffect(() => {
        const root = document.documentElement;
        root.className = theme === 'dark' ? 'dark' : 'light'
    }, [theme])
    useEffect(() => {
        setTheme(isDark ? 'dark' : 'light')
    }, [isDark])

    //LINK CLASSNAME
    const notActive = `hover:text-primary 
    transition-colors items-center flex gap-1 justify-center  mx-3
    duration-100`;
    const active = `text-primary bg-border/40 p-1 rounded ${notActive}`;
    const navLinkClass = ({ isActive }: { isActive: boolean }) => (
        isActive
            ? active
            : notActive);

    // Navigation links configuration
    const navLinks: NavLinksSchema[] = [
        { to: '/', label: 'Home', icon: Home },
        { to: '/weather/hourly', label: 'Hourly', icon: Clock },
        { to: '/weather/daily', label: 'Daily', icon: CalendarDays },
        { to: '/weather/today', label: 'Today', icon: Sun }
    ];

    return <div className="py-2 shadow-sm mb-2 md:max-w-250
    flex items-center justify-between
    rounded-full px-5 mx-auto w-9/10 backdrop-blur-2xl">

        {/*LOGO*/}
        <div>
            <Link to='/'
                className="font-bold text-lg">
                <Logo  />
            </Link>
        </div>

        {/*LINKS*/}
        <div className="text-sm font-medium hidden md:flex items-center gap-2">
            {navLinks.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={navLinkClass}>
                    {<Icon strokeWidth={1} size={15} />}
                    <span>{label}</span>
                </NavLink>
            ))}
        </div>

        {/*ACTIONS*/}
        <div className="flex items-center gap-3">

            <div className="rounded-full cursor-pointer 
            flex gap-1 p-2 hover:bg-border items-center"
                onClick={toggle}>
                <Search strokeWidth={1} />
                <div className="p-1 rounded bg-border">
                    <KbdGroup>
                        <Kbd> ⌘ </Kbd>
                        <span> + </span>
                        <Kbd> K </Kbd>
                    </KbdGroup>
                </div>
            </div>

            <div className="bg-border p-2 rounded-full cursor-pointer"
                onClick={() => setIsDark(!isDark)}>
                {
                    isDark ?
                        <Sun strokeWidth={1} />
                        :
                        <Moon strokeWidth={1} />
                }
            </div>

            <div className="rounded-full cursor-pointer flex md:hidden">
                <MenuDropdown items={navLinks} />
            </div>
        </div>
    </div>

}