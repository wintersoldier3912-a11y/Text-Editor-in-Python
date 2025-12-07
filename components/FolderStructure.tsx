import React from 'react';
import { FileNode } from '../types';
import { Folder, File } from 'lucide-react';

const FileTreeItem: React.FC<{ node: FileNode; level: number }> = ({ node, level }) => {
  return (
    <div className="select-none">
      <div 
        className="flex items-center py-1 hover:bg-slate-100 rounded px-2 transition-colors"
        style={{ paddingLeft: `${level * 16}px` }}
      >
        {node.type === 'folder' ? (
          <Folder size={16} className="text-blue-500 mr-2" />
        ) : (
          <File size={16} className="text-slate-400 mr-2" />
        )}
        <span className={`text-sm ${node.type === 'folder' ? 'font-medium text-slate-700' : 'text-slate-600'}`}>
          {node.name}
        </span>
      </div>
      {node.children && (
        <div>
          {node.children.map((child, idx) => (
            <FileTreeItem key={idx} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

const FolderStructure: React.FC<{ structure: FileNode[] }> = ({ structure }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 font-mono shadow-sm">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Project Structure</h3>
      {structure.map((node, idx) => (
        <FileTreeItem key={idx} node={node} level={0} />
      ))}
    </div>
  );
};

export default FolderStructure;