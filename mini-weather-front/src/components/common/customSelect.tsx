import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

import { type LucideIcon } from "lucide-react"


interface HourlySelectProps {
    items: any[];
    onValueChange: (value: string) => void;
    label: string;
    placeholder: string;
    value: string;
    Icon?: LucideIcon
}

export function CustomSelect({ items, value = '', onValueChange, label, placeholder, Icon }: HourlySelectProps) {
    return (<Select items={items} onValueChange={(value) => onValueChange(value ?? '')} value={value}>
        <SelectTrigger className="w-full">
            <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
            <SelectGroup>
                <SelectLabel> {label} </SelectLabel>
                {items.map((item) => (
                    <SelectItem key={item.value} value={item.value} className="flex items-center gap-5">
                        {Icon && <Icon size={18} strokeWidth={1} />}
                        {item.label}
                    </SelectItem>
                ))}
            </SelectGroup>
        </SelectContent>
    </Select>)
}