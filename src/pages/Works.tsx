import { useState } from 'react';
import { useStore, Work } from '@/src/store/useStore';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Plus, FolderPlus, MoreVertical, FileText, Edit2, Trash2, X, Check, Tag as TagIcon, CircleDot, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/src/lib/utils';

export default function Works() {
  const { works, articles, addWork, updateWork, deleteWork, tags, statusOptions, completionStatusOptions } = useStore();
  const navigate = useNavigate();

  const [editingWorkId, setEditingWorkId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editTagIds, setEditTagIds] = useState<string[]>([]);
  const [editStatusId, setEditStatusId] = useState<string | null>(null);
  const [editCompletionStatusId, setEditCompletionStatusId] = useState<string | null>(null);

  const handleCreateWork = () => {
    const title = prompt('Enter work title:');
    if (title) {
      addWork({
        title,
        description: '',
        articleIds: [],
        tagIds: [],
        statusId: null,
        completionStatusId: null,
      });
    }
  };

  const startEditing = (work: Work) => {
    setEditingWorkId(work.id);
    setEditTitle(work.title);
    setEditDescription(work.description);
    setEditTagIds(work.tagIds || []);
    setEditStatusId(work.statusId || null);
    setEditCompletionStatusId(work.completionStatusId || null);
  };

  const saveEdit = () => {
    if (editingWorkId) {
      updateWork(editingWorkId, { 
        title: editTitle, 
        description: editDescription,
        tagIds: editTagIds,
        statusId: editStatusId,
        completionStatusId: editCompletionStatusId
      });
      setEditingWorkId(null);
    }
  };

  const cancelEdit = () => {
    setEditingWorkId(null);
  };

  const toggleTag = (tagId: string) => {
    setEditTagIds(prev => 
      prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
    );
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-neutral-50">
      <div className="p-6 border-b border-neutral-200 bg-white flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            Writer's Desk
          </h1>
          <p className="text-sm text-neutral-500 mt-1">Manage your collections and formal works.</p>
        </div>
        <button 
          onClick={handleCreateWork}
          className="px-4 py-2 bg-primary text-white rounded-md font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
          <FolderPlus className="w-4 h-4" />
          New Work
        </button>
      </div>

      <div className="flex-1 p-6 overflow-y-auto">
        {works.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-neutral-500">
            <BookOpen className="w-12 h-12 mb-4 text-neutral-300" />
            <p className="text-lg font-medium">No works yet</p>
            <p className="text-sm">Create a new work to start organizing your articles.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {works.map(work => {
              const workArticles = work.articleIds.map(id => articles.find(a => a.id === id)).filter(Boolean);
              
              return (
                <div 
                  key={work.id} 
                  className="bg-white rounded-xl border border-neutral-200 p-5 shadow-sm hover:shadow-md transition-all group flex flex-col min-h-[16rem] relative"
                >
                  {editingWorkId === work.id ? (
                    <div className="flex flex-col h-full gap-3 overflow-y-auto pr-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="font-bold text-lg border border-neutral-300 rounded px-2 py-1 focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="Work Title"
                        autoFocus
                      />
                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="text-sm border border-neutral-300 rounded px-2 py-1 flex-1 resize-none min-h-[80px] focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="Work Description"
                      />
                      
                      <div className="space-y-3 pt-2 border-t border-neutral-100">
                        <div>
                          <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1.5 block">Status</label>
                          <select 
                            value={editStatusId || ''} 
                            onChange={(e) => setEditStatusId(e.target.value || null)}
                            className="w-full text-sm border border-neutral-300 rounded-md p-1.5 focus:border-primary focus:outline-none"
                          >
                            <option value="">None</option>
                            {statusOptions.map(s => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1.5 block">Completion</label>
                          <select 
                            value={editCompletionStatusId || ''} 
                            onChange={(e) => setEditCompletionStatusId(e.target.value || null)}
                            className="w-full text-sm border border-neutral-300 rounded-md p-1.5 focus:border-primary focus:outline-none"
                          >
                            <option value="">None</option>
                            {completionStatusOptions.map(s => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1.5 block">Tags</label>
                          <div className="flex flex-wrap gap-1.5">
                            {tags.map(tag => (
                              <button
                                key={tag.id}
                                onClick={() => toggleTag(tag.id)}
                                className={cn(
                                  "text-xs px-2 py-1 rounded-full border transition-colors",
                                  editTagIds.includes(tag.id) 
                                    ? "bg-primary/10 border-primary/30 text-primary" 
                                    : "bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100"
                                )}
                              >
                                {tag.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 mt-auto pt-4">
                        <button onClick={cancelEdit} className="p-1.5 text-neutral-500 hover:bg-neutral-100 rounded">
                          <X className="w-4 h-4" />
                        </button>
                        <button onClick={saveEdit} className="p-1.5 text-green-600 hover:bg-green-50 rounded">
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-lg font-bold text-neutral-900 line-clamp-2" title={work.title}>
                          <Link to={`/works/${work.id}`} className="hover:text-primary transition-colors">
                            {work.title}
                          </Link>
                        </h3>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <button onClick={() => startEditing(work)} className="p-1.5 text-neutral-400 hover:text-primary rounded-md hover:bg-neutral-100" title="Edit Work">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => { if(confirm('Are you sure you want to delete this work?')) deleteWork(work.id); }} className="p-1.5 text-neutral-400 hover:text-red-500 rounded-md hover:bg-neutral-100" title="Delete Work">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 mb-3 text-xs font-medium">
                        {work.statusId && (
                          <span className="flex items-center gap-1" style={{ color: statusOptions.find(s => s.id === work.statusId)?.color }}>
                            <CircleDot className="w-3 h-3" />
                            {statusOptions.find(s => s.id === work.statusId)?.name}
                          </span>
                        )}
                        {work.completionStatusId && (
                          <span className="flex items-center gap-1" style={{ color: completionStatusOptions.find(s => s.id === work.completionStatusId)?.color }}>
                            <CheckCircle2 className="w-3 h-3" />
                            {completionStatusOptions.find(s => s.id === work.completionStatusId)?.name}
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-neutral-600 line-clamp-3 flex-1 mb-4">
                        {work.description || <span className="italic text-neutral-400">No description provided.</span>}
                      </p>
                      
                      {(work.tagIds && work.tagIds.length > 0) && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {tags.filter(t => work.tagIds?.includes(t.id)).map(tag => (
                            <span 
                              key={tag.id} 
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-neutral-100"
                              style={{ color: tag.color }}
                            >
                              <TagIcon className="w-3 h-3" />
                              {tag.name}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-auto pt-4 border-t border-neutral-100 flex items-center justify-between text-sm text-neutral-500">
                        <span className="flex items-center gap-1">
                          <FileText className="w-4 h-4" />
                          {work.articleIds.length} chapters
                        </span>
                        <button 
                          onClick={() => navigate(`/works/${work.id}`)}
                          className="text-primary hover:underline font-medium"
                        >
                          Open
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}


