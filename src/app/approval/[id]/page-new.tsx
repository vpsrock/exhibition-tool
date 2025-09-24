'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { ArrowLeftIcon, CalendarDaysIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline';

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

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-8 w-1/3"></div>
            <div className="space-y-4">
              <div className="h-32 bg-gray-200 rounded"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!approval) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Approval Not Found</h1>
            <button
              onClick={() => router.back()}
              className="text-indigo-600 hover:text-indigo-800"
            >
              ← Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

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

        {/* Main Product Info */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <h1 className="text-3xl font-bold text-gray-900 mb-3">
                {approval.GenericName}
              </h1>
              <p className="text-lg text-gray-600 mb-6">
                {approval.DisplayName}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Form</label>
                  <p className="text-lg text-gray-900">{approval.Form}</p>
                </div>
                {approval.FormSubtype && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Subtype</label>
                    <p className="text-lg text-gray-900">{approval.FormSubtype}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-gray-500">Approval Date</label>
                  <p className="text-lg text-gray-900 flex items-center">
                    <CalendarDaysIcon className="h-5 w-5 mr-2 text-gray-400" />
                    {formatDate(approval.ApprovalDate)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Approval ID</label>
                  <p className="text-lg text-gray-900">#{approval.ID}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {approval.therapeutic_segments && approval.therapeutic_segments.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-500 mb-3 block">Therapeutic Segments</label>
                  <div className="space-y-2">
                    {approval.therapeutic_segments.map((segment, index) => (
                      <span key={index} className="inline-block bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm mr-2 mb-2">
                        {segment}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {approval.prescriber_profiles && approval.prescriber_profiles.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-500 mb-3 block">Prescriber Profiles</label>
                  <div className="space-y-2">
                    {approval.prescriber_profiles.map((profile, index) => (
                      <span key={index} className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm mr-2 mb-2">
                        {profile}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Pricing Tables */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
          {/* Cost Sheet */}
          {approval.costSheet && approval.costSheet.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <ClipboardDocumentListIcon className="h-5 w-5 mr-2" />
                  Cost Sheet
                </h3>
                <p className="text-sm text-gray-600">Latest {Math.min(3, approval.costSheet.length)} entries</p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Brand Name</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Packing</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Billed Rate</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Less GST 12%</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {approval.costSheet.slice(0, 3).map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.brandName}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{formatDate(item.date)}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{item.packing}</td>
                        <td className="px-4 py-3 text-sm text-right text-gray-900 font-medium">₹{item.billedRate}</td>
                        <td className="px-4 py-3 text-sm text-right text-gray-900 font-medium">₹{item.lessGst12?.toFixed(2) || '0.00'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Vibcare Purchase */}
          {approval.factoryPurchases && approval.factoryPurchases.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <ClipboardDocumentListIcon className="h-5 w-5 mr-2" />
                  Vibcare Purchase
                </h3>
                <p className="text-sm text-gray-600">Latest {Math.min(3, approval.factoryPurchases.length)} entries</p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Packing</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Rate</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {approval.factoryPurchases.slice(0, 3).map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{formatDate(item.date)}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{item.packing || '-'}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{item.packingType || '-'}</td>
                        <td className="px-4 py-3 text-sm text-right text-gray-900 font-medium">₹{item.rate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* LLM Reasoning */}
        {approval.llm_reasoning && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Product Information</h3>
            <div className="prose prose-gray max-w-none">
              <p className="text-gray-700 leading-relaxed">
                {approval.llm_reasoning}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}