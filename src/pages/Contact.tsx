import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Send, CheckCircle, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

const Contact: React.FC = () => {
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSubmitting(false);
    setIsSent(true);
    setMessage('');
    setTimeout(() => setIsSent(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Mail className="text-blue-500" />
          Contact Us
        </h2>
        <p className="text-sm text-gray-500">Need help? We're here for you.</p>
      </div>

      <div className="card bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/10 dark:to-blue-900/10 border-indigo-100 dark:border-indigo-900/30">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm">
            <MessageSquare size={24} />
          </div>
          <div>
            <h3 className="font-bold">Chat with Support</h3>
            <p className="text-xs text-gray-500">Average response time: 2 hours</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase ml-1 mb-2 block">Your Message</label>
            <textarea 
              required
              className="input-field min-h-[150px] resize-none py-4"
              placeholder="How can we help you today?"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <button 
            type="submit"
            disabled={isSubmitting || !message}
            className={cn(
              "w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2",
              isSent ? "bg-green-600 text-white" : "btn-primary"
            )}
          >
            {isSubmitting ? (
              <RefreshCw className="animate-spin" size={20} />
            ) : isSent ? (
              <><CheckCircle size={20} /> Message Sent!</>
            ) : (
              <><Send size={20} /> Send Message</>
            )}
          </button>
        </form>
      </div>

      <div className="pt-6 space-y-4">
        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest px-1">Other ways to connect</h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="card p-4 flex flex-col items-center gap-2">
            <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center text-indigo-600">
              <Mail size={20} />
            </div>
            <span className="text-xs font-bold">Email Support</span>
            <span className="text-[10px] text-gray-500">support@mftracker.com</span>
          </div>
          <div className="card p-4 flex flex-col items-center gap-2">
            <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center text-green-600">
              <ShieldCheck size={20} />
            </div>
            <span className="text-xs font-bold">Privacy Policy</span>
            <span className="text-[10px] text-gray-500">Read our terms</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const RefreshCw = ({ className, size }: { className?: string, size?: number }) => (
  <svg 
    width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}
  >
    <path d="M21 2v6h-6" /><path d="M3 12a9 9 0 0 1 15-6.7L21 8" /><path d="M3 22v-6h6" /><path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
  </svg>
);

const ShieldCheck = ({ size }: { size: number }) => (
  <svg 
    width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><polyline points="9 12 11 14 15 10" />
  </svg>
);

export default Contact;
