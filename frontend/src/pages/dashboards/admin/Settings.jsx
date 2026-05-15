import React, { useState } from 'react';

const Settings = () => {
  const [settings, setSettings] = useState({
    websiteName: 'LMS Platform',
    adminCommission: 30,
    paymentGateway: 'Stripe'
  });

  const handleChange = (field, value) => {
    setSettings({ ...settings, [field]: value });
  };

  const saveSettings = () => {
    alert('Settings saved successfully!');
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Settings</h2>

      <div className="bg-white rounded-lg shadow p-8 max-w-2xl">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Website Name</label>
            <input
              type="text"
              value={settings.websiteName}
              onChange={(e) => handleChange('websiteName', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Admin Commission (%)</label>
            <input
              type="number"
              value={settings.adminCommission}
              onChange={(e) => handleChange('adminCommission', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-600 mt-2">Teachers get: {100 - settings.adminCommission}%</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Payment Gateway</label>
            <select
              value={settings.paymentGateway}
              onChange={(e) => handleChange('paymentGateway', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Stripe">Stripe</option>
              <option value="PayPal">PayPal</option>
              <option value="Razor Pay">Razor Pay</option>
            </select>
          </div>

          <button
            onClick={saveSettings}
            className="bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 font-medium"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;