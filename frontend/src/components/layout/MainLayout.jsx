import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Header } from './Header';
// import Topbar from './Topbar'; // Deprecated
import Footer from './Footer';

const MainLayout = () => {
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
        </div>
    );
};

export default MainLayout;
