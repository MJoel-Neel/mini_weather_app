import { Building2, Earth } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import useCountryQuery from "@/hooks/useCountryQuery";
import { useClose, useSearchState, useSetCity } from "@/store/selectors/useWeatherStore.selector";
import { isCountryData } from "@/utils/typeGuard";


export default function ShowCountry() {
  const { search } = useSearchState()
  const close =  useClose()
  const { data, isFetching } = useCountryQuery(search)
  const setCity = useSetCity()

  if(isFetching) return  <CountrySkeleton />;

  if (!isCountryData(data)) {
    return (
      <div className="p-4 text-center 
      place-items-center gap-3 text-muted-foreground
      grid grid-cols-1">
        <Earth strokeWidth={0.5} size={75} />
        <div className="text-sm">
          <p>No country found. </p>
          Try searching for a country/city.
          </div>
        {search && <p className="text-xs mt-2">Search: "{search}"</p>}
      </div>
    );
  }

  const handleCitySetUp = (cityName : string) => {
    setCity(cityName.trim())
    close()
  }

  const resultsLength = data?.data.length

  return <div>
    <p className="justify-between items-center
    flex gap-2 pb-2">
      <span className="text-muted-foreground text-sm">City/Country</span>
      <span className="text-xs ring-2 ring-border
    p-1 rounded bg-border/30"> results: {resultsLength} </span>
    </p>
    <div className="space-y-4 ">

      {data?.data.map(({display_name}, index) => (
        <div key={index} className="p-2 hover:bg-border
        bg-border/40  cursor-pointer
        ring-border ring-2 rounded text-sm
        flex gap-3 items-center font-medium"
        onClick={() => handleCitySetUp(display_name) }>
          <Building2 size={15} strokeOpacity={0.7}
            strokeWidth={1} className="w-1/10" />
          <span className="w-8/10 break-normal">
            {display_name}
          </span>
        </div>
      ))}
    </div>
  </div>
}

function CountrySkeleton() {
  return <div>
    <div className="flex items-center justify-between mb-4">
      <Skeleton className="bg-border h-5 w-30 rounded-sm" />
      <Skeleton className="bg-border h-5 w-30 rounded-sm" />
    </div>

    <div className="flex flex-col gap-3">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="grid grid-cols-[1fr_9fr] gap-3">
          <Skeleton className="bg-border h-7 rounded-sm" />
          <Skeleton className="bg-border h-7 rounded-sm" />
        </div>
      ))}
    </div>

  </div>
}