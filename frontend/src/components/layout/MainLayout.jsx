import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Header } from './Header';
import Footer from './Footer';
import { useAuth } from '../../hooks/useAuth';
import AIAssistant from '../ai/AIAssistant';

const MainLayout = () => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="text-lg">Loading...</div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="flex h-screen bg-muted/30">
            <Sidebar />
            <div className="flex-1 flex flex-col ml-64 transition-all duration-300">
                <Header />
                <main className="flex-1 p-6 overflow-y-auto">
                    <Outlet />
                </main>
                <Footer />
            </div>
            <AIAssistant />
        </div>
    );
};

export default MainLayout;
