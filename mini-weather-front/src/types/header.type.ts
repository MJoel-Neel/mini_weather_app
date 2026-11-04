import type { LucideIcon } from "lucide-react";

export interface MenuDropdownProps {
    items: NavLinksSchema[];
}

export interface NavLinksSchema {
    to: string;
    label: string;
    icon: LucideIcon;
}