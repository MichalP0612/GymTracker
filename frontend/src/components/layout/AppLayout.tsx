import { Outlet } from 'react-router-dom';

import Sidebar from './Sidebar';
import TopBar from './TopBar';

interface AppLayoutProps {
    theme: "dark" | "light";
    onToggleTheme: () => void;
}

function AppLayout({ theme, onToggleTheme }: AppLayoutProps) 
{
    return (
        <div className="app-shell" data-theme={theme}>

            <Sidebar theme={theme} onToggleTheme={onToggleTheme} />

            <div className="app-main">

                <TopBar />

                <main className="page-content">

                    <Outlet />

                </main>

            </div>

        </div>
    );
}

export default AppLayout;