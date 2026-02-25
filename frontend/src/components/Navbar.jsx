import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FileStack, LogOut, Users, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar container">
            <div className="nav-content">
                <Link to="/" className="nav-logo">
                    <FileStack className="nav-logo-icon" size={28} />
                    <span>AgencyTrack</span>
                </Link>

                {user && (
                    <div className="nav-links">
                        <Link to="/" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <LayoutDashboard size={18} /> Dashboard
                        </Link>

                        {user.role === 'admin' && (
                            <Link to="/users" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Users size={18} /> Users
                            </Link>
                        )}

                        <div style={{ marginLeft: '12px', paddingLeft: '20px', borderLeft: '1px solid rgba(255,255,255,0.1)' }}>
                            <span className="badge badge-admin" style={{ marginRight: '16px' }}>{user.department}</span>
                            <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '6px 12px' }}>
                                <LogOut size={16} /> Logout
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
