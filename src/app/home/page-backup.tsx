'use client';

import { useRouter } from 'next/navigation';
import Header from '@/components/Header';

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            Find Your Pharmaceutical Approvals
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Search by composition or browse by therapeutic segments and prescriber profiles. 
            Access comprehensive approval information with pricing data instantly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          <div
            onClick={() => router.push('/therapeutic-segments')}
            className="group bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border border-gray-200 hover:border-indigo-300 hover:-translate-y-1"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <span className="text-3xl">🏥</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-indigo-600 transition-colors">
              Therapeutic Segments
            </h3>
            <p className="text-gray-600 leading-relaxed mb-4">
              Browse approvals by therapeutic categories like Analgesics, Antibiotics, Cardiovascular agents, and more
            </p>
            <div className="flex items-center text-indigo-600 font-semibold group-hover:text-indigo-700">
              Explore Categories
              <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>

          <div
            onClick={() => router.push('/doctor-classifications')}
            className="group bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border border-gray-200 hover:border-green-300 hover:-translate-y-1"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <span className="text-3xl">👨‍⚕️</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-green-600 transition-colors">
              Doctor Classification
            </h3>
            <p className="text-gray-600 leading-relaxed mb-4">
              Find approvals by prescriber profiles including General Physicians, Specialists, and more
            </p>
            <div className="flex items-center text-green-600 font-semibold group-hover:text-green-700">
              Browse Prescribers
              <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="text-3xl font-bold text-indigo-600 mb-2">571</div>
            <div className="text-gray-600">Total Approvals</div>
          </div>
          <div className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="text-3xl font-bold text-green-600 mb-2">3,955</div>
            <div className="text-gray-600">Purchase Records</div>
          </div>
          <div className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="text-3xl font-bold text-blue-600 mb-2">1,260</div>
            <div className="text-gray-600">Cost Entries</div>
          </div>
        </div>
      </div>
    </div>
  );
}