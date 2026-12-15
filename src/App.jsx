import { Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import NewBrewPage from './pages/NewBrewPage';
import EditBrewPage from './pages/EditBrewPage';

export default function App() {
  return (
    <div className="app-shell">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/new" element={<NewBrewPage />} />
        <Route path="/edit/:id" element={<EditBrewPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
