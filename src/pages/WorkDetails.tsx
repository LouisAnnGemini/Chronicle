import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '@/src/store/useStore';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { GripVertical, Plus, FileText, ArrowLeft, MoreVertical, Calendar, Link as LinkIcon, X } from 'lucide-react';
import { format } from 'date-fns';
import { SearchMultiSelect } from '@/src/components/SearchMultiSelect';

export default function WorkDetails() {
  const { id } = useParams<{ id: string }>();
  const { works, articles, events, updateWork, reorderWorkArticles, addArticle, updateArticle } = useStore();
  const navigate = useNavigate();

  const [isAddExistingModalOpen, setIsAddExistingModalOpen] = useState(false);
  const [selectedExistingArticleIds, setSelectedExistingArticleIds] = useState<string[]>([]);

  const work = works.find(w => w.id === id);
  if (!work) return <div className="p-8 text-center text-neutral-500">Work not found.</div>;

  const workArticles = work.articleIds.map(aid => articles.find(a => a.id === aid)).filter(Boolean) as typeof articles;

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    reorderWorkArticles(work.id, result.source.index, result.destination.index);
  };

  const handleCreateChapter = () => {
    const articleId = addArticle({
      title: `Chapter ${workArticles.length + 1}`,
      content: '',
      eventIds: [],
      workIds: [work.id],
      createdAt: new Date().toISOString(),
    });
    
    // Add to work
    updateWork(work.id, { articleIds: [...work.articleIds, articleId] });
    navigate(`/editor/${articleId}`);
  };

  const handleAddExistingArticles = () => {
    if (selectedExistingArticleIds.length > 0) {
      updateWork(work.id, { articleIds: [...work.articleIds, ...selectedExistingArticleIds] });
      
      // Also update the articles to include this workId
      selectedExistingArticleIds.forEach(articleId => {
        const article = articles.find(a => a.id === articleId);
        if (article && !article.workIds.includes(work.id)) {
          updateArticle(articleId, { workIds: [...article.workIds, work.id] });
        }
      });
      
      setIsAddExistingModalOpen(false);
      setSelectedExistingArticleIds([]);
    }
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-neutral-50">
      <div className="p-4 md:p-6 border-b border-neutral-200 bg-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0 sticky top-0 z-10">
        <div className="flex items-center gap-2 md:gap-4 w-full sm:w-auto">
          <button 
            onClick={() => navigate('/works')}
            className="p-1.5 md:p-2 -ml-1.5 md:-ml-2 hover:bg-neutral-100 rounded-full text-neutral-500 transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl md:text-2xl font-bold text-neutral-900 truncate">{work.title}</h1>
            <p className="text-xs md:text-sm text-neutral-500 mt-0.5 md:mt-1">{workArticles.length} chapters</p>
          </div>
        </div>
        <div className="flex gap-2 self-end sm:self-auto">
          <button 
            onClick={() => setIsAddExistingModalOpen(true)}
            className="px-3 md:px-4 py-1.5 md:py-2 bg-white border border-neutral-200 text-neutral-700 rounded-md text-sm md:text-base font-medium hover:bg-neutral-50 transition-colors flex items-center gap-2"
          >
            <LinkIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Add Existing</span>
          </button>
          <button 
            onClick={handleCreateChapter}
            className="px-3 md:px-4 py-1.5 md:py-2 bg-primary text-white rounded-md text-sm md:text-base font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Chapter</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>
      </div>

      <div className="flex-1 p-4 md:p-6 overflow-y-auto max-w-4xl mx-auto w-full">
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mb-8">
          <h2 className="text-lg font-semibold text-neutral-800 mb-2">Description</h2>
          <textarea
            className="w-full p-3 border border-neutral-200 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent resize-none text-sm"
            rows={3}
            placeholder="Add a description for this work..."
            value={work.description}
            onChange={(e) => updateWork(work.id, { description: e.target.value })}
          />
        </div>

        <h2 className="text-xl font-bold text-neutral-800 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          Chapters
        </h2>

        {workArticles.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-neutral-200 border-dashed">
            <FileText className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
            <p className="text-neutral-500 font-medium">No chapters yet.</p>
            <div className="flex items-center justify-center gap-3 mt-4">
              <button 
                onClick={() => setIsAddExistingModalOpen(true)}
                className="px-4 py-2 bg-white border border-neutral-200 text-neutral-700 rounded-md font-medium hover:bg-neutral-50 transition-colors"
              >
                Add existing article
              </button>
              <button 
                onClick={handleCreateChapter}
                className="px-4 py-2 bg-primary text-white rounded-md font-medium hover:bg-primary/90 transition-colors"
              >
                Create new chapter
              </button>
            </div>
          </div>
        ) : (
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="chapters">
              {(provided) => (
                <div 
                  {...provided.droppableProps} 
                  ref={provided.innerRef}
                  className="space-y-3"
                >
                  {workArticles.map((article, index) => (
                    // @ts-expect-error - key is required by React but not in DraggableProps
                    <Draggable key={article.id} draggableId={article.id} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className={`flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 bg-white p-3 md:p-4 rounded-xl border ${snapshot.isDragging ? 'border-primary shadow-lg ring-1 ring-primary' : 'border-neutral-200 shadow-sm hover:shadow-md'} transition-all`}
                        >
                          <div className="flex items-center w-full sm:w-auto gap-2 sm:gap-0">
                            <div 
                              {...provided.dragHandleProps}
                              className="p-1 sm:p-2 -ml-1 sm:-ml-2 text-neutral-400 hover:text-neutral-600 cursor-grab active:cursor-grabbing shrink-0"
                            >
                              <GripVertical className="w-5 h-5" />
                            </div>
                            
                            <div className="flex-1 min-w-0 sm:hidden">
                              <h3 className="text-base font-bold text-neutral-900 truncate">{article.title}</h3>
                            </div>
                            
                            <div className="flex items-center gap-1 sm:hidden">
                              <button 
                                onClick={() => navigate(`/editor/${article.id}`)}
                                className="px-2 py-1 text-xs font-medium text-primary hover:bg-primary/10 rounded-md transition-colors"
                              >
                                Edit
                              </button>
                            </div>
                          </div>
                          
                          <div className="flex-1 min-w-0 w-full pl-7 sm:pl-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[10px] sm:text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                                Chapter {index + 1}
                              </span>
                              {article.eventIds.length > 0 && (
                                <span className="flex items-center gap-1 text-[10px] sm:text-xs text-blue-600 bg-blue-50 px-1.5 sm:px-2 py-0.5 rounded-full border border-blue-100">
                                  <Calendar className="w-3 h-3" />
                                  {article.eventIds.length} event(s)
                                </span>
                              )}
                            </div>
                            <h3 className="text-lg font-bold text-neutral-900 truncate hidden sm:block">{article.title}</h3>
                            <p className="text-xs sm:text-sm text-neutral-500 line-clamp-2 sm:line-clamp-1 mt-1">
                              {article.content.substring(0, 100) || 'Empty content...'}
                            </p>
                          </div>
                          
                          <div className="hidden sm:flex items-center gap-2 shrink-0">
                            <button 
                              onClick={() => navigate(`/editor/${article.id}`)}
                              className="px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/10 rounded-md transition-colors"
                            >
                              Edit
                            </button>
                            <button className="p-1.5 text-neutral-400 hover:text-neutral-600 rounded-md hover:bg-neutral-100">
                              <MoreVertical className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </div>

      {/* Add Existing Article Modal */}
      {isAddExistingModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Add Existing Articles</h2>
              <button 
                onClick={() => {
                  setIsAddExistingModalOpen(false);
                  setSelectedExistingArticleIds([]);
                }}
                className="p-2 -mr-2 text-neutral-400 hover:text-neutral-600 rounded-full hover:bg-neutral-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-neutral-700 mb-2">Select Articles</label>
              <SearchMultiSelect
                items={articles.filter(a => !work.articleIds.includes(a.id))}
                selectedIds={selectedExistingArticleIds}
                onChange={setSelectedExistingArticleIds}
                placeholder="Search articles..."
                getItemId={(a) => a.id}
                searchFilter={(a, query) => a.title.toLowerCase().includes(query.toLowerCase())}
                renderItem={(a) => <span className="font-medium text-neutral-900 truncate">{a.title}</span>}
                renderSelectedItem={(a) => <span className="font-medium text-neutral-800 truncate max-w-[150px]">{a.title}</span>}
              />
            </div>

            <div className="flex justify-end gap-2">
              <button 
                onClick={() => {
                  setIsAddExistingModalOpen(false);
                  setSelectedExistingArticleIds([]);
                }} 
                className="px-4 py-2 bg-neutral-200 hover:bg-neutral-300 rounded-md text-sm font-medium text-neutral-800 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddExistingArticles}
                disabled={selectedExistingArticleIds.length === 0}
                className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Selected
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
