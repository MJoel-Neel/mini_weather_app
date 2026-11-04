"use client"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuShortcut,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Menu } from 'lucide-react';
import type { MenuDropdownProps } from "@/types/header.type"
import { NavLink } from "react-router";
import { useOpen } from "@/store/selectors/useWeatherStore.selector";
import { Kbd, KbdGroup } from "@/components/ui/kbd";


export default function MenuDropdown({ items }: MenuDropdownProps) {
    const open = useOpen()
    if (!items) return;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline">
                <Menu strokeWidth={1} />
            </Button>} />
            <DropdownMenuContent className='w-40 py-3'>
                <DropdownMenuGroup>

                    {
                        items.map(({ to, label, icon: Icon }) => (
                            <NavLink to={to} key={to}>
                                <DropdownMenuItem > {label}
                                    <DropdownMenuShortcut> {<Icon strokeWidth={1} />} </DropdownMenuShortcut>
                                </DropdownMenuItem> </NavLink>
                        ))
                    }


                    <DropdownMenuItem onClick={open}>
                        Search
                        <DropdownMenuShortcut>
                            <KbdGroup>
                                <Kbd> ⌘ </Kbd>
                                <span> + </span>
                                <Kbd> K </Kbd>
                            </KbdGroup>
                        </DropdownMenuShortcut>
                    </DropdownMenuItem>

                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
