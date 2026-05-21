import Link from 'next/link';
import { Briefcase } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col items-center justify-center p-4">
      <div className="text-center space-y-8 max-w-2xl">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-blue-600 text-white mb-4 shadow-xl shadow-blue-500/20">
          <Briefcase size={40} />
        </div>
        
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Welcome to <span className="text-blue-600 dark:text-blue-400">JobVault</span>
        </h1>
        
        <p className="text-xl text-gray-600 dark:text-gray-400 leading-relaxed">
          The all-in-one platform to track your job applications, schedule interviews, 
          and stay organized throughout your career journey.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Link
            href="/login?mode=signup"
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-lg shadow-lg shadow-blue-500/20 transition-all"
          >
            Get Started Free
          </Link>
          <Link
            href="/login?mode=signin"
            className="px-8 py-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white rounded-xl font-bold text-lg transition-all"
          >
            Sign In
          </Link>
        </div>

        <div className="pt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
            <h3 className="font-bold text-gray-900 dark:text-white mb-2">Track Everything</h3>
            <p className="text-sm text-gray-500">Manage statuses, notes, and dates for every application.</p>
          </div>
          <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
            <h3 className="font-bold text-gray-900 dark:text-white mb-2">Stay Notified</h3>
            <p className="text-sm text-gray-500">Get SMS and Email reminders before your interviews.</p>
          </div>
          <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
            <h3 className="font-bold text-gray-900 dark:text-white mb-2">Calendar View</h3>
            <p className="text-sm text-gray-500">Visualize your interview schedule in one place.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
