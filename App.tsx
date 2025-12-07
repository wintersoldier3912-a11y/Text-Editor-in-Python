import React, { useState, useEffect } from 'react';
import { projectData } from './data';
import { Requirement } from './types';
import { Menu, X, Terminal, Layout, List, CheckCircle, Code, Play } from 'lucide-react';
import CodeViewer from './components/CodeViewer';
import FolderStructure from './components/FolderStructure';
import RequirementsList from './components/RequirementsList';

// Section Components
const SummarySection = () => (
  <div className="space-y-6">
    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-8 text-white shadow-lg">
      <div className="flex items-center space-x-2 mb-2 text-blue-100 text-sm font-medium uppercase tracking-wide">
        <span>Project ID: #CC9887</span>
        <span>•</span>
        <span>Intermediate</span>
      </div>
      <h1 className="text-3xl md:text-4xl font-bold mb-4">{projectData.summary.title}</h1>
      <p className="text-blue-100 text-lg leading-relaxed max-w-2xl">
        {projectData.summary.aim}
      </p>
    </div>

    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center">
          <Terminal className="mr-2 text-blue-500" size={20} />
          Learning Outcomes
        </h3>
        <ul className="space-y-2">
          {projectData.summary.learningOutcomes.map((outcome, idx) => (
            <li key={idx} className="flex items-start text-slate-600 text-sm">
              <span className="mr-2 mt-1.5 w-1.5 h-1.5 bg-blue-400 rounded-full flex-shrink-0"></span>
              {outcome}
            </li>
          ))}
        </ul>
      </div>
      
      <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center">
          <Play className="mr-2 text-green-500" size={20} />
          Quick Start
        </h3>
        <div className="bg-slate-900 rounded p-3 text-xs font-mono text-slate-300 mb-3">
          <span className="text-slate-500"># Run the editor</span><br/>
          python -m src.editor.main<br/><br/>
          <span className="text-slate-500"># Run tests</span><br/>
          pytest
        </div>
        <p className="text-sm text-slate-500">
          Make sure you have Python 3.9+ installed and Tkinter enabled.
        </p>
      </div>
    </div>
  </div>
);

const MilestonesSection = () => (
  <div className="space-y-6">
    <div className="relative border-l-2 border-slate-200 ml-3 space-y-8 py-2">
      {projectData.milestones.map((milestone) => (
        <div key={milestone.id} className="relative pl-8">
          <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-2 border-blue-500"></div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">
            Milestone {milestone.id}: {milestone.title}
          </h3>
          <ul className="space-y-2">
            {milestone.items.map((item, idx) => (
              <li key={idx} className="text-slate-600 text-sm flex items-center">
                 <span className="w-1.5 h-1.5 bg-slate-300 rounded-full mr-2"></span>
                 {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </div>
);

const RubricSection = () => (
  <div className="overflow-hidden rounded-lg border border-slate-200">
    <table className="min-w-full divide-y divide-slate-200">
      <thead className="bg-slate-50">
        <tr>
          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Category</th>
          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Weight</th>
          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Details</th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-slate-200">
        {projectData.rubric.map((item, idx) => (
          <tr key={idx}>
            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{item.category}</td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{item.weight}</td>
            <td className="px-6 py-4 text-sm text-slate-600">{item.details}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// Main App Component
const App = () => {
  const [activeSection, setActiveSection] = useState('overview');
  const [requirements, setRequirements] = useState<Requirement[]>(projectData.requirements);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const completed = requirements.filter(r => r.completed).length;
    setProgress(Math.round((completed / requirements.length) * 100));
  }, [requirements]);

  const toggleRequirement = (id: string) => {
    setRequirements(prev => prev.map(req => 
      req.id === id ? { ...req, completed: !req.completed } : req
    ));
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: Layout },
    { id: 'requirements', label: 'Requirements', icon: List },
    { id: 'code', label: 'Starter Code', icon: Code },
    { id: 'milestones', label: 'Milestones', icon: CheckCircle },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'overview':
        return <SummarySection />;
      case 'requirements':
        return (
          <div className="space-y-8">
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-blue-900">Your Progress</h3>
                <p className="text-sm text-blue-700">{progress}% Completed</p>
              </div>
              <div className="w-32 h-2 bg-blue-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-600 transition-all duration-500 ease-out" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            <RequirementsList 
              title="Core Requirements (MVP)" 
              requirements={requirements.filter(r => r.category === 'core')} 
              toggleRequirement={toggleRequirement} 
            />
            <RequirementsList 
              title="Non-Functional Requirements" 
              requirements={requirements.filter(r => r.category === 'non-functional')} 
              toggleRequirement={toggleRequirement} 
            />
            <RequirementsList 
              title="Testing Criteria" 
              requirements={requirements.filter(r => r.category === 'tests')} 
              toggleRequirement={toggleRequirement} 
            />
            <RequirementsList 
              title="Optional / Stretch" 
              requirements={requirements.filter(r => r.category === 'optional')} 
              toggleRequirement={toggleRequirement} 
            />
          </div>
        );
      case 'code':
        return (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800 mb-2">Starter Code</h2>
                <p className="text-slate-600 mb-4">
                  A minimal, ready-to-run Tkinter application. Save these files in the structure shown on the right.
                </p>
                <CodeViewer files={projectData.starterCode} />
              </div>
            </div>
            <div className="lg:col-span-1">
              <div className="sticky top-6">
                <h3 className="font-bold text-slate-800 mb-4">Folder Structure</h3>
                <FolderStructure structure={projectData.structure} />
                <div className="mt-6 bg-yellow-50 border border-yellow-100 p-4 rounded-lg text-sm text-yellow-800">
                  <strong>Tip:</strong> Ensure you have the <code className="bg-yellow-100 px-1 rounded">__init__.py</code> file in the editor directory to treat it as a package.
                </div>
              </div>
            </div>
          </div>
        );
      case 'milestones':
        return (
          <div className="space-y-12">
            <section>
              <h2 className="text-2xl font-bold text-slate-800 mb-6">Development Roadmap</h2>
              <MilestonesSection />
            </section>
            <section>
              <h2 className="text-2xl font-bold text-slate-800 mb-6">Evaluation Rubric</h2>
              <RubricSection />
            </section>
          </div>
        );
      default:
        return <SummarySection />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-50 h-screen w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static flex-shrink-0
      `}>
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-slate-100">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">Py</div>
              <span className="font-bold text-slate-800 text-lg">Editor Project</span>
            </div>
          </div>
          
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveSection(item.id);
                    setIsSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors
                    ${activeSection === item.id 
                      ? 'bg-blue-50 text-blue-700' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                  `}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-100">
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Total Progress</p>
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                 <div className="h-full bg-blue-500 rounded-full" style={{ width: `${progress}%` }}></div>
              </div>
              <p className="text-right text-xs text-slate-500 mt-1">{progress}%</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 sticky top-0 z-30">
          <span className="font-bold text-slate-800">Python Text Editor</span>
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-600">
            <Menu size={24} />
          </button>
        </div>

        <div className="max-w-5xl mx-auto p-6 md:p-10">
          {renderContent()}
        </div>

        <footer className="max-w-5xl mx-auto px-6 py-8 text-center text-slate-400 text-sm">
          <p>© Project Guide - Python Development Intern Track</p>
        </footer>
      </main>
    </div>
  );
};

export default App;