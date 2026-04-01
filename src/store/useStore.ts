import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

export interface Character {
  id: string;
  name: string;
  aliases: string[];
  avatars: string[];
  description: string;
  parentId: string | null; // null means it's a main character, otherwise it's an avatar
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string; // ISO string
  characterIds: string[];
}

export interface Article {
  id: string;
  title: string;
  content: string;
  eventIds: string[];
  workIds: string[];
  createdAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface StatusOption {
  id: string;
  name: string;
  color: string;
}

export interface CompletionStatusOption {
  id: string;
  name: string;
  color: string;
}

export interface Work {
  id: string;
  title: string;
  description: string;
  articleIds: string[]; // Ordered list of article IDs
  tagIds: string[];
  statusId: string | null;
  completionStatusId: string | null;
}

interface AppState {
  characters: Character[];
  events: Event[];
  articles: Article[];
  works: Work[];
  tags: Tag[];
  statusOptions: StatusOption[];
  completionStatusOptions: CompletionStatusOption[];
  
  // Actions
  addCharacter: (char: Omit<Character, 'id'>) => void;
  updateCharacter: (id: string, char: Partial<Character>) => void;
  deleteCharacter: (id: string) => void;

  addEvent: (event: Omit<Event, 'id'>) => string;
  updateEvent: (id: string, event: Partial<Event>) => void;
  deleteEvent: (id: string) => void;

  addArticle: (article: Omit<Article, 'id'>) => string;
  updateArticle: (id: string, article: Partial<Article>) => void;
  deleteArticle: (id: string) => void;

  addWork: (work: Omit<Work, 'id'>) => void;
  updateWork: (id: string, work: Partial<Work>) => void;
  deleteWork: (id: string) => void;
  reorderWorkArticles: (workId: string, startIndex: number, endIndex: number) => void;
  setEventArticles: (eventId: string, articleIds: string[]) => void;
  
  addTag: (tag: Omit<Tag, 'id'>) => void;
  updateTag: (id: string, tag: Partial<Tag>) => void;
  deleteTag: (id: string) => void;

  addStatusOption: (option: Omit<StatusOption, 'id'>) => void;
  updateStatusOption: (id: string, option: Partial<StatusOption>) => void;
  deleteStatusOption: (id: string) => void;

  addCompletionStatusOption: (option: Omit<CompletionStatusOption, 'id'>) => void;
  updateCompletionStatusOption: (id: string, option: Partial<CompletionStatusOption>) => void;
  deleteCompletionStatusOption: (id: string) => void;

  importData: (data: Partial<AppState>) => void;
}

// Initial mock data for demonstration
const initialCharacters: Character[] = [
  {
    id: 'char-1',
    name: 'Alice',
    aliases: ['Al'],
    avatars: ['https://picsum.photos/seed/alice/200/200'],
    description: 'A curious explorer.',
    parentId: null,
  },
  {
    id: 'char-2',
    name: 'Alice (Cyberpunk)',
    aliases: ['Neon Al'],
    avatars: ['https://picsum.photos/seed/cyberalice/200/200'],
    description: 'A hacker in the neon city.',
    parentId: 'char-1',
  },
];

const initialEvents: Event[] = [
  {
    id: 'evt-1',
    title: 'First Encounter',
    description: 'Alice meets Bob in the forest.',
    date: new Date().toISOString(),
    characterIds: ['char-1'],
  }
];

const initialArticles: Article[] = [
  {
    id: 'art-1',
    title: 'The Forest Meeting',
    content: 'It was a dark and stormy night...',
    eventIds: ['evt-1'],
    workIds: ['work-1'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'art-2',
    title: 'Random Idea',
    content: 'What if the sky was green?',
    eventIds: [],
    workIds: [],
    createdAt: new Date().toISOString(),
  }
];

const initialWorks: Work[] = [
  {
    id: 'work-1',
    title: 'The Great Adventure',
    description: 'A story about exploring the unknown.',
    articleIds: ['art-1'],
    tagIds: ['tag-1'],
    statusId: 'status-1',
    completionStatusId: 'comp-1',
  }
];

const initialTags: Tag[] = [
  { id: 'tag-1', name: 'Fantasy', color: '#8b5cf6' },
  { id: 'tag-2', name: 'Sci-Fi', color: '#3b82f6' },
];

const initialStatusOptions: StatusOption[] = [
  { id: 'status-1', name: 'Drafting', color: '#f59e0b' },
  { id: 'status-2', name: 'Editing', color: '#10b981' },
];

const initialCompletionStatusOptions: CompletionStatusOption[] = [
  { id: 'comp-1', name: 'Ongoing', color: '#3b82f6' },
  { id: 'comp-2', name: 'Completed', color: '#10b981' },
  { id: 'comp-3', name: 'Hiatus', color: '#ef4444' },
];

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      characters: initialCharacters,
      events: initialEvents,
      articles: initialArticles,
      works: initialWorks,
      tags: initialTags,
      statusOptions: initialStatusOptions,
      completionStatusOptions: initialCompletionStatusOptions,

      addCharacter: (char) => set((state) => ({ characters: [...state.characters, { ...char, id: uuidv4() }] })),
      updateCharacter: (id, char) => set((state) => ({
        characters: state.characters.map((c) => c.id === id ? { ...c, ...char } : c)
      })),
      deleteCharacter: (id) => set((state) => ({
        characters: state.characters.filter((c) => c.id !== id),
        // Also delete child avatars
        events: state.events.map(e => ({ ...e, characterIds: e.characterIds.filter(cid => cid !== id) }))
      })),

      addEvent: (event) => {
        const id = uuidv4();
        set((state) => ({ events: [...state.events, { ...event, id }] }));
        return id;
      },
      updateEvent: (id, event) => set((state) => ({
        events: state.events.map((e) => e.id === id ? { ...e, ...event } : e)
      })),
      deleteEvent: (id) => set((state) => ({
        events: state.events.filter((e) => e.id !== id),
        articles: state.articles.map(a => ({ ...a, eventIds: a.eventIds.filter(eid => eid !== id) }))
      })),

      addArticle: (article) => {
        const id = uuidv4();
        set((state) => ({ articles: [...state.articles, { ...article, id }] }));
        return id;
      },
      updateArticle: (id, article) => set((state) => ({
        articles: state.articles.map((a) => a.id === id ? { ...a, ...article } : a)
      })),
      deleteArticle: (id) => set((state) => ({
        articles: state.articles.filter((a) => a.id !== id),
        works: state.works.map(w => ({ ...w, articleIds: w.articleIds.filter(aid => aid !== id) }))
      })),

      addWork: (work) => set((state) => ({ works: [...state.works, { ...work, id: uuidv4() }] })),
      updateWork: (id, work) => set((state) => ({
        works: state.works.map((w) => w.id === id ? { ...w, ...work } : w)
      })),
      deleteWork: (id) => set((state) => ({
        works: state.works.filter((w) => w.id !== id),
        articles: state.articles.map(a => ({ ...a, workIds: a.workIds.filter(wid => wid !== id) }))
      })),
      reorderWorkArticles: (workId, startIndex, endIndex) => set((state) => {
        const work = state.works.find(w => w.id === workId);
        if (!work) return state;
        const result = Array.from(work.articleIds);
        const [removed] = result.splice(startIndex, 1);
        result.splice(endIndex, 0, removed);
        return {
          works: state.works.map(w => w.id === workId ? { ...w, articleIds: result } : w)
        };
      }),
      setEventArticles: (eventId, articleIds) => set((state) => ({
        articles: state.articles.map(a => {
          if (articleIds.includes(a.id)) {
            return { ...a, eventIds: Array.from(new Set([...a.eventIds, eventId])) };
          } else {
            return { ...a, eventIds: a.eventIds.filter(id => id !== eventId) };
          }
        })
      })),

      addTag: (tag) => set((state) => ({ tags: [...state.tags, { ...tag, id: uuidv4() }] })),
      updateTag: (id, tag) => set((state) => ({
        tags: state.tags.map((t) => t.id === id ? { ...t, ...tag } : t)
      })),
      deleteTag: (id) => set((state) => ({
        tags: state.tags.filter((t) => t.id !== id),
        works: state.works.map(w => ({ ...w, tagIds: w.tagIds.filter(tid => tid !== id) }))
      })),

      addStatusOption: (option) => set((state) => ({ statusOptions: [...state.statusOptions, { ...option, id: uuidv4() }] })),
      updateStatusOption: (id, option) => set((state) => ({
        statusOptions: state.statusOptions.map((s) => s.id === id ? { ...s, ...option } : s)
      })),
      deleteStatusOption: (id) => set((state) => ({
        statusOptions: state.statusOptions.filter((s) => s.id !== id),
        works: state.works.map(w => w.statusId === id ? { ...w, statusId: null } : w)
      })),

      addCompletionStatusOption: (option) => set((state) => ({ completionStatusOptions: [...state.completionStatusOptions, { ...option, id: uuidv4() }] })),
      updateCompletionStatusOption: (id, option) => set((state) => ({
        completionStatusOptions: state.completionStatusOptions.map((s) => s.id === id ? { ...s, ...option } : s)
      })),
      deleteCompletionStatusOption: (id) => set((state) => ({
        completionStatusOptions: state.completionStatusOptions.filter((s) => s.id !== id),
        works: state.works.map(w => w.completionStatusId === id ? { ...w, completionStatusId: null } : w)
      })),

      importData: (data) => set((state) => ({
        characters: data.characters || state.characters,
        events: data.events || state.events,
        articles: data.articles || state.articles,
        works: data.works || state.works,
        tags: data.tags || state.tags,
        statusOptions: data.statusOptions || state.statusOptions,
        completionStatusOptions: data.completionStatusOptions || state.completionStatusOptions,
      })),
    }),
    {
      name: 'chronicle-storage',
    }
  )
);
