'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

interface Approval {
  ID: string;
  GenericName: string;
  DisplayName: string;
  Form: string;
  FormSubtype: string;
  ApprovalDate: string;
  therapeutic_segments: string[];
  prescriber_profiles: string[];
  llm_reasoning: string;
  costSheet: CostSheetItem[];
  factoryPurchases: FactoryPurchaseItem[];
}

interface CostSheetItem {
  brandName: string;
  date: string;
  packing: string;
  billedRate: number;
  lessGst12: number;
}

interface FactoryPurchaseItem {
  name: string;
  date: string;
  rate: number;
  packing?: string;
  packingType?: string;
}

export default function ApprovalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [approval, setApproval] = useState<Approval | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadApproval = async () => {
      try {
        const response = await fetch('/data/approvals.json');
        const approvals = await response.json();
        const found = approvals.find((a: Approval) => a.ID === params.id);
        setApproval(found || null);
      } catch (error) {
        console.error('Error loading approval:', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (params.id) {
      loadApproval();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading approval details...</p>
        </div>
      </div>
    );
  }

  if (!approval) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <button
                  onClick={() => window.history.back()}
                  className="mr-4 p-2 text-gray-400 hover:text-gray-600"
                >
                  <ArrowLeftIcon className="h-5 w-5" />
                </button>
                <h1 className="text-xl font-semibold text-gray-900">Exhibition Tool</h1>
              </div>
              <div className="flex-1 max-w-2xl mx-8">
                {/* Search functionality handled by Header component */}
              </div>
            </div>
          </div>
        </header>
        <div className="max-w-7xl mx-auto py-12 px-4 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Approval Not Found</h2>
          <p className="text-gray-600">The requested approval could not be found.</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const latestCostSheet = approval.costSheet
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  const latestFactoryPurchases = approval.factoryPurchases
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Navigation */}
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="flex items-center text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back to Results
          </button>
        </div>

        {/* Main Content */}
        {/* Basic Information */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">{approval.GenericName}</h2>
          <p className="text-lg text-gray-700 mb-6">{approval.DisplayName}</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Form</h3>
              <p className="text-base text-gray-900 font-medium">
                {approval.Form} 
                {approval.FormSubtype && <span className="text-gray-700"> ({approval.FormSubtype})</span>}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Approval Date</h3>
              <p className="text-base text-gray-900 font-medium">{formatDate(approval.ApprovalDate)}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Approval ID</h3>
              <p className="text-base text-gray-900 font-medium">#{approval.ID}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Therapeutic Segments</h3>
              <div className="flex flex-wrap gap-2">
                {approval.therapeutic_segments.map((segment, index) => (
                  <span key={index} className="px-3 py-2 bg-indigo-100 text-indigo-800 text-sm font-medium rounded-lg border border-indigo-200">
                    {segment}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Prescriber Profiles</h3>
              <div className="flex flex-wrap gap-2">
                {approval.prescriber_profiles.map((profile, index) => (
                  <span key={index} className="px-3 py-2 bg-green-100 text-green-800 text-sm font-medium rounded-lg border border-green-200">
                    {profile}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Information */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Cost Sheet */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200 bg-gray-50">
              <h3 className="text-xl font-bold text-gray-900 mb-1">Cost Sheet</h3>
              <p className="text-sm text-gray-600">Latest 3 entries</p>
            </div>
            <div className="p-6">
              {latestCostSheet.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b text-xs font-medium text-gray-700 uppercase tracking-wider">
                        <th className="text-left py-3 px-2">Brand Name</th>
                        <th className="text-left py-3 px-2">Date</th>
                        <th className="text-left py-3 px-2">Packing</th>
                        <th className="text-right py-3 px-2">Billed Rate</th>
                        <th className="text-right py-3 px-2">Less GST 12%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {latestCostSheet.map((item, index) => (
                        <tr key={index} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-2 text-sm font-medium text-gray-900">{item.brandName}</td>
                          <td className="py-3 px-2 text-sm text-gray-700">{formatDate(item.date)}</td>
                          <td className="py-3 px-2 text-sm text-gray-700">{item.packing}</td>
                          <td className="py-3 px-2 text-sm text-right font-medium text-gray-900">₹{item.billedRate.toFixed(2)}</td>
                          <td className="py-3 px-2 text-sm text-right font-medium text-gray-900">₹{item.lessGst12.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-600 text-base font-medium">No cost sheet data available</p>
                  <p className="text-gray-500 text-sm mt-1">Cost information will appear here when available</p>
                </div>
              )}
            </div>
          </div>

          {/* Factory Purchases */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200 bg-gray-50">
              <h3 className="text-xl font-bold text-gray-900 mb-1">Vibcare Purchase</h3>
              <p className="text-sm text-gray-600">Latest 3 entries</p>
            </div>
            <div className="p-6">
              {latestFactoryPurchases.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b text-xs font-medium text-gray-700 uppercase tracking-wider">
                        <th className="text-left py-3 px-2">Name</th>
                        <th className="text-left py-3 px-2">Date</th>
                        <th className="text-left py-3 px-2">Packing</th>
                        <th className="text-left py-3 px-2">Type</th>
                        <th className="text-right py-3 px-2">Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {latestFactoryPurchases.map((item, index) => (
                        <tr key={index} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-2 text-sm font-medium text-gray-900">{item.name}</td>
                          <td className="py-3 px-2 text-sm text-gray-700">{formatDate(item.date)}</td>
                          <td className="py-3 px-2 text-sm text-gray-700">{item.packing || '-'}</td>
                          <td className="py-3 px-2 text-sm text-gray-700">{item.packingType || '-'}</td>
                          <td className="py-3 px-2 text-sm text-right font-medium text-gray-900">₹{item.rate.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-600 text-base font-medium">No purchase data available</p>
                  <p className="text-gray-500 text-sm mt-1">Purchase information will appear here when available</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* LLM Reasoning */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Product Description</h3>
          <div className="prose prose-gray max-w-none">
            <p className="text-base text-gray-800 leading-relaxed">{approval.llm_reasoning}</p>
          </div>
        </div>
      </div>
    </div>
  );
}