import React, { useState } from 'react';

export default function Settings() {
  const [form, setForm] = useState({ name: '', phone: '', password: '' });
  const [saved, setSaved] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSaved(true);
    // Here you would send the form to your API
  }

  return (
    <div className="max-w-xl mx-auto p-4 mt-8 bg-white rounded-xl shadow-lg">
      <h1 className="text-2xl font-bold text-pink-600 mb-2">Settings</h1>
      <p className="text-gray-600 mb-6">Update your profile information below.</p>
      {saved && <div className="bg-green-50 text-green-700 p-4 rounded mb-4">Profile updated successfully!</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-pink-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
          <input
            type="tel"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-pink-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-pink-500"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full bg-pink-500 hover:bg-pink-600 text-white font-semibold py-2 rounded transition"
        >
          Save Changes
        </button>
      </form>
    </div>
  );
} 