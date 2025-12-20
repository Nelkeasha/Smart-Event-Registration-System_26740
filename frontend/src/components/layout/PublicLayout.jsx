import { Outlet } from 'react-router-dom';
import { PublicHeader } from './PublicHeader';
import Footer from './Footer';

const PublicLayout = () => {
    return (
        <div className="min-h-screen bg-muted/10 flex flex-col">
            <PublicHeader />
            <main className="flex-1">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
};

export default PublicLayout;


