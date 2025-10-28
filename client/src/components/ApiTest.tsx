import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../utils/api';

const ApiTest: React.FC = () => {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const testConnection = async () => {
      try {
        const response = await api.get('/health');
        setStatus('success');
        setMessage(`Server is running: ${response.data.message}`);
      } catch (error: any) {
        setStatus('error');
        setMessage(`Connection failed: ${error.message}`);
      }
    };

    testConnection();
  }, []);

  return (
    <motion.div
      className="card text-center"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="text-xl font-bold mb-4">API Connection Test</h3>
      <div className={`p-4 rounded-lg ${
        status === 'loading' ? 'bg-yellow-500/20 text-yellow-400' :
        status === 'success' ? 'bg-green-500/20 text-green-400' :
        'bg-red-500/20 text-red-400'
      }`}>
        {status === 'loading' && (
          <div className="flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-yellow-400/30 border-t-yellow-400 rounded-full animate-spin mr-2" />
            Testing connection...
          </div>
        )}
        {status === 'success' && (
          <div className="flex items-center justify-center">
            <div className="w-5 h-5 bg-green-400 rounded-full mr-2" />
            {message}
          </div>
        )}
        {status === 'error' && (
          <div className="flex items-center justify-center">
            <div className="w-5 h-5 bg-red-400 rounded-full mr-2" />
            {message}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ApiTest;
