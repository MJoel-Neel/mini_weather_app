import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

interface WeatherState {
  search: string;
  isOpen: boolean;
  city: string;
  theme: string,
  isDay: number,
  weatherCode: number,
}

interface WeatherActions {
  setSearch: (search: string) => void;
  toggle: () => void;
  open: () => void;
  close: () => void;
  setCity: (value: string) => void;
  setTheme: (theme: string) => void,
  setIsDay: (day: number) => void,
  setWeatherCode: (code: number) => void
}

type WeatherStore = WeatherState & WeatherActions;

const useWeatherStore = create<WeatherStore>()( 
  persist((set) => ({
    isOpen: false,
    search: '',
    city: '',
    theme: 'light',
    isDay: 1,
    weatherCode: 4,

    setSearch: (value) => set({ search: value }),
    toggle: () => set((state) => ({ isOpen: !state.isOpen })),
    open: () => set({ isOpen: true }),
    close: () => set({ isOpen: false }),
    setCity: (value) => set({ city: value }),
    setIsDay: (value) => set({isDay: value}),
    setTheme: (value) => set({theme: value}),
    setWeatherCode: (value) => set({weatherCode: value})
  }), {
      name: 'mini-weather-app-storage',
      storage: createJSONStorage(() => localStorage), 
      partialize: (state) => ({ city: state.city, theme: state.theme }),
    }
    ));

export default useWeatherStore;