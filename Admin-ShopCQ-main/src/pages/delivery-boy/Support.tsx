import React, { useState } from 'react';

export default function Support() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    // Here you would send the form to your API
  }

  return (
    <div className="max-w-xl mx-auto p-4 mt-8 bg-white rounded-xl shadow-lg">
      <h1 className="text-2xl font-bold text-pink-600 mb-2">Support & Help</h1>
      <p className="text-gray-600 mb-6">Need help? Contact our support team or send us a message below.</p>
      {submitted ? (
        <div className="bg-green-50 text-green-700 p-4 rounded mb-4">Thank you! Your message has been sent.</div>
      ) : (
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-pink-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-pink-500"
              rows={4}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-pink-500 hover:bg-pink-600 text-white font-semibold py-2 rounded transition"
          >
            Send Message
          </button>
        </form>
      )}
      <div className="mt-8 text-sm text-gray-500">
        <div className="mb-2">Or contact us directly:</div>
        <div>Email: <a href="mailto:support@yourcompany.com" className="text-pink-600 underline">support@yourcompany.com</a></div>
        <div>Phone: <a href="tel:+911234567890" className="text-pink-600 underline">+91 12345 67890</a></div>
        {/* Optionally add a chat widget or WhatsApp link here */}
      </div>
    </div>
  );
} 