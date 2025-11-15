
import React from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import type { User } from './types';
import { UserRole } from './types';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SiteContentProvider } from './contexts/SiteContentContext';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import WorkerDashboard from './pages/WorkerDashboard';
import EmployerDashboard from './pages/EmployerDashboard';
import JobSearchPage from './pages/JobSearchPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import AboutUsPage from './pages/AboutUsPage';
import ContactPage from './pages/ContactPage';
import CareersPage from './pages/CareersPage';
import BlogPage from './pages/BlogPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsOfServicePage from './pages/TermsOfServicePage';


// Fix: Replaced JSX.Element with React.ReactElement to resolve "Cannot find namespace 'JSX'" error.
const ProtectedRoute: React.FC<{ children: React.ReactElement; role: UserRole }> = ({ children, role }) => {
    const { user } = useAuth();
    const location = useLocation();

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (user.role !== role) {
        return <Navigate to="/" replace />;
    }

    return children;
};


function App() {
    return (
        <AuthProvider>
            <SiteContentProvider>
                <HashRouter>
                    <div className="min-h-screen flex flex-col">
                        <Header />
                        <main className="flex-grow">
                            <Routes>
                                <Route path="/" element={<HomePage />} />
                                <Route path="/login" element={<AuthPage mode="login" />} />
                                <Route path="/register" element={<AuthPage mode="register" />} />
                                <Route path="/jobs" element={<JobSearchPage />} />

                                {/* Static & Legal Pages */}
                                <Route path="/about" element={<AboutUsPage />} />
                                <Route path="/contact" element={<ContactPage />} />
                                <Route path="/careers" element={<CareersPage />} />
                                <Route path="/blog" element={<BlogPage />} />
                                <Route path="/privacy" element={<PrivacyPolicyPage />} />
                                <Route path="/terms" element={<TermsOfServicePage />} />

                                <Route 
                                    path="/worker/dashboard" 
                                    element={
                                        <ProtectedRoute role={UserRole.WORKER}>
                                            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                                                <WorkerDashboard />
                                            </div>
                                        </ProtectedRoute>
                                    } 
                                />
                                
                                <Route 
                                    path="/employer/dashboard" 
                                    element={
                                        <ProtectedRoute role={UserRole.EMPLOYER}>
                                            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                                                <EmployerDashboard />
                                            </div>
                                        </ProtectedRoute>
                                    } 
                                />
                                
                                {/* Admin Routes */}
                                <Route path="/admin/login" element={<AdminLoginPage />} />
                                <Route 
                                    path="/admin/dashboard"
                                    element={
                                        <AdminProtectedRoute>
                                            <AdminDashboard />
                                        </AdminProtectedRoute>
                                    }
                                />

                                <Route path="*" element={<Navigate to="/" />} />
                            </Routes>
                        </main>
                        <Footer />
                    </div>
                </HashRouter>
            </SiteContentProvider>
        </AuthProvider>
    );
}

export default App;