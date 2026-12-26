import { Navigate, Route, Routes } from 'react-router-dom';
import Chatbot from './chatbot/Chatbot.jsx';
import HomePage from './pages/HomePage.jsx';
import MoviesPage from './pages/MoviesPage.jsx';

// The chatbot sits outside the pages, so the chat continues when the page changes.
export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/movies" element={<MoviesPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Chatbot />
    </>
  );
}
