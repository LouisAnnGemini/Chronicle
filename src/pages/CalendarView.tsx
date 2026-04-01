import React, { useState } from 'react';
import { useStore } from '@/src/store/useStore';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, PenSquare, Filter, X, Pencil, Trash2, ChevronDown, Users, Search, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SearchMultiSelect } from '@/src/components/SearchMultiSelect';
import { cn } from '@/src/lib/utils';

export default function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedCharacterIds, setSelectedCharacterIds] = useState<string[]>([]);
  const [characterSearchQuery, setCharacterSearchQuery] = useState('');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [newEventDate, setNewEventDate] = useState<Date | null>(null);
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventToDelete, setEventToDelete] = useState<string | null>(null);
  const [dragOverDay, setDragOverDay] = useState<string | null>(null);
  const [eventModalCharIds, setEventModalCharIds] = useState<string[]>([]);
  const [eventModalArticleIds, setEventModalArticleIds] = useState<string[]>([]);
  
  const { events, characters, articles, addEvent, updateEvent, deleteEvent, addArticle, setEventArticles } = useStore();
  const navigate = useNavigate();

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = monthStart; // We can adjust to start on Sunday if needed
  const endDate = monthEnd;
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const filteredEvents = events.filter(e => 
    selectedCharacterIds.length > 0 ? e.characterIds.some(id => selectedCharacterIds.includes(id)) : true
  );

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  const handleDayClick = (day: Date) => {
    setNewEventDate(day);
    setEditingEventId(null);
    setEventModalCharIds(selectedCharacterIds);
    setEventModalArticleIds([]);
    setIsEventModalOpen(true);
  };

  const handleCreateArticleFromEvent = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (!event) return;
    
    const articleId = addArticle({
      title: format(new Date(event.date), 'yyyy-MM-dd') + ' - ' + event.title,
      content: '',
      eventIds: [eventId],
      workIds: [],
      createdAt: new Date().toISOString(),
    });
    
    navigate(`/editor/${articleId}`);
  };

  const handleDragStart = (e: React.DragEvent, eventId: string) => {
    e.dataTransfer.setData('text/plain', eventId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (day: Date) => {
    setDragOverDay(day.toISOString());
  };

  const handleDragLeave = () => {
    setDragOverDay(null);
  };

  const handleDrop = (e: React.DragEvent, targetDate: Date) => {
    e.preventDefault();
    setDragOverDay(null);
    const eventId = e.dataTransfer.getData('text/plain');
    if (eventId) {
      const event = events.find(ev => ev.id === eventId);
      if (event) {
        const originalDate = new Date(event.date);
        const newDate = new Date(targetDate);
        newDate.setHours(originalDate.getHours(), originalDate.getMinutes(), originalDate.getSeconds());
        updateEvent(eventId, { date: newDate.toISOString() });
      }
    }
  };

  return (
    <div className="flex h-full relative">
      {/* Main Calendar Area */}
      <div className="flex-1 flex flex-col bg-neutral-50 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 md:p-6 border-b border-neutral-200 bg-white gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <h1 className="text-xl md:text-2xl font-bold text-neutral-800 min-w-[150px]">{format(currentDate, 'MMMM yyyy')}</h1>
            
            {/* Character Filter Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-full text-sm hover:bg-neutral-100 transition-colors"
              >
                {selectedCharacterIds.length === 0 ? (
                  <>
                    <div className="w-5 h-5 rounded-full bg-neutral-200 flex items-center justify-center">
                      <Users className="w-3 h-3 text-neutral-600" />
                    </div>
                    <span className="font-medium text-neutral-700">All Characters</span>
                  </>
                ) : selectedCharacterIds.length === 1 ? (
                  <>
                    <img
                      src={characters.find(c => c.id === selectedCharacterIds[0])?.avatars[0] || 'https://via.placeholder.com/32'}
                      alt=""
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span className="max-w-[100px] truncate font-medium">{characters.find(c => c.id === selectedCharacterIds[0])?.name}</span>
                  </>
                ) : (
                  <>
                    <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                      {selectedCharacterIds.length}
                    </div>
                    <span className="font-medium text-neutral-700">{selectedCharacterIds.length} Selected</span>
                  </>
                )}
                <ChevronDown className="w-4 h-4 text-neutral-400" />
              </button>

              {isFilterDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsFilterDropdownOpen(false)} />
                  <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-neutral-200 rounded-lg shadow-lg z-20 flex flex-col">
                    <div className="p-2 border-b border-neutral-100">
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-neutral-400" />
                        <input 
                          type="text"
                          placeholder="Search characters..."
                          value={characterSearchQuery}
                          onChange={(e) => setCharacterSearchQuery(e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 text-sm bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50"
                        />
                      </div>
                    </div>
                    <div className="max-h-64 overflow-y-auto py-1">
                      <button
                        onClick={() => setSelectedCharacterIds([])}
                        className={`w-full flex items-center gap-3 px-4 py-2 text-sm hover:bg-neutral-50 transition-colors ${selectedCharacterIds.length === 0 ? 'bg-primary/5 text-primary font-medium' : 'text-neutral-700'}`}
                      >
                        <div className="w-6 h-6 rounded-full bg-neutral-100 flex items-center justify-center">
                          <Users className="w-4 h-4 text-neutral-500" />
                        </div>
                        All Characters
                        {selectedCharacterIds.length === 0 && <Check className="w-4 h-4 ml-auto text-primary" />}
                      </button>
                      {characters.filter(c => c.name.toLowerCase().includes(characterSearchQuery.toLowerCase())).map(character => {
                        const isSelected = selectedCharacterIds.includes(character.id);
                        return (
                          <button
                            key={character.id}
                            onClick={() => {
                              setSelectedCharacterIds(prev => 
                                prev.includes(character.id) 
                                  ? prev.filter(id => id !== character.id)
                                  : [...prev, character.id]
                              );
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-2 text-sm hover:bg-neutral-50 transition-colors ${isSelected ? 'bg-primary/5 text-primary font-medium' : 'text-neutral-700'}`}
                          >
                            <img
                              src={character.avatars[0] || `https://via.placeholder.com/32`}
                              alt={character.name}
                              className="w-6 h-6 rounded-full object-cover"
                            />
                            <span className="truncate">{character.name}</span>
                            {isSelected && <Check className="w-4 h-4 ml-auto text-primary" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 md:gap-2 self-end sm:self-auto">
            <button onClick={handlePrevMonth} className="p-1.5 md:p-2 hover:bg-neutral-100 rounded-full"><ChevronLeft className="w-5 h-5" /></button>
            <button onClick={() => setCurrentDate(new Date())} className="px-2 md:px-4 py-1.5 md:py-2 text-xs md:text-sm font-medium hover:bg-neutral-100 rounded-md">Today</button>
            <button onClick={handleNextMonth} className="p-1.5 md:p-2 hover:bg-neutral-100 rounded-full"><ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>

        <div className="flex-1 p-2 md:p-6 overflow-auto">
          <div className="grid grid-cols-7 gap-px bg-neutral-200 rounded-lg overflow-hidden border border-neutral-200">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="bg-neutral-100 py-1 md:py-2 text-center text-[10px] md:text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                <span className="md:hidden">{day.charAt(0)}</span>
                <span className="hidden md:inline">{day}</span>
              </div>
            ))}
            
            {/* Pad start of month */}
            {Array.from({ length: monthStart.getDay() }).map((_, i) => (
              <div key={`pad-${i}`} className="bg-white min-h-[80px] md:min-h-[120px] opacity-50"></div>
            ))}

            {days.map(day => {
              const dayEvents = filteredEvents.filter(e => isSameDay(new Date(e.date), day));
              const isToday = isSameDay(day, new Date());
              
              return (
                <div 
                  key={day.toISOString()} 
                  className={`bg-white min-h-[80px] md:min-h-[120px] p-1 md:p-2 hover:bg-neutral-50 transition-colors group relative cursor-pointer ${!isSameMonth(day, currentDate) ? 'opacity-50' : ''} ${dragOverDay === day.toISOString() ? 'ring-2 ring-primary ring-inset bg-primary/5' : ''}`}
                  onClick={() => handleDayClick(day)}
                  onDragOver={handleDragOver}
                  onDragEnter={() => handleDragEnter(day)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, day)}
                >
                  <div className={`text-xs md:text-sm font-medium w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded-full mb-1 ${isToday ? 'bg-primary text-white' : 'text-neutral-700'}`}>
                    {format(day, 'd')}
                  </div>
                  
                  <div className="space-y-1">
                    {dayEvents.map(event => (
                      <div 
                        key={event.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, event.id)}
                        onClick={(e) => { e.stopPropagation(); setSelectedEventId(event.id); }}
                        className="text-[10px] md:text-xs p-1 md:p-1.5 rounded bg-blue-50 text-blue-700 border border-blue-100 truncate cursor-pointer hover:bg-blue-100 active:cursor-grabbing"
                      >
                        {event.title}
                      </div>
                    ))}
                  </div>

                  <button 
                    className="absolute top-1 right-1 md:top-2 md:right-2 p-1 opacity-0 group-hover:opacity-100 hover:bg-neutral-200 rounded text-neutral-500 transition-opacity hidden md:block"
                    onClick={(e) => { e.stopPropagation(); handleDayClick(day); }}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
            
            {/* Pad end of month */}
            {Array.from({ length: 6 - monthEnd.getDay() }).map((_, i) => (
              <div key={`pad-end-${i}`} className="bg-white min-h-[80px] md:min-h-[120px] opacity-50"></div>
            ))}
          </div>
        </div>
      </div>

      {/* Event Details Sidebar */}
      {selectedEventId && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setSelectedEventId(null)}
          />
          <div className="fixed inset-y-0 right-0 z-50 w-full md:w-80 border-l border-neutral-200 bg-white p-6 overflow-y-auto shadow-xl md:relative md:z-10">
          {(() => {
            const event = events.find(e => e.id === selectedEventId);
            if (!event) return null;
            const eventChars = characters.filter(c => event.characterIds.includes(c.id));
            
            return (
              <div>
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-neutral-900 pr-2">{event.title}</h3>
                  <div className="flex items-center gap-1 shrink-0">
                    <button 
                      onClick={() => { 
                        setEditingEventId(event.id); 
                        setEventModalCharIds(event.characterIds);
                        setEventModalArticleIds(articles.filter(a => a.eventIds.includes(event.id)).map(a => a.id));
                        setIsEventModalOpen(true); 
                      }} 
                      className="p-1.5 text-neutral-400 hover:text-primary hover:bg-primary/10 rounded-md transition-colors"
                      title="Edit Event"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setEventToDelete(event.id)} 
                      className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                      title="Delete Event"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => setSelectedEventId(null)} className="p-1.5 text-neutral-400 hover:text-neutral-600 rounded-md transition-colors ml-1">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-neutral-500 mb-6">{format(new Date(event.date), 'PPP')}</p>
                
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-neutral-700 mb-2">Characters</h4>
                  <div className="flex flex-wrap gap-2">
                    {eventChars.map(char => (
                      <div key={char.id} className="flex items-center gap-2 bg-neutral-100 px-2 py-1 rounded-full text-xs">
                        <img src={char.avatars[0] || 'https://via.placeholder.com/24'} alt={char.name} className="w-5 h-5 rounded-full object-cover" />
                        {char.name}
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-neutral-700 mb-2">Description</h4>
                  <p className="text-sm text-neutral-600 whitespace-pre-wrap">{event.description}</p>
                </div>

                {(() => {
                  const eventArticles = articles.filter(a => a.eventIds.includes(event.id));
                  if (eventArticles.length === 0) return null;
                  return (
                    <div className="mb-6">
                      <h4 className="text-sm font-semibold text-neutral-700 mb-2">Associated Articles</h4>
                      <div className="space-y-2">
                        {eventArticles.map(article => (
                          <button
                            key={article.id}
                            onClick={() => navigate(`/editor/${article.id}`)}
                            className="w-full text-left p-3 rounded-lg border border-neutral-200 hover:border-primary hover:bg-primary/5 transition-colors group"
                          >
                            <div className="font-medium text-neutral-900 group-hover:text-primary transition-colors">{article.title}</div>
                            <div className="text-xs text-neutral-500 mt-1 line-clamp-1">{article.content || 'No content...'}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                <button 
                  onClick={() => handleCreateArticleFromEvent(event.id)}
                  className="w-full flex items-center justify-center gap-2 bg-primary text-white py-2 px-4 rounded-md hover:bg-primary/90 transition-colors"
                >
                  <PenSquare className="w-4 h-4" />
                  Write Article from Event
                </button>
              </div>
            );
          })()}
        </div>
        </>
      )}

      {/* Create/Edit Event Modal */}
      {isEventModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-5 md:p-6 w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto">
            {(() => {
              const editingEvent = editingEventId ? events.find(e => e.id === editingEventId) : null;
              const displayDate = editingEvent ? new Date(editingEvent.date) : newEventDate;
              
              return (
                <>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">
                      {editingEvent ? 'Edit Event' : 'Create Event'}
                    </h2>
                    <button 
                      onClick={() => { setIsEventModalOpen(false); setEditingEventId(null); }}
                      className="p-2 -mr-2 text-neutral-400 hover:text-neutral-600 rounded-full hover:bg-neutral-100"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const title = formData.get('title') as string;
                    const description = formData.get('description') as string;
                    const dateStr = formData.get('date') as string;
                    
                    const selectedChars = eventModalCharIds;
                    const selectedArticles = eventModalArticleIds;

                    if (title && dateStr) {
                      const eventDate = new Date(dateStr + 'T12:00:00').toISOString();
                      
                      let newEventId = editingEvent?.id;
                      if (editingEvent) {
                        updateEvent(editingEvent.id, {
                          title,
                          description,
                          date: eventDate,
                          characterIds: selectedChars,
                        });
                      } else {
                        newEventId = addEvent({
                          title,
                          description,
                          date: eventDate,
                          characterIds: selectedChars,
                        });
                      }
                      
                      if (newEventId) {
                        setEventArticles(newEventId, selectedArticles);
                      }
                      
                      setIsEventModalOpen(false);
                      setEditingEventId(null);
                    }
                  }}>
                    <div className="space-y-4 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">Title</label>
                        <input 
                          name="title" 
                          required 
                          defaultValue={editingEvent?.title || ''}
                          className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent" 
                          placeholder="Event title" 
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">Date</label>
                        <input 
                          type="date"
                          name="date" 
                          required 
                          defaultValue={displayDate ? format(displayDate, 'yyyy-MM-dd') : ''}
                          className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent" 
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">Description</label>
                        <textarea 
                          name="description" 
                          defaultValue={editingEvent?.description || ''}
                          className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent resize-none" 
                          rows={3} 
                          placeholder="What happens?" 
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-2">Characters Involved</label>
                        <SearchMultiSelect
                          items={characters}
                          selectedIds={eventModalCharIds}
                          onChange={setEventModalCharIds}
                          placeholder="Search characters by name or alias..."
                          getItemId={(c) => c.id}
                          searchFilter={(c, query) => {
                            const q = query.toLowerCase();
                            return c.name.toLowerCase().includes(q) || c.aliases.some(a => a.toLowerCase().includes(q));
                          }}
                          renderItem={(c) => (
                            <>
                              <img src={c.avatars[0] || 'https://via.placeholder.com/24'} alt={c.name} className="w-5 h-5 rounded-full object-cover" />
                              <span className="font-medium text-neutral-900">{c.name}</span>
                              {c.aliases.length > 0 && <span className="text-neutral-400 text-xs truncate">({c.aliases.join(', ')})</span>}
                            </>
                          )}
                          renderSelectedItem={(c) => (
                            <>
                              <img src={c.avatars[0] || 'https://via.placeholder.com/24'} alt={c.name} className="w-4 h-4 rounded-full object-cover" />
                              <span className="font-medium text-neutral-800">{c.name}</span>
                            </>
                          )}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-2">Associated Articles</label>
                        <SearchMultiSelect
                          items={articles}
                          selectedIds={eventModalArticleIds}
                          onChange={setEventModalArticleIds}
                          placeholder="Search articles..."
                          getItemId={(a) => a.id}
                          searchFilter={(a, query) => a.title.toLowerCase().includes(query.toLowerCase())}
                          renderItem={(a) => <span className="font-medium text-neutral-900 truncate">{a.title}</span>}
                          renderSelectedItem={(a) => <span className="font-medium text-neutral-800 truncate max-w-[150px]">{a.title}</span>}
                          onCreateNew={(query) => {
                            const newArticleId = addArticle({
                              title: query,
                              content: '',
                              eventIds: [],
                              workIds: [],
                              createdAt: new Date().toISOString(),
                            });
                            setEventModalArticleIds(prev => [...prev, newArticleId]);
                          }}
                          createNewText={(query) => `Create article "${query}"`}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => { setIsEventModalOpen(false); setEditingEventId(null); }} className="px-4 py-2 bg-neutral-200 hover:bg-neutral-300 rounded-md text-sm font-medium text-neutral-800 transition-colors">Cancel</button>
                      <button type="submit" className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90">{editingEvent ? 'Save Changes' : 'Save Event'}</button>
                    </div>
                  </form>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {eventToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-xl font-bold mb-4">Delete Event</h2>
            <p className="text-neutral-600 mb-6">Are you sure you want to delete this event? This action cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button 
                onClick={() => setEventToDelete(null)} 
                className="px-4 py-2 bg-neutral-200 hover:bg-neutral-300 rounded-md text-sm font-medium text-neutral-800 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  deleteEvent(eventToDelete);
                  setEventToDelete(null);
                  if (selectedEventId === eventToDelete) {
                    setSelectedEventId(null);
                  }
                }} 
                className="px-4 py-2 bg-red-500 text-white rounded-md text-sm font-medium hover:bg-red-600"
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
