import { SearchIcon } from "lucide-react"
import { Spinner } from "@/components/ui/spinner"
import {
    Field,
    FieldDescription,
} from "@/components/ui/field"
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput
} from "@/components/ui/input-group"
import useDebounce from '@/hooks/useDebounce';
import { useEffect, useState } from "react";
import useCountryQuery from "@/hooks/useCountryQuery";
import { useSearchState } from "@/store/selectors/useWeatherStore.selector";

export default function SearchInput() {
    const { search, setSearch } = useSearchState()
    const { isFetching } = useCountryQuery(search)
    const [localSearch, setLocalSearch] = useState<string>(search)
    const debounceSearchValue = useDebounce<string>(localSearch, 1000)

    const handleSearchValueChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        setLocalSearch(e.target.value)
    }

    useEffect(() => {
        setSearch(debounceSearchValue)
    }, [localSearch, debounceSearchValue]);

    return <div>
        <Field className="w-full" >
            <InputGroup >
                <InputGroupInput id="inline-start-input" value={localSearch}
                    placeholder="Search..." autoFocus onChange={handleSearchValueChange} />
                <InputGroupAddon align="inline-start">
                    <SearchIcon className="text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupAddon align="inline-end">
                    {isFetching && <Spinner />}
                </InputGroupAddon>
            </InputGroup>
            <FieldDescription>Search for a country</FieldDescription>
        </Field>
    </div>
}