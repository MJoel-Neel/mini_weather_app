import MainLayout from "@/components/layout/mainLayout";
import Home from "@/pages/home";
import { createBrowserRouter } from "react-router";
import Daily from "@/pages/daily";
import Hourly from "@/pages/hourly";
import NotFound from "@/pages/notFound";
import Today from "@/pages/today";

export const weatherRoute = createBrowserRouter([
    {
        path: '/',
        element: <MainLayout />,
        children: [
            { index: true, element: <Home /> },
            { path: 'weather/daily', element: <Daily /> },
            { path: 'weather/hourly', element: <Hourly /> },
            { path: 'home', element: <Home /> },
            { path: 'weather/today', element: <Today /> },
            { path: '*', element: <NotFound /> },
        ]
    }
])