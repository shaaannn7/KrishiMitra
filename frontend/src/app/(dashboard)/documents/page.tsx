'use client';

import React, { useState } from 'react';
import {
  Upload,
  FileText,
  Trash2,
  Download,
  CheckCircle,
  AlertCircle,
  Search,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

interface VaultDocument {
  id: number;
  name: string;
  category: 'Identity' | 'Land Records' | 'Soil Reports' | 'Financial';
  size: string;
  uploadedDate: string;
  verified: boolean;
}

const initialDocs: VaultDocument[] = [
  { id: 1, name: 'Aadhaar Card Ramesh Kumar.pdf', category: 'Identity', size: '1.2 MB', uploadedDate: '2026-05-15', verified: true },
  { id: 2, name: 'Land registry fard deed khatauni.pdf', category: 'Land Records', size: '4.5 MB', uploadedDate: '2026-05-20', verified: true },
  { id: 3, name: 'Soil health report Ludhiana west.pdf', category: 'Soil Reports', size: '850 KB', uploadedDate: '2026-06-10', verified: false },
  { id: 4, name: 'KCC Loan Sanction slip.pdf', category: 'Financial', size: '2.1 MB', uploadedDate: '2026-06-18', verified: true }
];

export default function DocumentVaultPage() {
  const [docs, setDocs] = useState<VaultDocument[]>(initialDocs);
  const [selectedCat, setSelectedCat] = useState<'All' | 'Identity' | 'Land Records' | 'Soil Reports' | 'Financial'>('All');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadName, setUploadName] = useState('');

  const simulateUpload = () => {
    setUploading(true);
    setUploadProgress(0);
    setUploadName('New Uploading Document.pdf');

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploading(false);
          setDocs([
            {
              id: Date.now(),
              name: 'Soil test survey 2026.pdf',
              category: 'Soil Reports',
              size: '1.4 MB',
              uploadedDate: new Date().toISOString().split('T')[0],
              verified: false
            },
            ...docs
          ]);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const deleteDoc = (id: number) => {
    if (confirm('Are you sure you want to permanently delete this document from your secure vault?')) {
      setDocs(docs.filter(d => d.id !== id));
    }
  };

  const handleDownload = (name: string) => {
    alert(`Downloading ${name} from secure farm registry...`);
  };

  const filteredDocs = docs.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCat === 'All' || doc.category === selectedCat;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="min-h-screen bg-[#0A0F0D]">
      <header className="px-6 pt-8 pb-6 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Secure Storage</p>
            <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance">Document Vault</h1>
            <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">Store Aadhaar, land deeds, soil health certificates, and KCC bank vouchers.</p>
          </div>
          <div className="inline-flex items-center gap-1.5 bg-emerald-500/[0.10] text-emerald-400 border border-emerald-500/20 rounded-full px-3 py-1.5 text-xs font-medium">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>AES-256 Cloud Encryption Active</span>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Upload Area */}
          <div className="col-span-1">
            <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.12] transition-colors duration-200">
              <h3 className="text-lg font-bold text-[#F0EDE8] mb-4 text-balance">Upload Documents</h3>
              
              {uploading ? (
                <div className="border-2 border-dashed border-emerald-500/40 rounded-xl p-8 flex flex-col items-center justify-center bg-emerald-500/[0.02] min-h-[14rem] text-center space-y-4">
                  <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" aria-hidden="true" />
                  <p className="text-sm font-semibold text-[#F0EDE8] text-pretty">{uploadName}</p>
                  <div className="w-full bg-[#141B15] rounded-full h-1.5 max-w-[12rem] mx-auto overflow-hidden border border-white/[0.06]">
                    <div className="bg-emerald-500 h-full transition-all duration-200" style={{ width: `${uploadProgress}%` }} />
                  </div>
                  <span className="text-xs text-emerald-400 font-medium tabular-nums">Encrypting & saving... {uploadProgress}%</span>
                </div>
              ) : (
                <button
                  onClick={simulateUpload}
                  className="w-full border-2 border-dashed border-white/[0.15] hover:border-emerald-500/50 rounded-xl p-8 flex flex-col items-center justify-center bg-[#141B15]/50 hover:bg-emerald-500/[0.02] transition-all duration-200 min-h-[14rem] text-center group"
                >
                  <div className="p-3 bg-white/[0.03] rounded-xl mb-3 group-hover:scale-110 transition-transform duration-200 border border-white/[0.09]">
                    <Upload className="w-6 h-6 text-[#9BA89D] group-hover:text-emerald-500 transition-colors" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-semibold text-[#F0EDE8]">Click to upload file</p>
                  <p className="text-xs text-[#5C6B5F] mt-1">Supports PDF, DOC, JPG up to 10MB</p>
                </button>
              )}
            </div>
          </div>

          {/* Document List */}
          <div className="col-span-1 lg:col-span-2 flex flex-col h-full">
            <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-5 flex flex-col flex-1 hover:border-white/[0.12] transition-colors duration-200">
              <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-6">
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide w-full sm:w-auto">
                  {['All', 'Identity', 'Land Records', 'Soil Reports', 'Financial'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCat(cat as any)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors border ${
                        selectedCat === cat
                          ? 'bg-[#F0EDE8] text-[#0A0F0D] border-transparent'
                          : 'bg-transparent border-white/[0.09] text-[#9BA89D] hover:text-[#F0EDE8] hover:border-white/[0.18]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                
                <div className="relative w-full sm:w-64">
                  <label htmlFor="searchDocs" className="sr-only">Search documents</label>
                  <input
                    id="searchDocs"
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Search files..."
                    className="w-full pl-9 pr-4 py-2 bg-[#141B15] border border-white/[0.09] rounded-xl text-sm text-[#F0EDE8] placeholder:text-[#5C6B5F] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                  />
                  <Search className="w-4 h-4 text-[#5C6B5F] absolute left-3 top-2.5" aria-hidden="true" />
                </div>
              </div>

              <div className="space-y-3 overflow-y-auto pr-1">
                {filteredDocs.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-12 h-12 text-white/[0.06] mx-auto mb-3" aria-hidden="true" />
                    <p className="text-[#9BA89D] text-sm">No documents found.</p>
                  </div>
                ) : (
                  filteredDocs.map(doc => (
                    <div
                      key={doc.id}
                      className="group p-4 bg-[#141B15] border border-white/[0.06] hover:border-white/[0.12] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors duration-200"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-500/[0.10] group-hover:border-emerald-500/20 transition-colors duration-200">
                          <FileText className="w-5 h-5 text-[#9BA89D] group-hover:text-emerald-500 transition-colors" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[#F0EDE8] text-sm truncate">{doc.name}</p>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9BA89D] mt-1">
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-white/[0.06] font-medium text-[#F0EDE8]">
                              {doc.category}
                            </span>
                            <span>•</span>
                            <span className="tabular-nums">{doc.size}</span>
                            <span>•</span>
                            <span className="tabular-nums">{doc.uploadedDate}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        {doc.verified ? (
                          <span className="inline-flex items-center gap-1 bg-emerald-500/[0.10] text-emerald-400 border border-emerald-500/20 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                            <CheckCircle className="w-3 h-3" aria-hidden="true" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-[#F59E0B]/[0.10] text-[#F59E0B] border border-[#F59E0B]/20 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                            <AlertCircle className="w-3 h-3" aria-hidden="true" />
                            Pending
                          </span>
                        )}
                        <div className="w-px h-4 bg-white/[0.06] mx-1 hidden sm:block"></div>
                        <button
                          onClick={() => handleDownload(doc.name)}
                          aria-label="Download Document"
                          className="p-1.5 text-[#5C6B5F] hover:text-[#F0EDE8] hover:bg-white/[0.06] rounded-lg transition-colors"
                        >
                          <Download className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          onClick={() => deleteDoc(doc.id)}
                          aria-label="Delete Document"
                          className="p-1.5 text-[#5C6B5F] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
