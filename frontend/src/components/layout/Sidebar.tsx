import { NavLink } from 'react-router-dom';

import {
    LayoutDashboard,
    Dumbbell,
    PlusCircle,
    Trophy,
    TrendingUp,
    Sun,
    Moon
} from 'lucide-react';

interface SidebarProps {
    theme: "dark" | "light";
    onToggleTheme: () => void;
}

function Sidebar({ theme, onToggleTheme }: SidebarProps) 
{
    const navigation = [
        {
            name: 'Dashboard',
            path: "/",
            icon: LayoutDashboard,
            end: true
        },
        {
            name: 'Workouts',
            path: "/workouts",
            icon: Dumbbell,
        },
        {
            name: "Log Workout",
            path: "/log-workout",
            icon: PlusCircle
        },
        {
            name: "Personal Records",
            path: "/personal-records",
            icon: Trophy
        },
        {
            name: "Progress",
            path: "/progress",
            icon: TrendingUp
        }
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">

                <div className="brand-icon">
                    <Dumbbell size={24} />
                </div>

                <div>
                    <h2>GYMTRACKER</h2>
                    <span>Track your workouts</span>
                </div>

            </div>

            <div className="sidebar-section">

                <span className="sidebar-label">
                    MENU
                </span>

                <nav className="sidebar-nav">
                    {navigation.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                            >
                                <Icon size={19} strokeWidth={2}/>
                                <span>{item.name}</span>

                            </NavLink>
                        )
                    })}
                </nav>
                
            </div>

            <div className="sidebar-bottom">

                <button
                    type="button"
                    className="theme-toggle"
                    role="switch"
                    aria-checked={theme === "dark"}
                    aria-label="Toggle dark mode"
                    onClick={onToggleTheme}
                >

                    <span className="theme-toggle-copy">

                        {theme === "dark" ? (<Moon size={18} />) : (<Sun size={18} />)}

                        <span>
                            {theme === "dark" ? "Dark Mode" : "Light Mode"}
                        </span>

                    </span>

                    <span className={`theme-switch ${theme === "dark" ? "is-dark" : ""}`}>
                        <span className="theme-switch-thumb"></span>
                    </span>
                </button>

                <div className="sidebar-footer">
                    <span>© 2026 GYMTRACKER</span>
                    <span>PERSONAL TRAINING LOG</span>
                </div>

            </div>
        </aside>
    )
}

export default Sidebar;