import { BrowserRouter, Routes, Route } from "react-router-dom";

import StatsPage from "./pages/StatsPage";
import Dashboard from "./pages/Dashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/code/:code" element={<StatsPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
