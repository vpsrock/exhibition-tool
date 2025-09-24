'use client';

import { useState, useEffect, useRef } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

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
  costSheet: object[];
  factoryPurchases: object[];
}

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Approval[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);

  // Load approvals data
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/data/approvals.json');
        const data = await response.json();
        setApprovals(data);
      } catch (error) {
        console.error('Error loading approvals data:', error);
      }
    };
    loadData();
  }, []);

  // Search functionality
  useEffect(() => {
    if (query.length >= 3) {
      const filtered = approvals.filter(approval =>
        approval.GenericName.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 10); // Limit to 10 results
      setResults(filtered);
      setIsOpen(true);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  }, [query, approvals]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const hasRates = (approval: Approval) => {
    return approval.costSheet.length > 0 || approval.factoryPurchases.length > 0;
  };

  const handleResultClick = (approvalId: string) => {
    setIsOpen(false);
    setQuery('');
    window.location.href = `/approval/${approvalId}`;
  };

  return (
    <div ref={searchRef} className="relative w-full">
      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search by composition (min 3 characters)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>

      {/* Dropdown Results */}
      {isOpen && results.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-96 overflow-y-auto">
          {results.map((approval) => (
            <div
              key={approval.ID}
              onClick={() => handleResultClick(approval.ID)}
              className="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
            >
              <div className="grid grid-cols-12 gap-3 items-start">
                {/* Main Info */}
                <div className="col-span-6">
                  <h3 className="font-medium text-gray-900 text-sm leading-tight">
                    {approval.GenericName}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {approval.DisplayName}
                  </p>
                </div>

                {/* Form Info */}
                <div className="col-span-3">
                  <span className="text-sm text-gray-700">
                    {approval.Form}
                  </span>
                  {approval.FormSubtype && (
                    <span className="text-xs text-gray-500 ml-1">
                      ({approval.FormSubtype})
                    </span>
                  )}
                </div>

                {/* Rate Available */}
                <div className="col-span-2">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    hasRates(approval) 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {hasRates(approval) ? 'Rate Available' : 'No Rates'}
                  </span>
                </div>

                {/* Arrow */}
                <div className="col-span-1 text-right">
                  <span className="text-gray-400">→</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Results */}
      {isOpen && query.length >= 3 && results.length === 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
          <p className="text-sm text-gray-500 text-center">
            No approvals found for &quot;{query}&quot;
          </p>
        </div>
      )}
    </div>
  );
}