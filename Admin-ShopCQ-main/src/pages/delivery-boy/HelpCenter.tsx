import React, { useState } from 'react';

const faqs = [
  {
    question: 'How do I update my delivery status?',
    answer: 'Go to the Orders page, select the order, and use the status dropdown to update your delivery status.'
  },
  {
    question: 'How do I contact support?',
    answer: 'Visit the Support page to send a message or find contact details.'
  },
  {
    question: 'How do I view my earnings?',
    answer: 'Go to the Earnings page to see your daily, weekly, and monthly earnings.'
  },
  {
    question: 'What should I do if I have an issue with an order?',
    answer: 'Contact support or use the Feedback page to report any issues.'
  }
];

export default function HelpCenter() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="max-w-xl mx-auto p-4 mt-8 bg-white rounded-xl shadow-lg">
      <h1 className="text-2xl font-bold text-pink-600 mb-2">Help Center</h1>
      <p className="text-gray-600 mb-6">Find answers to common questions below.</p>
      <div className="space-y-4">
        {faqs.map((faq, idx) => (
          <div key={idx} className="border rounded">
            <button
              className="w-full text-left px-4 py-3 font-medium text-gray-800 focus:outline-none flex justify-between items-center"
              onClick={() => setOpen(open === idx ? null : idx)}
            >
              {faq.question}
              <span>{open === idx ? '-' : '+'}</span>
            </button>
            {open === idx && (
              <div className="px-4 pb-4 text-gray-600 animate-fade-in">
                {faq.answer}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
} 