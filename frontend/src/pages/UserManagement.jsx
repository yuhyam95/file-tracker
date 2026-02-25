import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Users, UserPlus, Trash2 } from 'lucide-react';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Form State
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('user');
    const [department, setDepartment] = useState('');

    const { user } = useContext(AuthContext);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/users`);
            setUsers(res.data);
            setError('');
        } catch (err) {
            setError('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/users`, {
                username,
                password,
                role,
                department
            });
            setUsers([...users, res.data]);

            // Reset form
            setUsername('');
            setPassword('');
            setRole('user');
            setDepartment('');
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create user');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this user?')) {
            try {
                await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/users/${id}`);
                setUsers(users.filter(u => u._id !== id));
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to delete user');
            }
        }
    };

    if (user?.role !== 'admin') {
        return (
            <div className="container" style={{ textAlign: 'center', marginTop: '40px' }}>
                <h2 style={{ color: 'var(--danger-color)' }}>Access Denied</h2>
                <p>You do not have permission to view this page.</p>
            </div>
        );
    }

    return (
        <div className="container" style={{ paddingBottom: '40px', marginTop: '32px' }}>
            <div className="dashboard-grid">
                {/* Left Column - Create User Form */}
                <div>
                    <div className="glass-panel" style={{ position: 'sticky', top: '90px' }}>
                        <h2 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <UserPlus size={20} className="nav-logo-icon" /> Create User
                        </h2>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Username</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="e.g. jdoe"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Secure password"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Department</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    required
                                    value={department}
                                    onChange={(e) => setDepartment(e.target.value)}
                                    placeholder="e.g. HR, Finance, IT"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Role</label>
                                <select
                                    className="form-select"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                >
                                    <option value="user">Standard User</option>
                                    <option value="admin">Administrator</option>
                                </select>
                            </div>

                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                                Create Account
                            </button>
                        </form>
                        {error && <div className="error-msg" style={{ marginTop: '16px' }}>{error}</div>}
                    </div>
                </div>

                {/* Right Column - User List */}
                <div>
                    <div className="glass-panel" style={{ minHeight: '600px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Users size={24} className="nav-logo-icon" /> Systems Users
                            </h2>
                        </div>

                        {loading ? (
                            <div style={{ textAlign: 'center', padding: '40px' }}><div className="spinner"></div></div>
                        ) : users.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                                No active users found.
                            </div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Username</th>
                                            <th>Department</th>
                                            <th>Role</th>
                                            <th>Created At</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map((u) => (
                                            <tr key={u._id}>
                                                <td><strong>{u.username}</strong></td>
                                                <td>{u.department}</td>
                                                <td>
                                                    <span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-incoming'}`}>
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                                                    {new Date(u.createdAt).toLocaleDateString()}
                                                </td>
                                                <td>
                                                    {u.username !== user.username && (
                                                        <button
                                                            className="btn btn-danger"
                                                            style={{ padding: '6px' }}
                                                            onClick={() => handleDelete(u._id)}
                                                            title="Delete User"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserManagement;
