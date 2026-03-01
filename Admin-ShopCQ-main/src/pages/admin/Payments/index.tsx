import { useState } from 'react';
import OnlinePayments from './OnlinePayments';
import DeliveryBoyPayments from './DeliveryBoyPayments';

const tabs = [
  { label: 'Online Payments', component: <OnlinePayments /> },
  { label: 'Delivery Boy Payments', component: <DeliveryBoyPayments /> },
];

export default function Payments() {
  const [activeTab, setActiveTab] = useState(0);
  return (
    <div className="max-w-7xl mx-auto w-full p-6">
      <h1 className="text-2xl font-bold text-pink-600 mb-4">Payments</h1>
      <div className="mb-4 flex space-x-4 border-b">
        {tabs.map((tab, idx) => (
          <button
            key={tab.label}
            className={`py-2 px-4 font-semibold border-b-2 transition-colors duration-200 ${
              activeTab === idx ? 'border-pink-600 text-pink-600' : 'border-transparent text-gray-600 hover:text-pink-600'
            }`}
            onClick={() => setActiveTab(idx)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div>{tabs[activeTab].component}</div>
    </div>
  );
} 