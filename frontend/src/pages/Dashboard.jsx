import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Plus, Trash2, Edit, FileSearch, RefreshCw } from 'lucide-react';

const Dashboard = () => {
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Form State
    const [fileNumber, setFileNumber] = useState('');
    const [fileName, setFileName] = useState('');
    const [movementType, setMovementType] = useState('incoming');

    const { user } = useContext(AuthContext);

    const fetchFiles = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/files`);
            setFiles(res.data);
            setError('');
        } catch (err) {
            setError('Failed to fetch files. Ensure the backend is running.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFiles();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/files`, {
                fileNumber,
                fileName,
                movementType
            });
            setFiles([res.data, ...files]);

            // Reset form
            setFileNumber('');
            setFileName('');
            setMovementType('incoming');
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add file');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this file record?')) {
            try {
                await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/files/${id}`);
                setFiles(files.filter(f => f._id !== id));
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to delete file');
            }
        }
    };

    return (
        <div className="container" style={{ paddingBottom: '40px' }}>
            <div className="dashboard-grid">
                {/* Left Column - Add File Form */}
                <div>
                    <div className="glass-panel" style={{ position: 'sticky', top: '90px' }}>
                        <h2 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Plus size={20} className="nav-logo-icon" /> Register File
                        </h2>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">File Number</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    required
                                    value={fileNumber}
                                    onChange={(e) => setFileNumber(e.target.value)}
                                    placeholder="e.g. F-2026-001"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">File Name/Subject</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    required
                                    value={fileName}
                                    onChange={(e) => setFileName(e.target.value)}
                                    placeholder="e.g. Q1 Financial Report"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Movement Type</label>
                                <select
                                    className="form-select"
                                    value={movementType}
                                    onChange={(e) => setMovementType(e.target.value)}
                                >
                                    <option value="incoming">Incoming</option>
                                    <option value="outgoing">Outgoing</option>
                                </select>
                            </div>

                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                                Register File Movement
                            </button>
                        </form>
                        {error && <div className="error-msg" style={{ marginTop: '16px' }}>{error}</div>}
                    </div>
                </div>

                {/* Right Column - File List */}
                <div>
                    <div className="glass-panel" style={{ minHeight: '600px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FileSearch size={24} className="nav-logo-icon" /> Department Files
                            </h2>
                            <button onClick={fetchFiles} className="btn" style={{ background: 'rgba(255,255,255,0.05)' }}>
                                <RefreshCw size={16} /> Refresh
                            </button>
                        </div>

                        {loading ? (
                            <div style={{ textAlign: 'center', padding: '40px' }}><div className="spinner"></div></div>
                        ) : files.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                                No files tracked in this department yet.
                            </div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>File Number</th>
                                            <th>Name / Subject</th>
                                            <th>Movement</th>
                                            <th>Registered By</th>
                                            <th>Date</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {files.map((file) => (
                                            <tr key={file._id}>
                                                <td><strong>{file.fileNumber}</strong></td>
                                                <td>{file.fileName}</td>
                                                <td>
                                                    <span className={`badge badge-${file.movementType}`}>
                                                        {file.movementType}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div style={{ fontSize: '14px' }}>{file.registeredBy?.username}</div>
                                                    {user.role === 'admin' && <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{file.department}</div>}
                                                </td>
                                                <td style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                                                    {new Date(file.createdAt).toLocaleString()}
                                                </td>
                                                <td>
                                                    <button
                                                        className="btn btn-danger"
                                                        style={{ padding: '6px' }}
                                                        onClick={() => handleDelete(file._id)}
                                                        title="Delete Record"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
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

export default Dashboard;
