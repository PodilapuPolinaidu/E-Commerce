import React, { useState } from 'react';

const safetyTips = [
  'Always wear your helmet and safety gear.',
  'Follow traffic rules and drive safely.',
  'Keep your phone charged and accessible.',
  'Verify the customer and address before delivery.',
  'Report any suspicious activity to support immediately.',
  'Take regular breaks to avoid fatigue.'
];

export default function DriverSafety() {
  const [concern, setConcern] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    // Here you would send the concern to your API
  }

  return (
    <div className="max-w-xl mx-auto p-4 mt-8 bg-white rounded-xl shadow-lg">
      <h1 className="text-2xl font-bold text-pink-600 mb-2">Driver Safety</h1>
      <p className="text-gray-600 mb-6">Your safety is our top priority. Please follow these tips to stay safe on the road.</p>
      <ul className="list-disc pl-6 mb-6 text-gray-700 space-y-1">
        {safetyTips.map((tip, idx) => (
          <li key={idx}>{tip}</li>
        ))}
      </ul>
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-2">Report a Safety Concern</h2>
        {submitted ? (
          <div className="bg-green-50 text-green-700 p-4 rounded mb-4">Thank you for reporting your concern. Our team will review it promptly.</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <textarea
              className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-pink-500"
              rows={3}
              placeholder="Describe your safety concern..."
              value={concern}
              onChange={e => setConcern(e.target.value)}
              required
            />
            <button
              type="submit"
              className="w-full bg-pink-500 hover:bg-pink-600 text-white font-semibold py-2 rounded transition"
            >
              Submit Concern
            </button>
          </form>
        )}
      </div>
    </div>
  );
} 