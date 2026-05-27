import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider } from './components/Toast';
import Dashboard from './pages/Dashboard';
import LeadQualifier from './pages/LeadQualifier';
import ProspectResearch from './pages/ProspectResearch';
import OutreachGenerator from './pages/OutreachGenerator';
import ObjectionHandler from './pages/ObjectionHandler';
import CallSummary from './pages/CallSummary';
import './App.css';

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <BrowserRouter>
          <div className="app-layout">
            <Sidebar />
            <main className="main-content">
              <div className="page-content">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/qualify" element={<LeadQualifier />} />
                  <Route path="/research" element={<ProspectResearch />} />
                  <Route path="/outreach" element={<OutreachGenerator />} />
                  <Route path="/objections" element={<ObjectionHandler />} />
                  <Route path="/calls" element={<CallSummary />} />
                </Routes>
              </div>
            </main>
          </div>
        </BrowserRouter>
      </ToastProvider>
    </ErrorBoundary>
  );
}

