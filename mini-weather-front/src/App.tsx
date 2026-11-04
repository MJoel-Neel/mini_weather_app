import { RouterProvider } from 'react-router'
import { weatherRoute } from "./routes"

function App() {
  return <RouterProvider router={weatherRoute} /> 
}

export default App