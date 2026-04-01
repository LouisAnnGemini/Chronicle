import React, { useState, useRef } from 'react';
import { useStore, Character } from '@/src/store/useStore';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronDown, UserPlus, FileEdit, PlusCircle, Calendar, Menu, X, Trash2, Upload, Crop } from 'lucide-react';
import { format } from 'date-fns';
import { SearchMultiSelect } from '@/src/components/SearchMultiSelect';
import { cn } from '@/src/lib/utils';
import Cropper from 'react-easy-crop';

const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

async function getCroppedImg(
  imageSrc: string,
  pixelCrop: { x: number; y: number; width: number; height: number }
): Promise<string> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('No 2d context');
  }

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return canvas.toDataURL('image/jpeg', 0.9);
}

export default function CharacterHub() {
  const { characters, events, articles, addCharacter, addEvent, updateEvent, deleteEvent, updateCharacter, addArticle, setEventArticles } = useStore();
  const [selectedCharId, setSelectedCharId] = useState<string | null>(characters[0]?.id || null);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(characters.filter(c => !c.parentId).map(c => c.id)));
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCharParentId, setNewCharParentId] = useState<string | null>(null);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any | null>(null);
  const [eventToDelete, setEventToDelete] = useState<string | null>(null);
  
  const [isEditingCharacter, setIsEditingCharacter] = useState(false);
  const [editCharName, setEditCharName] = useState('');
  const [editCharAliases, setEditCharAliases] = useState('');
  const [editCharDescription, setEditCharDescription] = useState('');
  const [eventModalCharIds, setEventModalCharIds] = useState<string[]>([]);
  const [eventModalArticleIds, setEventModalArticleIds] = useState<string[]>([]);
  
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [avatarUrlInput, setAvatarUrlInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [cropError, setCropError] = useState<string | null>(null);

  const navigate = useNavigate();

  const mainCharacters = characters.filter(c => !c.parentId);
  
  const toggleNode = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedNodes(newExpanded);
  };

  const renderTree = (char: Character, level = 0) => {
    const isExpanded = expandedNodes.has(char.id);
    const children = characters.filter(c => c.parentId === char.id);
    const isSelected = selectedCharId === char.id;

    return (
      <div key={char.id} className="select-none">
        <div 
          className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors ${isSelected ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-neutral-100 text-neutral-700'}`}
          style={{ paddingLeft: `${level * 1 + 0.5}rem` }}
          onClick={() => {
            setSelectedCharId(char.id);
            setIsEditingCharacter(false);
          }}
        >
          <div className="w-4 h-4 flex items-center justify-center" onClick={(e) => children.length > 0 && toggleNode(char.id, e)}>
            {children.length > 0 ? (isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />) : <span className="w-4 h-4" />}
          </div>
          <img src={char.avatars[0] || 'https://via.placeholder.com/24'} alt={char.name} className="w-5 h-5 rounded-full object-cover" />
          <span className="truncate text-sm">{char.name}</span>
        </div>
        {isExpanded && children.map(child => renderTree(child, level + 1))}
      </div>
    );
  };

  const selectedChar = characters.find(c => c.id === selectedCharId);
  
  // Get timeline items (events only)
  const timelineItems = selectedChar ? [
    ...events.filter(e => e.characterIds.includes(selectedChar.id)).map(e => ({ type: 'event' as const, data: e, date: new Date(e.date) })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime()) : [];

  return (
    <div className="flex h-full relative">
      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar Tree */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 border-r border-neutral-200 bg-white flex flex-col transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0",
        isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-4 border-b border-neutral-200 flex justify-between items-center">
          <h2 className="font-semibold text-neutral-800">Characters</h2>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => { setNewCharParentId(null); setIsAddModalOpen(true); }}
              className="p-1 hover:bg-neutral-100 rounded text-neutral-500" 
              title="Add Character"
            >
              <UserPlus className="w-4 h-4" />
            </button>
            <button 
              className="p-1 hover:bg-neutral-100 rounded text-neutral-500 md:hidden" 
              onClick={() => setIsMobileSidebarOpen(false)}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {mainCharacters.map(char => renderTree(char))}
        </div>
      </div>

      {/* Main Profile Area */}
      <div className="flex-1 bg-neutral-50 overflow-y-auto w-full">
        {/* Mobile Header for Sidebar Toggle */}
        <div className="md:hidden p-4 border-b border-neutral-200 bg-white flex items-center gap-3 sticky top-0 z-10">
          <button 
            onClick={() => setIsMobileSidebarOpen(true)}
            className="p-2 -ml-2 hover:bg-neutral-100 rounded-md text-neutral-600"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="font-semibold text-neutral-800 truncate">
            {selectedChar ? selectedChar.name : 'Select Character'}
          </h1>
        </div>

        {selectedChar ? (
          <div className="max-w-4xl mx-auto p-4 md:p-8">
            {/* Profile Header */}
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-4 md:p-6 mb-8 flex flex-col md:flex-row gap-4 md:gap-6 items-start">
              <div className="relative group shrink-0 mx-auto md:mx-0">
                <img 
                  src={selectedChar.avatars[0] || 'https://via.placeholder.com/120'} 
                  alt={selectedChar.name} 
                  className="w-24 h-24 md:w-32 md:h-32 rounded-xl object-cover border-4 border-white shadow-sm"
                />
                <button 
                  onClick={() => {
                    setAvatarUrlInput(selectedChar.avatars[0] || '');
                    setIsAvatarModalOpen(true);
                  }}
                  className="absolute inset-0 bg-black/40 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-xl transition-opacity"
                >
                  Change
                </button>
              </div>
              {isEditingCharacter ? (
                <div className="flex-1 w-full">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">Name</label>
                      <input
                        value={editCharName}
                        onChange={(e) => setEditCharName(e.target.value)}
                        className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">Aliases (comma separated)</label>
                      <input
                        value={editCharAliases}
                        onChange={(e) => setEditCharAliases(e.target.value)}
                        className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">Description</label>
                      <textarea
                        value={editCharDescription}
                        onChange={(e) => setEditCharDescription(e.target.value)}
                        className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                        rows={4}
                      />
                    </div>
                    <div className="flex justify-end gap-2 mt-4">
                      <button 
                        onClick={() => setIsEditingCharacter(false)} 
                        className="px-4 py-2 bg-neutral-200 hover:bg-neutral-300 rounded-md text-sm font-medium text-neutral-800 transition-colors"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={() => {
                          if (editCharName.trim()) {
                            updateCharacter(selectedChar.id, {
                              name: editCharName.trim(),
                              aliases: editCharAliases.split(',').map(s => s.trim()).filter(Boolean),
                              description: editCharDescription.trim()
                            });
                            setIsEditingCharacter(false);
                          }
                        }} 
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h1 className="text-3xl font-bold text-neutral-900 mb-2">{selectedChar.name}</h1>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {selectedChar.aliases.map(alias => (
                          <span key={alias} className="px-2 py-1 bg-neutral-100 text-neutral-600 text-xs rounded-md font-medium">
                            {alias}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!selectedChar.parentId && (
                        <button 
                          onClick={() => { setNewCharParentId(selectedChar.id); setIsAddModalOpen(true); }}
                          className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-primary bg-primary/10 hover:bg-primary/20 rounded-md transition-colors"
                        >
                          <PlusCircle className="w-4 h-4" />
                          Add Avatar
                        </button>
                      )}
                      <button 
                        onClick={() => {
                          setEditCharName(selectedChar.name);
                          setEditCharAliases(selectedChar.aliases.join(', '));
                          setEditCharDescription(selectedChar.description);
                          setIsEditingCharacter(true);
                        }}
                        className="p-2 text-neutral-400 hover:text-primary hover:bg-primary/10 rounded-md transition-colors"
                      >
                        <FileEdit className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="prose prose-sm max-w-none text-neutral-600">
                    <p>{selectedChar.description || 'No description provided.'}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Timeline */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-neutral-800 flex items-center gap-2">
                  Timeline
                </h3>
                <button 
                  onClick={() => {
                    setEditingEvent(null);
                    if (selectedChar) {
                      setEventModalCharIds([selectedChar.id]);
                    } else {
                      setEventModalCharIds([]);
                    }
                    setEventModalArticleIds([]);
                    setIsEventModalOpen(true);
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-primary bg-primary/10 hover:bg-primary/20 rounded-md transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  Add Event
                </button>
              </div>
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-neutral-200 before:to-transparent">
                {timelineItems.length === 0 ? (
                  <p className="text-center text-neutral-500 py-8">No events yet.</p>
                ) : (
                  timelineItems.map((item, idx) => {
                    const eventArticles = articles.filter(a => a.eventIds.includes(item.data.id));
                    return (
                    <div key={`${item.type}-${item.data.id}-${idx}`} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-neutral-100 text-neutral-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-neutral-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-primary uppercase tracking-wider">{item.type}</span>
                            <time className="text-xs text-neutral-500">{format(item.date, 'MMM d, yyyy')}</time>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => {
                                setEditingEvent(item.data);
                                setEventModalCharIds(item.data.characterIds);
                                setEventModalArticleIds(articles.filter(a => a.eventIds.includes(item.data.id)).map(a => a.id));
                                setIsEventModalOpen(true);
                              }}
                              className="p-1 text-neutral-400 hover:text-primary rounded"
                              title="Edit Event"
                            >
                              <FileEdit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEventToDelete(item.data.id)}
                              className="p-1 text-neutral-400 hover:text-red-500 rounded"
                              title="Delete Event"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <h4 className="text-base font-bold text-neutral-900 mb-1">{item.data.title}</h4>
                        <p className="text-sm text-neutral-600 line-clamp-2">{(item.data as any).description}</p>
                        
                        {eventArticles.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-neutral-100 space-y-2">
                            <h5 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Associated Articles</h5>
                            {eventArticles.map(article => (
                              <button
                                key={article.id}
                                onClick={() => navigate(`/editor/${article.id}`)}
                                className="w-full text-left p-2 rounded border border-neutral-200 hover:border-primary hover:bg-primary/5 transition-colors group/article"
                              >
                                <div className="text-sm font-medium text-neutral-900 group-hover/article:text-primary transition-colors">{article.title}</div>
                                <div className="text-xs text-neutral-500 mt-0.5 line-clamp-1">{article.content || 'No content...'}</div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )})
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-neutral-500">
            Select a character to view their profile
          </div>
        )}
      </div>

      {/* Add Character/Avatar Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">
                {newCharParentId ? 'Add Avatar' : 'Add Character'}
              </h2>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 -mr-2 text-neutral-400 hover:text-neutral-600 rounded-full hover:bg-neutral-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const name = formData.get('name') as string;
              const description = formData.get('description') as string;
              const aliasesStr = formData.get('aliases') as string;
              const aliases = aliasesStr ? aliasesStr.split(',').map(s => s.trim()).filter(Boolean) : [];
              
              if (name) {
                addCharacter({
                  name,
                  description,
                  aliases,
                  avatars: [`https://picsum.photos/seed/${name.replace(/\s+/g, '')}/200/200`],
                  parentId: newCharParentId,
                });
                setIsAddModalOpen(false);
                if (newCharParentId) {
                  setExpandedNodes(prev => new Set(prev).add(newCharParentId));
                }
              }
            }}>
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Name</label>
                  <input 
                    name="name" 
                    required 
                    className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent" 
                    placeholder={newCharParentId ? "Avatar name (e.g. Cyberpunk)" : "Character name"} 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Aliases (comma separated)</label>
                  <input 
                    name="aliases" 
                    className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent" 
                    placeholder="e.g. Al, The Hacker" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Description</label>
                  <textarea 
                    name="description" 
                    className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent resize-none" 
                    rows={3} 
                    placeholder="Brief description..." 
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 bg-neutral-200 hover:bg-neutral-300 rounded-md text-sm font-medium text-neutral-800 transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
                  {newCharParentId ? 'Add Avatar' : 'Add Character'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Add/Edit Event Modal */}
      {isEventModalOpen && selectedChar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">
                {editingEvent ? 'Edit Event' : 'Add Event'}
              </h2>
              <button 
                onClick={() => setIsEventModalOpen(false)}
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
              const date = formData.get('date') as string;
              
              if (title && date) {
                let eventId = editingEvent?.id;
                if (editingEvent) {
                  updateEvent(editingEvent.id, {
                    title,
                    description,
                    date: new Date(date).toISOString(),
                    characterIds: eventModalCharIds,
                  });
                } else {
                  eventId = addEvent({
                    title,
                    description,
                    date: new Date(date).toISOString(),
                    characterIds: eventModalCharIds,
                  });
                }
                
                if (eventId) {
                  setEventArticles(eventId, eventModalArticleIds);
                }
                setIsEventModalOpen(false);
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
                    defaultValue={editingEvent ? format(new Date(editingEvent.date), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd')}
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
                    placeholder="Brief description..." 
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
                <button type="button" onClick={() => setIsEventModalOpen(false)} className="px-4 py-2 bg-neutral-200 hover:bg-neutral-300 rounded-md text-sm font-medium text-neutral-800 transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
                  {editingEvent ? 'Save Changes' : 'Add Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Avatar Upload Modal */}
      {isAvatarModalOpen && selectedChar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{imageToCrop ? 'Crop Avatar' : 'Change Avatar'}</h2>
              <button 
                onClick={() => {
                  setIsAvatarModalOpen(false);
                  setImageToCrop(null);
                  setCropError(null);
                }}
                className="p-2 -mr-2 text-neutral-400 hover:text-neutral-600 rounded-full hover:bg-neutral-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {imageToCrop ? (
              <div className="space-y-4">
                <div className="relative w-full h-64 bg-neutral-100 rounded-md overflow-hidden">
                  <Cropper
                    image={imageToCrop}
                    crop={crop}
                    zoom={zoom}
                    aspect={1}
                    onCropChange={setCrop}
                    onCropComplete={(_, croppedAreaPixels) => setCroppedAreaPixels(croppedAreaPixels)}
                    onZoomChange={setZoom}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-neutral-500">Zoom</span>
                  <input
                    type="range"
                    value={zoom}
                    min={1}
                    max={3}
                    step={0.1}
                    aria-labelledby="Zoom"
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                {cropError && <p className="text-sm text-red-500">{cropError}</p>}
                <div className="flex justify-end gap-2 mt-4">
                  <button 
                    onClick={() => {
                      setImageToCrop(null);
                      setCropError(null);
                    }} 
                    className="px-4 py-2 bg-neutral-200 hover:bg-neutral-300 rounded-md text-sm font-medium text-neutral-800 transition-colors"
                  >
                    Back
                  </button>
                  <button 
                    onClick={async () => {
                      try {
                        setCropError(null);
                        const croppedImage = await getCroppedImg(imageToCrop, croppedAreaPixels);
                        updateCharacter(selectedChar.id, {
                          avatars: [croppedImage, ...selectedChar.avatars.filter(a => a !== croppedImage)]
                        });
                        setIsAvatarModalOpen(false);
                        setImageToCrop(null);
                      } catch (e) {
                        console.error(e);
                        setCropError("Failed to crop image. If using a URL, the server might not allow CORS.");
                      }
                    }} 
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
                  >
                    Save Crop
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Upload Image</label>
                    <input 
                      type="file" 
                      accept="image/*"
                      ref={fileInputRef}
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            const base64String = reader.result as string;
                            setImageToCrop(base64String);
                            setZoom(1);
                            setCrop({ x: 0, y: 0 });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full px-4 py-2 border-2 border-dashed border-neutral-300 rounded-md text-sm font-medium text-neutral-600 hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      Choose File
                    </button>
                  </div>
                  
                  <div className="relative flex items-center py-2">
                    <div className="flex-grow border-t border-neutral-200"></div>
                    <span className="flex-shrink-0 mx-4 text-neutral-400 text-xs uppercase">Or</span>
                    <div className="flex-grow border-t border-neutral-200"></div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Image URL</label>
                    <div className="flex gap-2">
                      <input 
                        value={avatarUrlInput}
                        onChange={(e) => setAvatarUrlInput(e.target.value)}
                        className="flex-1 p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent" 
                        placeholder="https://example.com/image.jpg" 
                      />
                      <button
                        onClick={() => {
                          if (avatarUrlInput.trim()) {
                            setImageToCrop(avatarUrlInput.trim());
                            setZoom(1);
                            setCrop({ x: 0, y: 0 });
                          }
                        }}
                        className="px-3 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-md text-sm font-medium transition-colors flex items-center gap-1"
                        title="Crop Image from URL"
                      >
                        <Crop className="w-4 h-4" />
                        Crop
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end gap-2">
                  <button 
                    onClick={() => setIsAvatarModalOpen(false)} 
                    className="px-4 py-2 bg-neutral-200 hover:bg-neutral-300 rounded-md text-sm font-medium text-neutral-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      if (avatarUrlInput.trim()) {
                        updateCharacter(selectedChar.id, {
                          avatars: [avatarUrlInput.trim(), ...selectedChar.avatars.filter(a => a !== avatarUrlInput.trim())]
                        });
                        setIsAvatarModalOpen(false);
                      }
                    }} 
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
                  >
                    Save URL Directly
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Delete Event Confirmation Modal */}
      {eventToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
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
