import React from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const CampaignsMarketplace: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <header className="glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-2xl font-bold gradient-text">Campaigns Marketplace</h1>
              <p className="text-gray-400">Discover and join verified campaigns</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          className="card text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl font-bold mb-4">Campaigns Marketplace</h2>
          <p className="text-gray-300 mb-6">
            Browse available campaigns and join the ones that match your niche.
          </p>
          <div className="text-gray-400">
            <p>🚧 This section is under development</p>
            <p className="text-sm mt-2">
              Features coming soon: Campaign browsing, filtering, joining campaigns
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CampaignsMarketplace;

