import React from 'react';

const SettingsView: React.FC = () => {
  return (
    <div className="p-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
      <div className="space-y-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-2">Account Settings</h2>
          <p className="text-gray-600">Manage your account preferences here.</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-2">Notifications</h2>
          <p className="text-gray-600">Configure notification settings.</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-2">Privacy</h2>
          <p className="text-gray-600">Manage your privacy settings.</p>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;