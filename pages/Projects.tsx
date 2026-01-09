
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { repository } from '../lib/storage';
import { Project, Client } from '../types';
import { Card, EmptyState } from '../components/UI';
import { 
  Plus, Search, FolderKanban, MapPin, ChevronRight, 
  Save, Trash2, LayoutGrid, X, Briefcase
} from 'lucide-react';

const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const p = repository.getProjects();
    const c = repository.getClients();
    setProjects(p);
    setClients(c);
    
    if (p.length > 0) setSelectedProjectId(p[0].id);
  }, []);

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  const handleAddProject = () => {
    if (clients.length === 0) {
      alert("Please add a client first.");
      return;
    }
    const newProject: Project = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'New Project',
      clientId: clients[0].id,
      jobSiteAddress: { line1: '', city: '', state: '', zip: '' },
      status: 'Active',
      description: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const updated = [...projects, newProject];
    setProjects(updated);
    repository.saveProjects(updated);
    setSelectedProjectId(newProject.id);
    setIsEditing(true);
  };

  const handleUpdateProject = (updates: Partial<Project>) => {
    if (!selectedProject) return;
    const updated = projects.map(p => p.id === selectedProject.id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p);
    setProjects(updated);
    repository.saveProjects(updated);
  };

  const handleDeleteProject = () => {
    if (!selectedProject) return;
    if (window.confirm(`Are you sure you want to delete "${selectedProject.name}"? This action cannot be undone.`)) {
      const updated = projects.filter(p => p.id !== selectedProject.id);
      setProjects(updated);
      repository.saveProjects(updated);
      setSelectedProjectId(updated.length > 0 ? updated[0].id : null);
      setIsEditing(false);
    }
  };

  const handleCancelEdit = () => {
    if (isEditing) {
      if (window.confirm("Discard unsaved changes?")) {
        setIsEditing(false);
      }
    }
  };

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    clients.find(c => c.id === p.clientId)?.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout title="Projects">
      <div className="flex h-[calc(100vh-140px)] gap-6">
        {/* Left List: Master List */}
        <div className="w-[350px] flex flex-col bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden no-print">
          <div className="p-4 border-b border-gray-100 bg-gray-50/50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Search projects..." 
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {filteredProjects.length > 0 ? (
              filteredProjects.map(project => (
                <button
                  key={project.id}
                  onClick={() => { setSelectedProjectId(project.id); setIsEditing(false); }}
                  className={`w-full text-left p-5 border-b border-gray-50 last:border-0 hover:bg-gray-50 flex items-center justify-between transition-all group ${selectedProjectId === project.id ? 'bg-green-50/50 border-l-4 border-l-green-500' : ''}`}
                >
                  <div className="overflow-hidden">
                    <h3 className={`font-bold text-sm truncate ${selectedProjectId === project.id ? 'text-green-800' : 'text-gray-800'}`}>{project.name}</h3>
                    <p className="text-xs text-gray-400 truncate mt-0.5 font-medium">{clients.find(c => c.id === project.clientId)?.name || 'Unknown Client'}</p>
                    <div className="mt-2">
                       <StatusBadge status={project.status} />
                    </div>
                  </div>
                  <ChevronRight size={16} className={`transition-transform ${selectedProjectId === project.id ? 'text-green-500 translate-x-1' : 'text-gray-300'}`} />
                </button>
              ))
            ) : (
              <div className="p-10 text-center text-gray-400">No projects found</div>
            )}
          </div>

          <div className="p-4 border-t border-gray-100">
            <button 
              onClick={handleAddProject}
              className="w-full py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-green-100"
            >
              <Plus size={18} /> Add Project
            </button>
          </div>
        </div>

        {/* Right Details */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
          {selectedProject ? (
            <div className="space-y-6">
              {/* Detail Header */}
              <Card className="p-8 border-none shadow-sm overflow-visible">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center font-bold">
                      <FolderKanban size={32} />
                    </div>
                    <div>
                      <h2 className="text-3xl font-black text-gray-800 tracking-tighter uppercase">{selectedProject.name}</h2>
                      <p className="text-sm font-medium text-gray-400 mt-1 uppercase tracking-widest">
                        Project for {clients.find(c => c.id === selectedProject.clientId)?.name || 'Unknown Client'}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 no-print">
                    {!isEditing ? (
                      <button 
                        onClick={() => setIsEditing(true)}
                        className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-all"
                      >
                        Edit Project
                      </button>
                    ) : (
                      <>
                        <button 
                          onClick={handleCancelEdit}
                          className="px-6 py-2.5 bg-white border border-gray-200 text-gray-400 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gray-50 transition-all"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={() => setIsEditing(false)}
                          className="px-6 py-2.5 bg-green-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-green-600 shadow-md shadow-green-100 transition-all"
                        >
                          <Save size={16} className="inline mr-2" /> Save
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </Card>

              {/* Detail Content */}
              <div className="space-y-4">
                <DetailSection title="Project Information" icon={LayoutGrid}>
                  <div className="grid grid-cols-2 gap-8">
                    <Field 
                      label="Project Name" 
                      value={selectedProject.name} 
                      editable={isEditing} 
                      onChange={(v) => handleUpdateProject({ name: v })} 
                    />
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Client</label>
                      {isEditing ? (
                        <select 
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-green-500 outline-none"
                          value={selectedProject.clientId}
                          onChange={(e) => handleUpdateProject({ clientId: e.target.value })}
                        >
                          {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      ) : (
                        <p className="text-sm font-bold text-gray-700 h-11 flex items-center bg-gray-50/50 px-4 rounded-xl">
                          {clients.find(c => c.id === selectedProject.clientId)?.name || 'Unknown'}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Project Status</label>
                      {isEditing ? (
                        <select 
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-green-500 outline-none"
                          value={selectedProject.status}
                          onChange={(e) => handleUpdateProject({ status: e.target.value as any })}
                        >
                          <option value="Planned">Planned</option>
                          <option value="Active">Active</option>
                          <option value="On Hold">On Hold</option>
                          <option value="Completed">Completed</option>
                        </select>
                      ) : (
                        <div className="h-11 flex items-center bg-gray-50/50 px-4 rounded-xl">
                           <StatusBadge status={selectedProject.status} />
                        </div>
                      )}
                    </div>
                  </div>
                </DetailSection>

                <DetailSection title="Job Site Address" icon={MapPin}>
                  <div className="grid grid-cols-2 gap-8">
                    <div className="col-span-2">
                      <Field 
                        label="Street Address" 
                        value={selectedProject.jobSiteAddress.line1} 
                        editable={isEditing} 
                        onChange={(v) => handleUpdateProject({ jobSiteAddress: { ...selectedProject.jobSiteAddress, line1: v } })} 
                      />
                    </div>
                    <Field 
                      label="City" 
                      value={selectedProject.jobSiteAddress.city} 
                      editable={isEditing} 
                      onChange={(v) => handleUpdateProject({ jobSiteAddress: { ...selectedProject.jobSiteAddress, city: v } })} 
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <Field 
                        label="State" 
                        value={selectedProject.jobSiteAddress.state} 
                        editable={isEditing} 
                        onChange={(v) => handleUpdateProject({ jobSiteAddress: { ...selectedProject.jobSiteAddress, state: v } })} 
                      />
                      <Field 
                        label="Zip Code" 
                        value={selectedProject.jobSiteAddress.zip} 
                        editable={isEditing} 
                        onChange={(v) => handleUpdateProject({ jobSiteAddress: { ...selectedProject.jobSiteAddress, zip: v } })} 
                      />
                    </div>
                  </div>
                </DetailSection>

                <Card className="p-8 border-none shadow-sm space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Description & Notes</label>
                  {isEditing ? (
                    <textarea 
                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm h-32 outline-none focus:ring-2 focus:ring-green-500 transition-all"
                      value={selectedProject.description || ''}
                      onChange={(e) => handleUpdateProject({ description: e.target.value })}
                      placeholder="Enter project overview, scope, or special requirements..."
                    />
                  ) : (
                    <p className="text-sm text-gray-600 bg-gray-50 p-6 rounded-xl border border-gray-100 italic leading-relaxed">
                      {selectedProject.description || 'No detailed description provided for this project.'}
                    </p>
                  )}
                  
                  <div className="pt-8 border-t border-gray-50 flex justify-end no-print">
                    <button 
                      onClick={handleDeleteProject}
                      className="flex items-center gap-2 px-6 py-2.5 bg-red-50 text-red-500 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-100 transition-all"
                    >
                      <Trash2 size={16} /> Delete Project
                    </button>
                  </div>
                </Card>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-3xl bg-white p-20">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <Briefcase size={40} className="text-gray-200" />
              </div>
              <h3 className="text-xl font-black text-gray-800 uppercase tracking-tighter">No Project Selected</h3>
              <p className="text-sm text-gray-400 mt-2 text-center max-w-xs">Select a job from the master list to manage its details, site location, and current status.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

// Helper Components
const DetailSection = ({ title, icon: Icon, children }: any) => (
  <Card className="p-8 border-none shadow-sm">
    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-50">
      <div className="w-8 h-8 bg-gray-50 text-gray-400 rounded-lg flex items-center justify-center">
        <Icon size={18} />
      </div>
      <h3 className="text-xs font-black uppercase tracking-widest text-gray-800">{title}</h3>
    </div>
    {children}
  </Card>
);

const Field = ({ label, value, editable, onChange }: { label: string, value: string, editable: boolean, onChange: (v: string) => void }) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</label>
    {editable ? (
      <input 
        type="text" 
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-green-500 outline-none transition-all"
      />
    ) : (
      <p className="text-sm font-bold text-gray-700 h-11 flex items-center bg-gray-50/50 px-4 rounded-xl truncate">
        {value || 'Not provided'}
      </p>
    )}
  </div>
);

const StatusBadge = ({ status }: { status: string }) => {
  const getStyles = () => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-600';
      case 'Planned': return 'bg-blue-100 text-blue-600';
      case 'On Hold': return 'bg-yellow-100 text-yellow-600';
      case 'Completed': return 'bg-gray-100 text-gray-600';
      default: return 'bg-gray-100 text-gray-400';
    }
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm ${getStyles()}`}>
      {status}
    </span>
  );
};

export default ProjectsPage;
