import { useState } from 'react';
import { useStore } from '@/src/store/useStore';
import { format } from 'date-fns';
import { FileText, Calendar, BookOpen, MoreVertical, Trash2, Inbox as InboxIcon, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Inbox() {
  const { articles, events, works, updateArticle, deleteArticle } = useStore();
  const navigate = useNavigate();
  const [selectedArticleIds, setSelectedArticleIds] = useState<Set<string>>(new Set());
  const [articleToDelete, setArticleToDelete] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'no-events' | 'no-works'>('all');

  const filteredArticles = articles.filter(a => {
    const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          a.content.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (filter === 'no-events') return a.eventIds.length === 0;
    if (filter === 'no-works') return a.workIds.length === 0;
    return true;
  });

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedArticleIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedArticleIds(newSet);
  };

  const handleAssignToEvent = (articleId: string, eventId: string) => {
    const article = articles.find(a => a.id === articleId);
    if (article) {
      updateArticle(articleId, { eventIds: [...article.eventIds, eventId] });
    }
  };

  const handleAssignToWork = (articleId: string, workId: string) => {
    const article = articles.find(a => a.id === articleId);
    if (article) {
      updateArticle(articleId, { workIds: [...article.workIds, workId] });
    }
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-neutral-50 relative">
      <div className="p-6 border-b border-neutral-200 bg-white flex flex-col gap-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
              <InboxIcon className="w-6 h-6 text-primary" />
              Articles Inbox
            </h1>
            <p className="text-sm text-neutral-500 mt-1">Manage all your articles, drafts, and ideas.</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => {
                const id = useStore.getState().addArticle({
                  title: format(new Date(), 'yyyy-MM-dd') + ' - New Idea',
                  content: '',
                  eventIds: [],
                  workIds: [],
                  createdAt: new Date().toISOString()
                });
                navigate(`/editor/${id}`);
              }}
              className="px-4 py-2 bg-primary text-white rounded-md font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              New Draft
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-neutral-300 rounded-md text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="w-full sm:w-auto py-2 pl-3 pr-8 border border-neutral-300 rounded-md text-sm focus:ring-2 focus:ring-primary focus:border-transparent bg-white"
          >
            <option value="all">All Articles</option>
            <option value="no-events">No Events Assigned</option>
            <option value="no-works">No Works Assigned</option>
          </select>
        </div>
      </div>

      <div className="flex-1 p-6 overflow-y-auto">
        {filteredArticles.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-neutral-500">
            <InboxIcon className="w-12 h-12 mb-4 text-neutral-300" />
            <p className="text-lg font-medium">No articles found</p>
            <p className="text-sm">Try adjusting your search or filters, or create a new draft.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredArticles.map(article => {
              const assignedEvents = events.filter(e => article.eventIds.includes(e.id));
              const assignedWorks = works.filter(w => article.workIds.includes(w.id));
              
              return (
              <div 
                key={article.id} 
                onDoubleClick={() => navigate(`/editor/${article.id}`)}
                className={`bg-white rounded-xl border p-4 shadow-sm hover:shadow-md transition-all group relative cursor-pointer ${selectedArticleIds.has(article.id) ? 'border-primary ring-1 ring-primary' : 'border-neutral-200'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={selectedArticleIds.has(article.id)}
                      onChange={() => toggleSelect(article.id)}
                      className="w-4 h-4 rounded border-neutral-300 text-primary focus:ring-primary"
                    />
                    <h3 className="font-semibold text-neutral-900 truncate" title={article.title}>{article.title}</h3>
                  </div>
                  
                  {/* Dropdown Menu Placeholder */}
                  <div className="relative">
                    <button className="p-1 text-neutral-400 hover:text-neutral-600 rounded-md hover:bg-neutral-100">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                    {/* Menu items would go here, using Radix Dropdown Menu ideally */}
                  </div>
                </div>
                
                <p className="text-sm text-neutral-600 line-clamp-3 mb-4 h-12">
                  {article.content || <span className="italic text-neutral-400">Empty content...</span>}
                </p>
                
                <div className="flex flex-col gap-2 text-xs text-neutral-500 pt-4 border-t border-neutral-100">
                  <div className="flex flex-col gap-1.5">
                    {assignedEvents.length > 0 ? (
                      <div className="flex items-center gap-1.5 text-neutral-700">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate" title={assignedEvents.map(e => e.title).join(', ')}>
                          {assignedEvents.map(e => e.title).join(', ')}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-neutral-400">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span>No events assigned</span>
                      </div>
                    )}
                    
                    {assignedWorks.length > 0 ? (
                      <div className="flex items-center gap-1.5 text-neutral-700">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate" title={assignedWorks.map(w => w.title).join(', ')}>
                          {assignedWorks.map(w => w.title).join(', ')}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-neutral-400">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>No works assigned</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex justify-end gap-3 mt-2">
                    <button 
                      onClick={() => navigate(`/editor/${article.id}`)}
                      className="text-primary hover:underline font-medium"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => setArticleToDelete(article.id)}
                      className="text-red-500 hover:underline font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )})}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {articleToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-xl font-bold mb-4">Delete Draft</h2>
            <p className="text-neutral-600 mb-6">Are you sure you want to delete this draft? This action cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button 
                onClick={() => setArticleToDelete(null)} 
                className="px-4 py-2 bg-neutral-200 hover:bg-neutral-300 rounded-md text-sm font-medium text-neutral-800 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  deleteArticle(articleToDelete);
                  setArticleToDelete(null);
                }} 
                className="px-4 py-2 bg-red-500 text-white rounded-md text-sm font-medium hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
