import React, { useState } from 'react';

const AdminLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) throw new Error('Invalid credentials');
      const data = await res.json();
      if (data.token) {
        localStorage.setItem('adminToken', data.token);
        window.location.href = '/admin';
      } else {
        setError('Login failed.');
      }
    } catch (err) {
      setError('Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-white py-8 px-2">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden border border-pink-100 items-stretch">
        {/* Left: Login Card with Logo and Fields */}
        <div className="flex-1 flex flex-col justify-center items-center p-8">
          <div className="w-full max-w-md mx-auto bg-gray-50 rounded-2xl shadow-lg p-8">
            <div className="flex flex-col items-center mb-8">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg border border-pink-200 mb-4">
                <img src="/images/Qshop.png" alt="Qshop Logo" className="h-12 w-12 object-contain" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Admin Login</h2>
              <p className="text-gray-600">Sign in to access your admin dashboard</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && <div className="mb-2 text-red-600 text-center">{error}</div>}
              <div className="relative">
          <input
                  id="email"
            type="email"
                  placeholder=" "
            value={email}
            onChange={e => setEmail(e.target.value)}
                  className="peer w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-500 transition placeholder-transparent text-gray-900"
            required
            autoFocus
          />
                <label htmlFor="email" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none transition-all duration-200 peer-focus:-top-2 peer-focus:text-xs peer-focus:text-pink-500 peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-500 bg-white px-1">
                  Email
                </label>
        </div>
              <div className="relative">
          <input
                  id="password"
            type="password"
                  placeholder=" "
            value={password}
            onChange={e => setPassword(e.target.value)}
                  className="peer w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-500 transition placeholder-transparent text-gray-900"
            required
          />
                <label htmlFor="password" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none transition-all duration-200 peer-focus:-top-2 peer-focus:text-xs peer-focus:text-pink-500 peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-500 bg-white px-1">
                  Password
                </label>
        </div>
        <button
          type="submit"
                className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-3 rounded-full shadow-md transition-transform duration-150 hover:scale-105 focus:ring-2 focus:ring-pink-400 text-lg"
          disabled={loading}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
          </div>
        </div>
        {/* Right: Illustration */}
        <div className="flex-1 bg-pink-50 rounded-2xl flex items-center justify-center">
          <img src="/images/ad.jpg" alt="Admin Illustration" className="w-full h-full object-cover rounded-2xl" />
        </div>
      </div>
    </div>
  );
};

export default AdminLogin; 