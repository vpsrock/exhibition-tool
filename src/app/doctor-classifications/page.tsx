'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';

interface Approval {
  ID: string;
  GenericName: string;
  DisplayName: string;
  Form: string;
  FormSubtype: string;
  prescriber_profiles: string[];
  costSheet: unknown[];
  factoryPurchases: unknown[];
}

export default function DoctorClassificationsPage() {
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [prescribers, setPrescribers] = useState<string[]>([]);
  const [selectedPrescriber, setSelectedPrescriber] = useState<string>('');
  const [filteredApprovals, setFilteredApprovals] = useState<Approval[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetch('/data/approvals.json')
      .then(res => res.json())
      .then(data => {
        setApprovals(data);
        
        // Extract unique prescriber profiles
        const allPrescribers = new Set<string>();
        data.forEach((approval: Approval) => {
          if (approval.prescriber_profiles) {
            approval.prescriber_profiles.forEach((prescriber: string) => {
              allPrescribers.add(prescriber.trim());
            });
          }
        });
        
        setPrescribers(Array.from(allPrescribers).sort());
      });
  }, []);

  const handlePrescriberClick = (prescriber: string) => {
    setSelectedPrescriber(prescriber);
    const filtered = approvals.filter(approval => 
      approval.prescriber_profiles && 
      approval.prescriber_profiles.some(p => p.trim() === prescriber)
    );
    setFilteredApprovals(filtered);
  };

  const handleApprovalClick = (approvalId: string) => {
    router.push(`/approval/${approvalId}`);
  };

  const hasRateAvailable = (approval: Approval) => {
    return (approval.costSheet && approval.costSheet.length > 0) || 
           (approval.factoryPurchases && approval.factoryPurchases.length > 0);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Doctor Classifications</h1>
          <p className="text-gray-600">Browse approvals by prescriber profiles</p>
        </div>

        {!selectedPrescriber ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {prescribers.map((prescriber) => (
              <div
                key={prescriber}
                onClick={() => handlePrescriberClick(prescriber)}
                className="group bg-white p-6 rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border border-gray-200 hover:border-green-300 hover:-translate-y-1"
              >
                <h3 className="font-semibold text-gray-900 mb-3 group-hover:text-green-600 transition-colors">{prescriber}</h3>
                <p className="text-sm text-gray-600 mb-4">
                  {approvals.filter(a => a.prescriber_profiles?.some(p => p.trim() === prescriber)).length} approvals
                </p>
                <div className="flex items-center text-green-600 text-sm font-medium">
                  View Approvals 
                  <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>
            <div className="flex items-center mb-6">
              <button
                onClick={() => setSelectedPrescriber('')}
                className="text-indigo-600 hover:text-indigo-800 font-medium"
              >
                ← Back to all classifications
              </button>
            </div>
            
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedPrescriber}</h2>
              <p className="text-gray-600">{filteredApprovals.length} approvals found</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredApprovals.map((approval) => (
                <div
                  key={approval.ID}
                  onClick={() => handleApprovalClick(approval.ID)}
                  className="group bg-white p-5 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer border border-gray-200 hover:border-green-300 hover:-translate-y-1"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-semibold text-gray-900 text-base leading-tight group-hover:text-green-600 transition-colors">
                      {approval.GenericName}
                    </h3>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full shrink-0 ml-2 ${
                      hasRateAvailable(approval) 
                        ? 'bg-green-100 text-green-800 border border-green-200' 
                        : 'bg-red-100 text-red-800 border border-red-200'
                    }`}>
                      {hasRateAvailable(approval) ? '✓ Rate Available' : '✗ No Rate'}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{approval.DisplayName}</p>
                  
                  <div className="flex justify-between items-center text-sm text-gray-500">
                    <span className="font-medium">{approval.Form}</span>
                    {approval.FormSubtype && (
                      <span className="text-gray-400 bg-gray-100 px-2 py-1 rounded text-xs">
                        {approval.FormSubtype}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}