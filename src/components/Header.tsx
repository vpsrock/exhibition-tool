'use client';

import { useRouter } from 'next/navigation';
import SearchBar from './SearchBarNew';

export default function Header() {
  const router = useRouter();

  const handleLogoClick = () => {
    router.push('/home');
  };

  return (
    <div className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="flex items-center justify-between py-4">
          <div
            onClick={handleLogoClick}
            className="cursor-pointer flex items-center space-x-3"
          >
            <div className="bg-indigo-600 text-white px-3 py-2 rounded-lg font-bold text-lg">
              ET
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Exhibition Tool</h1>
              <p className="text-sm text-gray-600">Pharmaceutical Approvals Database</p>
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-sm text-gray-600">Quick Search & Browse</p>
            <p className="text-xs text-gray-500">{new Date().toLocaleDateString()}</p>
          </div>
        </div>
        
        {/* Search Bar Section */}
        <div className="pb-4">
          <SearchBar />
        </div>
      </div>
    </div>
  );
}