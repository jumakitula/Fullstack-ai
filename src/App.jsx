import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Sentiment from './pages/Sentiment.jsx';
import ImageClassifier from './pages/ImageClassifier.jsx';
import History from './pages/History.jsx';
import { isDemo } from './services/api';

export default function App() {
  return (
    <>
      <Navbar />
      {isDemo && (
        <p className="demo-banner">Running in browser demo mode (set VITE_API_URL to connect Flask backend).</p>
      )}
      <main className="page">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sentiment" element={<Sentiment />} />
          <Route path="/image" element={<ImageClassifier />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>
    </>
  );
}
