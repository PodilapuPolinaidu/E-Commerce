import React, { useState } from 'react';

export default function Feedback() {
  const [form, setForm] = useState({ rating: '', comments: '' });
  const [submitted, setSubmitted] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    // Here you would send the feedback to your API
  }

  return (
    <div className="max-w-xl mx-auto p-4 mt-8 bg-white rounded-xl shadow-lg">
      <h1 className="text-2xl font-bold text-pink-600 mb-2">Feedback</h1>
      <p className="text-gray-600 mb-6">We value your feedback! Please rate your experience and leave any comments below.</p>
      {submitted ? (
        <div className="bg-green-50 text-green-700 p-4 rounded mb-4">Thank you for your feedback!</div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
            <select
              name="rating"
              value={form.rating}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-pink-500"
              required
            >
              <option value="">Select rating</option>
              <option value="5">Excellent</option>
              <option value="4">Good</option>
              <option value="3">Average</option>
              <option value="2">Poor</option>
              <option value="1">Very Poor</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Comments</label>
            <textarea
              name="comments"
              value={form.comments}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-pink-500"
              rows={4}
              placeholder="Your comments..."
            />
          </div>
          <button
            type="submit"
            className="w-full bg-pink-500 hover:bg-pink-600 text-white font-semibold py-2 rounded transition"
          >
            Submit Feedback
          </button>
        </form>
      )}
    </div>
  );
} 