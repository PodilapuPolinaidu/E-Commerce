import React, { useState } from 'react';

export default function Profile() {
  const [profile, setProfile] = useState({ name: 'Admin', email: 'admin@yourcompany.com', image: '' });
  const [edit, setEdit] = useState(false);
  const [imagePreview, setImagePreview] = useState('');

  function handleChange(e) {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  }

  function handleImage(e) {
    const file = e.target.files[0];
    if (file) {
      setProfile({ ...profile, image: file });
      setImagePreview(URL.createObjectURL(file));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    setEdit(false);
    // Here you would send the form to your API
  }

  return (
    <div className="max-w-xl mx-auto p-4 mt-8 bg-white rounded-xl shadow-lg">
      <h1 className="text-2xl font-bold text-pink-600 mb-2">Profile</h1>
      <div className="flex flex-col items-center mb-6">
        <div className="w-24 h-24 rounded-full bg-pink-100 flex items-center justify-center mb-2 overflow-hidden">
          {imagePreview || profile.image ? (
            <img src={imagePreview || profile.image} alt="Profile" className="object-cover w-full h-full" />
          ) : (
            <span className="text-4xl text-pink-400 font-bold">{profile.name.charAt(0)}</span>
          )}
        </div>
        <div className="text-lg font-semibold text-gray-900">{profile.name}</div>
        <div className="text-gray-500">{profile.email}</div>
        <button
          className="mt-3 px-4 py-1.5 bg-pink-500 hover:bg-pink-600 text-white rounded font-medium transition"
          onClick={() => setEdit(!edit)}
        >
          {edit ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>
      {edit && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              name="name"
              value={profile.name}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-pink-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={profile.email}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-pink-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Profile Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImage}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-pink-500 hover:bg-pink-600 text-white font-semibold py-2 rounded transition"
          >
            Save Changes
          </button>
        </form>
      )}
    </div>
  );
} 