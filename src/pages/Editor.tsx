import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '@/src/store/useStore';
import { ArrowLeft, Save, Calendar, BookOpen, Tag } from 'lucide-react';
import { format } from 'date-fns';

export default function Editor() {
  const { id } = useParams<{ id: string }>();
  const { articles, events, works, updateArticle } = useStore();
  const navigate = useNavigate();

  const article = articles.find(a => a.id === id);
  
  const [title, setTitle] = useState(article?.title || '');
  const [content, setContent] = useState(article?.content || '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (article) {
      setTitle(article.title);
      setContent(article.content);
    }
  }, [article]);

  if (!article) return <div className="p-8 text-center text-neutral-500">Article not found.</div>;

  const handleSave = () => {
    setIsSaving(true);
    updateArticle(article.id, { title, content });
    setTimeout(() => setIsSaving(false), 500); // Fake save delay
  };

  const linkedEvents = article.eventIds.map(eid => events.find(e => e.id === eid)).filter(Boolean);
  const linkedWorks = article.workIds.map(wid => works.find(w => w.id === wid)).filter(Boolean);

  return (
    <div className="flex-1 h-full flex flex-col bg-white">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 border-b border-neutral-200 sticky top-0 bg-white/80 backdrop-blur-md z-10 gap-3 sm:gap-0">
        <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto">
          <button 
            onClick={() => navigate(-1)}
            className="p-1.5 sm:p-2 hover:bg-neutral-100 rounded-full text-neutral-500 transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-neutral-500">
            {linkedWorks.length > 0 ? (
              <span className="flex items-center gap-1 bg-neutral-100 px-2 py-1 rounded-md truncate max-w-[150px] sm:max-w-none">
                <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="truncate">{linkedWorks.map(w => w?.title).join(', ')}</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 bg-neutral-100 px-2 py-1 rounded-md shrink-0">
                Inbox
              </span>
            )}
            
            {linkedEvents.length > 0 && (
              <span className="flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-100 px-2 py-1 rounded-md shrink-0">
                <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {linkedEvents.length} Event(s)
              </span>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <span className="text-xs text-neutral-400 mr-2 sm:mr-4">
            {isSaving ? 'Saving...' : 'Saved'}
          </span>
          <button 
            onClick={handleSave}
            className="px-3 sm:px-4 py-1.5 sm:py-2 bg-primary text-white rounded-md text-sm sm:text-base font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 md:p-12 max-w-4xl mx-auto w-full">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Article Title"
          className="w-full text-2xl sm:text-4xl font-bold text-neutral-900 placeholder:text-neutral-300 border-none outline-none focus:ring-0 mb-4 sm:mb-8 bg-transparent"
        />
        
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Start writing your story..."
          className="w-full h-full min-h-[500px] text-base sm:text-lg text-neutral-700 placeholder:text-neutral-300 border-none outline-none focus:ring-0 resize-none bg-transparent leading-relaxed"
        />
      </div>
    </div>
  );
}
