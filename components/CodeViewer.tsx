import React, { useState } from 'react';
import { Clipboard, ClipboardCheck } from 'lucide-react';
import { CodeFile } from '../types';

interface CodeViewerProps {
  files: CodeFile[];
}

const CodeViewer: React.FC<CodeViewerProps> = ({ files }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(files[activeTab].content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#1e293b] rounded-lg overflow-hidden shadow-xl border border-slate-700 my-6">
      <div className="flex items-center justify-between bg-slate-900 px-4 py-2 border-b border-slate-700">
        <div className="flex space-x-2 overflow-x-auto no-scrollbar">
          {files.map((file, index) => (
            <button
              key={index}
              onClick={() => setActiveTab(index)}
              className={`px-3 py-1.5 text-xs font-mono rounded-t-md transition-colors whitespace-nowrap ${
                activeTab === index
                  ? 'bg-[#1e293b] text-blue-400 border-t-2 border-blue-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {file.filename}
            </button>
          ))}
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center space-x-1 text-xs text-slate-400 hover:text-white transition-colors ml-4"
          title="Copy code"
        >
          {copied ? <ClipboardCheck size={14} className="text-green-400" /> : <Clipboard size={14} />}
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>
      </div>
      <div className="p-4 overflow-x-auto custom-scrollbar bg-[#0f172a]">
        <pre className="text-xs sm:text-sm font-mono text-slate-300 leading-relaxed">
          <code>{files[activeTab].content}</code>
        </pre>
      </div>
    </div>
  );
};

export default CodeViewer;