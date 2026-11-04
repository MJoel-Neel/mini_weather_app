export const queryKeys = {
  weather: {
    all: ['weather'] as const, 
    details: () => [...queryKeys.weather.all, 'detail'] as const,
    detail: (city: string) => [...queryKeys.weather.details(), city] as const,
  }
};
