import useWeatherStore from '../useWeatherStore';

// STATE SELECTORS (Values)
export const useSearch = () => {
    return useWeatherStore((state) => state.search);
};

export const useIsOpen = () => {
    return useWeatherStore((state) => state.isOpen);
};

// ACTION SELECTORS (Functions)
export const useSetSearch = () => {
    return useWeatherStore((state) => state.setSearch);
};

export const useToggle = () => {
    return useWeatherStore((state) => state.toggle);
};

export const useClose = () => {
    return useWeatherStore((state) => state.close);
};

export const useOpen = () => {
    return useWeatherStore((state) => state.open);
};

export const useCity = () => {
    return useWeatherStore((state) => state.city);
};
export const useSetCity = () => {
    return useWeatherStore((state) => state.setCity);
};



export const useTheme = () => {
    return useWeatherStore((state) => state.theme);
};

export const useSetTheme = () => {
    return useWeatherStore((state) => state.setTheme);
};

export const useIsday = () => {
    return useWeatherStore((state) => state.isDay);
};
export const useSetIsDay = () => {
    return useWeatherStore((state) => state.setIsDay);
};

export const useWeatherCode = () => {
    return useWeatherStore((state) => state.weatherCode);
};
export const useSetWeatherCode = () => {
    return useWeatherStore((state) => state.setWeatherCode);
};
 
// COMBINED SELECTORS (Optional - Convenience)
export const useSearchState = () => {
    const search = useSearch();
    const setSearch = useSetSearch();
    return { search, setSearch };
};

export const useDialogState = () => {
    const isOpen = useIsOpen();
    const open = useOpen();
    const close = useClose();
    const toggle = useToggle();
    return { isOpen, open, close, toggle };
};