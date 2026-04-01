import React, { useState } from 'react';
import { useStore, Tag, StatusOption, CompletionStatusOption } from '@/src/store/useStore';
import { Plus, Edit2, Trash2, Check, X } from 'lucide-react';

export default function Settings() {
  const { 
    tags, addTag, updateTag, deleteTag,
    statusOptions, addStatusOption, updateStatusOption, deleteStatusOption,
    completionStatusOptions, addCompletionStatusOption, updateCompletionStatusOption, deleteCompletionStatusOption
  } = useStore();

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-12">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900 mb-2">Settings</h1>
        <p className="text-neutral-600">Manage your workspace metadata and options.</p>
      </div>

      <div className="space-y-8">
        <OptionManager 
          title="Tags" 
          description="Used to categorize your works."
          items={tags}
          onAdd={addTag}
          onUpdate={updateTag}
          onDelete={deleteTag}
        />

        <OptionManager 
          title="Status Options" 
          description="Used to track the current state of a work."
          items={statusOptions}
          onAdd={addStatusOption}
          onUpdate={updateStatusOption}
          onDelete={deleteStatusOption}
        />

        <OptionManager 
          title="Completion Status Options" 
          description="Used to track if a work is finished, ongoing, etc."
          items={completionStatusOptions}
          onAdd={addCompletionStatusOption}
          onUpdate={updateCompletionStatusOption}
          onDelete={deleteCompletionStatusOption}
        />
      </div>
    </div>
  );
}

interface OptionManagerProps {
  title: string;
  description: string;
  items: Array<{ id: string; name: string; color: string }>;
  onAdd: (item: { name: string; color: string }) => void;
  onUpdate: (id: string, item: { name: string; color: string }) => void;
  onDelete: (id: string) => void;
}

function OptionManager({ title, description, items, onAdd, onUpdate, onDelete }: OptionManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('#3b82f6');
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');

  const handleAdd = () => {
    if (newName.trim()) {
      onAdd({ name: newName.trim(), color: newColor });
      setNewName('');
      setNewColor('#3b82f6');
      setIsAdding(false);
    }
  };

  const handleUpdate = (id: string) => {
    if (editName.trim()) {
      onUpdate(id, { name: editName.trim(), color: editColor });
      setEditingId(null);
    }
  };

  return (
    <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
      <div className="p-4 md:p-6 border-b border-neutral-200 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-neutral-800">{title}</h2>
          <p className="text-sm text-neutral-500">{description}</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-primary bg-primary/10 hover:bg-primary/20 rounded-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add New
        </button>
      </div>

      <div className="p-4 md:p-6 space-y-3">
        {isAdding && (
          <div className="flex items-center gap-3 p-3 bg-neutral-50 border border-neutral-200 rounded-lg">
            <input 
              type="color" 
              value={newColor} 
              onChange={(e) => setNewColor(e.target.value)}
              className="w-8 h-8 rounded cursor-pointer border-0 p-0"
            />
            <input 
              type="text" 
              value={newName} 
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Name..."
              className="flex-1 p-1.5 border border-neutral-300 rounded focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
              autoFocus
            />
            <div className="flex items-center gap-1">
              <button onClick={handleAdd} className="p-1.5 text-green-600 hover:bg-green-100 rounded">
                <Check className="w-4 h-4" />
              </button>
              <button onClick={() => setIsAdding(false)} className="p-1.5 text-neutral-400 hover:bg-neutral-200 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {items.length === 0 && !isAdding && (
          <p className="text-neutral-500 text-sm italic">No items found.</p>
        )}

        {items.map(item => (
          <div key={item.id} className="flex items-center justify-between p-3 border border-neutral-100 rounded-lg hover:bg-neutral-50 transition-colors group">
            {editingId === item.id ? (
              <div className="flex items-center gap-3 w-full">
                <input 
                  type="color" 
                  value={editColor} 
                  onChange={(e) => setEditColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                />
                <input 
                  type="text" 
                  value={editName} 
                  onChange={(e) => setEditName(e.target.value)}
                  className="flex-1 p-1.5 border border-neutral-300 rounded focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                  autoFocus
                />
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => handleUpdate(item.id)} className="p-1.5 text-green-600 hover:bg-green-100 rounded">
                    <Check className="w-4 h-4" />
                  </button>
                  <button onClick={() => setEditingId(null)} className="p-1.5 text-neutral-400 hover:bg-neutral-200 rounded">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="font-medium text-neutral-800">{item.name}</span>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => {
                      setEditingId(item.id);
                      setEditName(item.name);
                      setEditColor(item.color);
                    }}
                    className="p-1.5 text-neutral-400 hover:text-primary hover:bg-primary/10 rounded"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this option? It will be removed from all associated works.')) {
                        onDelete(item.id);
                      }
                    }}
                    className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
