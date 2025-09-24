'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

interface Approval {
  ID: string;
  GenericName: string;
  DisplayName: string;
  Form: string;
  FormSubtype: string;
  costSheet: unknown[];
  factoryPurchases: unknown[];
}

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Approval[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const router = useRouter();
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/data/approvals.json')
      .then(res => res.json())
      .then(data => setApprovals(data));
  }, []);

  useEffect(() => {
    if (query.length >= 3) {
      const filtered = approvals.filter(approval =>
        approval.GenericName.toLowerCase().includes(query.toLowerCase())
      );
      setResults(filtered.slice(0, 10));
      setShowDropdown(true);
    } else {
      setResults([]);
      setShowDropdown(false);
    }
  }, [query, approvals]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleApprovalClick = (approvalId: string) => {
    setShowDropdown(false);
    setQuery('');
    router.push(`/approval/${approvalId}`);
  };

  const hasRateAvailable = (approval: Approval) => {
    return (approval.costSheet && approval.costSheet.length > 0) || 
           (approval.factoryPurchases && approval.factoryPurchases.length > 0);
  };

  return (
    <div ref={searchRef} className="relative w-full">
      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-6 w-6" />
        <input
          type="text"
          placeholder="Search pharmaceutical approvals by generic name (type 3+ characters)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-12 pr-6 py-4 text-lg border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-shadow hover:shadow-md"
        />
      </div>

      {showDropdown && results.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-xl max-h-96 overflow-y-auto">
          {results.map((approval) => (
            <div
              key={approval.ID}
              onClick={() => handleApprovalClick(approval.ID)}
              className="p-5 hover:bg-indigo-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
            >
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-start gap-4">
                  <h4 className="font-semibold text-gray-900 text-base leading-tight flex-1">
                    {approval.GenericName}
                  </h4>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full whitespace-nowrap ${
                    hasRateAvailable(approval) 
                      ? 'bg-green-100 text-green-800 border border-green-200' 
                      : 'bg-red-100 text-red-800 border border-red-200'
                  }`}>
                    {hasRateAvailable(approval) ? '✓ Rate Available' : '✗ No Rate'}
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {approval.DisplayName}
                </p>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600 font-medium">{approval.Form}</span>
                  {approval.FormSubtype && (
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {approval.FormSubtype}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}