import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { StudioPage } from './pages/StudioPage';
import { ContactPage } from './pages/ContactPage';
import { StartProjectPage } from './pages/StartProjectPage';
import { RequestConsultationPage } from './pages/RequestConsultationPage';
import { ProposalViewPage } from './pages/ProposalViewPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function NotFoundPage() {
  return (
    <section className="py-24 px-4 text-center space-y-5">
      <p className="font-mono text-xs text-[#6D28D9] dark:text-[#A78BFA]">404</p>
      <h1 className="font-display text-3xl font-bold tracking-tight">Page Not Found</h1>
      <p className="text-sm text-[#525266] dark:text-[#A1A1AA] max-w-md mx-auto">
        The page you requested does not exist or has moved.
      </p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium"
        >
          Back to Home
        </Link>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/studio" element={<StudioPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/start-project" element={<StartProjectPage />} />
              <Route path="/request-consultation" element={<RequestConsultationPage />} />
              <Route path="/proposal/:proposalId" element={<ProposalViewPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
