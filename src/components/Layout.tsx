import React, { useState, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Calendar, Users, Inbox, BookOpen, PanelLeftClose, PanelLeftOpen, Download, Upload, Settings } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useStore } from '@/src/store/useStore';

export default function Layout() {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { importData } = useStore();

  const navItems = [
    { name: 'Calendar', path: '/', icon: Calendar },
    { name: 'Character Hub', path: '/characters', icon: Users },
    { name: 'Inbox', path: '/inbox', icon: Inbox },
    { name: 'Works', path: '/works', icon: BookOpen },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleExport = () => {
    const data = useStore.getState();
    const exportData = {
      characters: data.characters,
      events: data.events,
      articles: data.articles,
      works: data.works,
      tags: data.tags,
      statusOptions: data.statusOptions,
      completionStatusOptions: data.completionStatusOptions,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chronicle-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        importData(json);
        alert('Data imported successfully!');
      } catch (error) {
        console.error('Failed to import data:', error);
        alert('Failed to import data. Please check the file format.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex h-screen bg-neutral-50 text-neutral-900 overflow-hidden">
      {/* Sidebar (Desktop) */}
      <aside 
        className={cn(
          "hidden md:flex bg-white border-r border-neutral-200 flex-col transition-all duration-300 ease-in-out relative z-20",
          isCollapsed ? "w-16" : "w-64"
        )}
      >
        <div className={cn("h-16 border-b border-neutral-200 flex items-center", isCollapsed ? "justify-center px-0" : "px-4")}>
          {!isCollapsed ? (
            <h1 className="text-xl font-bold text-neutral-800 flex items-center gap-2 overflow-hidden whitespace-nowrap">
              <BookOpen className="w-6 h-6 text-primary shrink-0" />
              Chronicle
            </h1>
          ) : (
            <BookOpen className="w-6 h-6 text-primary shrink-0" />
          )}
        </div>
        
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-5 bg-white border border-neutral-200 rounded-full p-1 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50 z-30 shadow-sm"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>

        <nav className="flex-1 p-3 space-y-2 overflow-y-auto overflow-x-hidden">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.name}
                to={item.path}
                title={isCollapsed ? item.name : undefined}
                className={cn(
                  "flex items-center gap-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-neutral-100 text-neutral-900" 
                    : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900",
                  isCollapsed ? "justify-center px-0" : "px-3"
                )}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                {!isCollapsed && <span className="whitespace-nowrap">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div className={cn("p-3 border-t border-neutral-200 gap-2", isCollapsed ? "hidden" : "flex flex-row")}>
          <button
            onClick={handleExport}
            title="Export Data"
            className="flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 transition-colors flex-1"
          >
            <Upload className="w-4 h-4 shrink-0" />
            <span className="whitespace-nowrap">Export</span>
          </button>
          
          <input
            type="file"
            accept=".json"
            ref={fileInputRef}
            onChange={handleImport}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Import Data"
            className="flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 transition-colors flex-1"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span className="whitespace-nowrap">Import</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto flex flex-col min-w-0 pb-16 md:pb-0">
        <Outlet />
      </main>

      {/* Bottom Navigation (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 flex justify-around items-center h-16 z-50 px-2 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <Link
              key={item.name}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full space-y-1 text-[10px] font-medium transition-colors",
                isActive 
                  ? "text-primary" 
                  : "text-neutral-500 hover:text-neutral-900"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="scale-90">{item.name.split(' ')[0]}</span>
            </Link>
          );
        })}
        <button
          onClick={handleExport}
          className="flex flex-col items-center justify-center w-full h-full space-y-1 text-[10px] font-medium transition-colors text-neutral-500 hover:text-neutral-900"
        >
          <Upload className="w-5 h-5" />
          <span className="scale-90">Export</span>
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center w-full h-full space-y-1 text-[10px] font-medium transition-colors text-neutral-500 hover:text-neutral-900"
        >
          <Download className="w-5 h-5" />
          <span className="scale-90">Import</span>
        </button>
      </nav>
    </div>
  );
}
