
import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { CartProvider } from '../contexts/CartContext';

const TermsAndConditions = () => {
  return (
    <CartProvider>
      <div className="min-h-screen bg-white">
        <Navbar />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Terms and Conditions</h1>
            <p className="text-lg text-gray-600">
              Last updated: December 12, 2025
            </p>
          </div>

          <div className="prose prose-lg max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Introduction</h2>
              <p className="text-gray-600 mb-4">
                Welcome to MonoWear. These Terms and Conditions ("Terms") govern your use of our website 
                and services. By accessing or using our services, you agree to be bound by these Terms.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Acceptance of Terms</h2>
              <p className="text-gray-600 mb-4">
                By accessing and using this website, you accept and agree to be bound by the terms and 
                provision of this agreement. Additionally, when using this website's particular services, 
                you shall be subject to any posted guidelines or rules applicable to such services.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Products and Services</h2>
              <p className="text-gray-600 mb-4">
                All products and services are subject to availability. We reserve the right to discontinue 
                any product or service at any time. Prices for our products are subject to change without notice.
              </p>
              <ul className="list-disc list-inside text-gray-600 mb-4">
                <li>Product descriptions and images are for illustration purposes only</li>
                <li>Colors may vary due to monitor settings</li>
                <li>Sizes may vary slightly from measurements shown</li>
                <li>We reserve the right to limit quantities purchased</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Orders and Payment</h2>
              <p className="text-gray-600 mb-4">
                By placing an order, you are making an offer to purchase the products subject to these Terms. 
                All orders are subject to acceptance by us.
              </p>
              <ul className="list-disc list-inside text-gray-600 mb-4">
                <li>Payment must be received before order processing</li>
                <li>We accept major credit cards and PayPal</li>
                <li>Prices include applicable taxes where required</li>
                <li>We reserve the right to refuse any order</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Shipping and Delivery</h2>
              <p className="text-gray-600 mb-4">
                We will ship your order to the address you provide during checkout. Shipping times are 
                estimates and not guaranteed delivery dates.
              </p>
              <ul className="list-disc list-inside text-gray-600 mb-4">
                <li>Standard shipping: 3-5 business days</li>
                <li>Express shipping: 1-2 business days</li>
                <li>International shipping: 7-14 business days</li>
                <li>Free shipping on orders over ₹75</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Returns and Exchanges</h2>
              <p className="text-gray-600 mb-4">
                We want you to be completely satisfied with your purchase. If you're not happy with your 
                order, you may return it within 30 days of purchase.
              </p>
              <ul className="list-disc list-inside text-gray-600 mb-4">
                <li>Items must be unworn with original tags attached</li>
                <li>Items must be in original packaging</li>
                <li>Sale items are final sale</li>
                <li>Return shipping costs are the responsibility of the customer</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Privacy Policy</h2>
              <p className="text-gray-600 mb-4">
                Your privacy is important to us. Please review our Privacy Policy, which also governs 
                your use of the website, to understand our practices.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Intellectual Property</h2>
              <p className="text-gray-600 mb-4">
                All content on this website, including but not limited to text, graphics, logos, images, 
                and software, is the property of Lavender and is protected by copyright and other 
                intellectual property laws.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Limitation of Liability</h2>
              <p className="text-gray-600 mb-4">
                In no event shall MonoWear be liable for any direct, indirect, incidental, special, 
                or consequential damages resulting from the use or inability to use our products or services.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Changes to Terms</h2>
              <p className="text-gray-600 mb-4">
                We reserve the right to modify these Terms at any time. Changes will be effective 
                immediately upon posting to the website. Your continued use of the website constitutes 
                acceptance of the modified Terms.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Contact Information</h2>
              <p className="text-gray-600 mb-4">
                If you have any questions about these Terms and Conditions, please contact us at:
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-600">
                  <strong>Email:</strong> legal@lavender.com<br />
                  <strong>Phone:</strong> +1 (555) 123-4567<br />
                  <strong>Address:</strong> 123 Fashion Street, Style District, SD 12345
                </p>
              </div>
            </section>
          </div>
        </div>

        <Footer />
      </div>
    </CartProvider>
  );
};

export default TermsAndConditions;
