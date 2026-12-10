import { useState, useEffect } from 'react';

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import AppLayout from './components/layout/AppLayout'

import Dashboard from './components/Dashboard';

import WorkoutsPage from './pages/WorkoutsPage';
import LogWorkoutPage from './pages/LogWorkoutPage';
import PersonalRecordPage from './pages/PersonalRecordPage';
import ProgressPage from './pages/ProgressPage';

type Theme = "dark" | "light";
const THEME_KEY = "gymtracker-theme";

function App() 
 {
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem(THEME_KEY);

    return savedTheme === "light" ? "light" : "dark";
  });

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(current => current === "dark" ? "light" : "dark");
  };


   return (
    <BrowserRouter>

      <Routes>

        <Route element={<AppLayout theme={theme} onToggleTheme={toggleTheme} />}>

          <Route index element={<Dashboard />} />
          <Route path="workouts" element={<WorkoutsPage />} />
          <Route path="log-workout" element={<LogWorkoutPage />} />
          <Route path="personal-record" element={<PersonalRecordPage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        
        </Route>

      </Routes>

    </BrowserRouter>
   )
}

export default App;