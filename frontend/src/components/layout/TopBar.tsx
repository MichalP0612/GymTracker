import { Activity } from 'lucide-react';

function TopBar() 
{
    return (
        <header className="topbar">

            <div className="topbar-title">
                <Activity size={19} />
                <span>Strength Training</span>
            </div>

            <div className="topbar-right">
                <span className="status-indicator"></span>
                <span>Training Dashboard</span>
            </div>

        </header>
    );
}

export default TopBar;