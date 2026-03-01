import React, { useState } from 'react';
import { Mail } from 'lucide-react';

const Newsletter = () => {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Newsletter signup:', email);
    setEmail('');
  };

  return (
    <section className="newsletter-section bg-gradient-to-r from-primary/10 to-white dark:from-gray-900 dark:to-gray-950 py-12 px-4 sm:px-6 lg:px-8 rounded-2xl shadow-lg">
      <div className="max-w-2xl mx-auto flex flex-col items-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4 text-center">Stay in the Loop!</h2>
        <p className="text-gray-600 dark:text-gray-300 text-lg mb-6 text-center">Sign up for our newsletter and get exclusive offers, style tips, and more delivered to your inbox.</p>
        <form className="w-full flex flex-col sm:flex-row gap-4 items-center justify-center">
          <input type="email" placeholder="Enter your email" className="w-full sm:w-auto px-6 py-3 rounded-lg border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-primary/40 focus:outline-none text-base bg-white dark:bg-gray-800 shadow" required />
          <button type="submit" className="bg-primary text-white font-semibold rounded-lg px-8 py-3 shadow hover:bg-primary/90 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/40">Subscribe</button>
        </form>
      </div>
    </section>
  );
};

export default Newsletter;
