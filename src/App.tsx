import React, { useState, useEffect, useMemo } from 'react';
import { 
  Home, 
  Plus, 
  Settings as SettingsIcon, 
  Database, 
  Search, 
  ArrowLeft, 
  Save, 
  Trash2, 
  Edit3, 
  Download, 
  Upload, 
  ChevronRight,
  Calendar,
  Type,
  Hash,
  ToggleRight,
  MoreVertical,
  Layers,
  FileText,
  Pin,
  PinOff,
  Filter,
  Eye,
  CheckCircle2,
  Table as TableIcon,
  LayoutList,
  ChevronDown,
  Palette,
  Layout,
  Grid,
  Clock,
  CalendarDays,
  Calculator,
  Copy,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from 'recharts';
import { DatabaseEngine } from './lib/databaseEngine';
import { AppData, DatabaseSchema, DatabaseRecord, FieldType, FieldDefinition, SelectOption, ViewMode, FormulaConfig, AppTheme, RelationConfig, AutoIdConfig } from './types';

// --- Translation Dictionary ---
const T = {
  app_name: 'DatabaseGo',
  home: 'Přehled',
  new_db: 'Vytvořit',
  settings: 'Možnosti',
  add: 'Přidat',
  save: 'Uložit',
  cancel: 'Zrušit',
  delete: 'Smazat',
  edit: 'Upravit',
  search: 'Hledat...',
  no_dbs: 'Databáze nenalezena.',
  create_first: 'Klepněte na + a začněte tvořit',
  dashboard: {
    total_dbs: 'Databáze',
    total_records: 'Záznamy',
    last_activity: 'Aktivita',
    pinned: 'Oblíbené',
    all: 'Možnosti správy'
  },
  db_name_label: 'Název',
  db_icon_label: 'Ikona a barva',
  fields: 'Struktura polí',
  add_field: 'Nové pole',
  field_name: 'Název',
  field_type: 'Typ',
  field_required: 'Mandatorní',
  field_options: 'Možnosti seznamu',
  sort: {
    newest: 'Nejnovější',
    oldest: 'Nejstarší',
    az: 'A-Z',
    za: 'Z-A'
  },
  duplicate: 'Duplikovat',
  themes: {
    title: 'Motiv aplikace',
    lavender: 'Levandule',
    emerald: 'Smaragd',
    amber: 'Jantar',
    rose: 'Růže',
    midnight: 'Půlnoc',
    volcano: 'Vulkán'
  },
  records: 'Data',
  record_detail: 'Detail položky',
  no_records: 'Žádné záznamy k dispozici.',
  backup: 'Systém a záloha',
  export: 'Exportovat databázi',
  import: 'Importovat soubor',
  import_success: 'Import byl úspěšný.',
  import_error: 'Chyba importu.',
  edit_db: 'Upravit databázi',
  formula_setup: 'Nastavení výpočtu',
  relation_setup: 'Propojení databází',
  autoid_setup: 'Generování ID',
  field_customization: 'Přizpůsobení',
  field_desc: 'Popis pole',
  field_prefix: 'Předpona',
  field_suffix: 'Přípona',
  field_default: 'Výchozí hodnota',
  charts: {
    title: 'Analýza dat',
    distribution: 'Rozdělení',
    trends: 'Trendy',
    no_data: 'Nedostatek dat pro grafy',
    total_sum: 'Celkový součet',
    average: 'Průměr',
    count: 'Počet'
  },
  types: {
    text: 'Krátký text',
    longtext: 'Dlouhý text',
    number: 'Číselná hodnota',
    date: 'Datum',
    time: 'Čas',
    datetime: 'Datum a čas',
    toggle: 'Stav (Ano/Ne)',
    select: 'Výběr ze seznamu',
    formula: 'Vypočítané pole',
    auto_id: 'Automatické ID',
    relation: 'Relace / Propojení'
  },
  today: 'Dnes',
  now: 'Nyní',
  group_by_date: 'Seskupit dle data',
  confirm_delete_db: 'Opravdu chcete smazat tuto databázi? Tato akce je nevratná a smaže všechny záznamy.',
  confirm_delete_record: 'Smazat tento záznam?',
  delete_warn: 'Varování: Data budou navždy ztracena.',
  date_groups: {
    today: 'Dnes',
    yesterday: 'Včera',
    earlier: 'Dříve',
    upcoming: 'Nadcházející'
  }
};

type View = 'home' | 'create_db' | 'db_details' | 'record_form' | 'settings' | 'record_detail';
type SortType = 'newest' | 'oldest' | 'az' | 'za';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('home');
  const [data, setData] = useState<AppData>(DatabaseEngine.load());
  const [selectedDb, setSelectedDb] = useState<DatabaseSchema | null>(null);
  const [editingRecord, setEditingRecord] = useState<DatabaseRecord | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<DatabaseRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortType, setSortType] = useState<SortType>('newest');
  const [activeTab, setActiveTab ] = useState<'records' | 'dashboard'>('records');
  const [isGrouped, setIsGrouped] = useState(false);
  const [theme, setTheme] = useState<AppTheme>(() => (localStorage.getItem('app_theme') as AppTheme) || 'lavender');
  const [confirmDialog, setConfirmDialog] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void } | null>(null);

  useEffect(() => {
    localStorage.setItem('app_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Refresh data from storage
  const refresh = () => setData(DatabaseEngine.load());

  useEffect(() => {
    refresh();
  }, [currentView]);

  const goToHome = () => {
    setCurrentView('home');
    setSelectedDb(null);
    setSearchQuery('');
  };

  const handleCreateDb = (name: string, icon: string, color: string, fields: any[]) => {
    DatabaseEngine.createDatabase(name, icon, color, fields);
    goToHome();
  };

  const handleDeleteDb = (id: string) => {
    setConfirmDialog({
      title: 'Smazat databázi?',
      message: T.confirm_delete_db,
      onConfirm: () => {
        DatabaseEngine.deleteDatabase(id);
        goToHome();
        setConfirmDialog(null);
      }
    });
  };

  const handleOpenDb = (db: DatabaseSchema) => {
    DatabaseEngine.markAccessed(db.id);
    setSelectedDb(db);
    setCurrentView('db_details');
    setActiveTab('records');
    refresh();
  };

  const currentRecords = useMemo(() => {
    if (!selectedDb) return [];
    let recs = data.records.filter(r => r.databaseId === selectedDb.id);
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      recs = recs.filter(r => 
        Object.values(r.data).some(v => v?.toString().toLowerCase().includes(q))
      );
    }

    // Sort Logic
    return [...recs].sort((a, b) => {
      if (sortType === 'newest') return b.createdAt - a.createdAt;
      if (sortType === 'oldest') return a.createdAt - b.createdAt;
      
      const firstFieldId = selectedDb.fields[0]?.id;
      if (firstFieldId) {
        let valA = (a.data[firstFieldId] || '').toString().toLowerCase();
        let valB = (b.data[firstFieldId] || '').toString().toLowerCase();
        
        if (sortType === 'az') return valA.localeCompare(valB);
        if (sortType === 'za') return valB.localeCompare(valA);
      }
      return 0;
    });
  }, [data.records, selectedDb, searchQuery, sortType]);

  const groupedRecords = useMemo(() => {
    if (!isGrouped || !selectedDb) return null;
    const dateField = selectedDb.fields.find(f => f.type === 'date' || f.type === 'datetime');
    if (!dateField) return null;

    const groups: Record<string, DatabaseRecord[]> = {};
    const today = new Date().toISOString().split('T')[0];
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = yesterdayDate.toISOString().split('T')[0];

    currentRecords.forEach(r => {
      const val = r.data[dateField.id];
      let key = T.date_groups.earlier;
      if (val) {
        const dStr = val.split('T')[0];
        if (dStr === today) key = T.date_groups.today;
        else if (dStr === yesterday) key = T.date_groups.yesterday;
        else if (dStr > today) key = T.date_groups.upcoming;
      }
      if (!groups[key]) groups[key] = [];
      groups[key].push(r);
    });
    return groups;
  }, [currentRecords, isGrouped, selectedDb]);

  const stats = useMemo(() => ({
    totalDbs: data.databases.length,
    totalRecords: data.records.length,
    pinnedDbs: data.databases.filter(db => db.isPinned)
  }), [data]);

  const handleToggleViewMode = () => {
    if (!selectedDb) return;
    const newMode = selectedDb.viewMode === 'table' ? 'list' : 'table';
    DatabaseEngine.setViewMode(selectedDb.id, newMode);
    refresh();
    setSelectedDb({ ...selectedDb, viewMode: newMode });
  };

  const handleDuplicateDb = (dbId: string) => {
    DatabaseEngine.duplicateDatabase(dbId);
    refresh();
  };

  const handleDuplicateRecord = (recordId: string) => {
    DatabaseEngine.duplicateRecord(recordId);
    refresh();
    setCurrentView('db_details');
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col justify-center">
      {/* Global Background Blobs */}
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />
      
      <div className="flex flex-col h-[100dvh] w-full max-w-lg mx-auto bg-[#0a0a0c]/70 backdrop-blur-2xl overflow-hidden relative shadow-2xl border-x border-white/[0.05] z-10 transition-all duration-700">
        {/* Header */}
        <header className="px-4 py-4 flex items-center justify-between glass-header sticky top-0 z-20">
        <div className="flex items-center gap-3">
          {currentView !== 'home' && (
            <button 
              onClick={() => {
                if (currentView === 'record_form' || currentView === 'record_detail') setCurrentView('db_details');
                else goToHome();
              }}
              className="p-2 -ml-2 rounded-full active:bg-md-surface-variant transition-colors text-md-on-surface"
            >
              <ArrowLeft size={24} />
            </button>
          )}
          <h1 className="text-xl font-medium text-md-on-surface">
            {selectedDb && currentView === 'db_details' ? selectedDb.name : T.app_name}
          </h1>
        </div>
        
        {currentView === 'db_details' && (
          <div className="flex gap-1">
            <button 
              onClick={() => setCurrentView('create_db')}
              className="p-2 rounded-full text-md-primary active:bg-md-primary/10"
              title={T.edit_db}
            >
              <Edit3 size={20} />
            </button>
            <button 
              onClick={() => handleDeleteDb(selectedDb!.id)}
              className="p-2 rounded-full text-red-600 active:bg-red-50"
            >
              <Trash2 size={20} />
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-4 pb-24">
        <AnimatePresence mode="popLayout">
          {currentView === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="flex flex-col gap-6 py-2"
            >
              {/* Dashboard Stats */}
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div className="glass-card rounded-3xl p-5 flex flex-col relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 w-20 h-20 bg-md-primary/10 rounded-full blur-2xl group-hover:bg-md-primary/20 transition-all" />
                  <span className="text-[10px] uppercase font-bold text-md-primary tracking-widest">{T.dashboard.total_dbs}</span>
                  <span className="text-4xl font-light mt-1 text-md-on-surface">{stats.totalDbs}</span>
                </div>
                <div className="glass-card rounded-3xl p-5 flex flex-col relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 w-20 h-20 bg-md-secondary/10 rounded-full blur-2xl group-hover:bg-md-secondary/20 transition-all" />
                  <span className="text-[10px] uppercase font-bold text-md-secondary tracking-widest">{T.dashboard.total_records}</span>
                  <span className="text-4xl font-light mt-1 text-md-on-surface">{stats.totalRecords}</span>
                </div>
              </div>

              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-md-on-surface-variant opacity-40 group-focus-within:text-md-primary group-focus-within:opacity-100 transition-all">
                  <Search size={20} />
                </span>
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Vyhledat v databázích..."
                  className="w-full pl-12 pr-4 py-4 glass-input rounded-3xl shadow-sm outline-none transition-all"
                />
              </div>

              {data.databases.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                  <Database size={80} className="mb-6 stroke-[1.5]" />
                  <p className="text-xl font-medium">{T.no_dbs}</p>
                  <p className="text-sm mt-1">{T.create_first}</p>
                </div>
              ) : (
                <>
                  {stats.pinnedDbs.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <h2 className="text-sm font-bold uppercase tracking-widest text-md-primary px-1 flex items-center gap-2">
                        <Plus size={14} className="rotate-45" /> {T.dashboard.pinned}
                      </h2>
                      {stats.pinnedDbs.map(db => (
                        <motion.div layout key={db.id}>
                          <DatabaseCard 
                            db={db} 
                            data={data} 
                            onOpen={handleOpenDb} 
                            onTogglePin={(id) => { DatabaseEngine.togglePin(id); refresh(); }}
                            onDuplicate={handleDuplicateDb}
                            onDelete={handleDeleteDb}
                          />
                        </motion.div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-col gap-3">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-md-secondary px-1">{T.dashboard.all}</h2>
                    {data.databases
                      .filter(db => !db.isPinned)
                      .filter(db => db.name.toLowerCase().includes(searchQuery.toLowerCase()))
                      .map(db => (
                        <motion.div layout key={db.id}>
                          <DatabaseCard 
                            db={db} 
                            data={data} 
                            onOpen={handleOpenDb} 
                            onTogglePin={(id) => { DatabaseEngine.togglePin(id); refresh(); }}
                            onDuplicate={handleDuplicateDb}
                            onDelete={handleDeleteDb}
                          />
                        </motion.div>
                      ))}
                  </div>
                </>
              )}
            </motion.div>
          )}

          {currentView === 'db_details' && selectedDb && (
            <motion.div 
              key="db_details"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="flex flex-col gap-4 py-2"
            >
              {/* Tabs */}
              <div className="flex bg-md-surface-variant/20 p-1 rounded-2xl mx-1">
                <button 
                  onClick={() => setActiveTab('records')}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${activeTab === 'records' ? 'bg-md-primary text-md-on-primary shadow-lg' : 'text-md-on-surface-variant'}`}
                >
                  {T.records}
                </button>
                <button 
                  onClick={() => setActiveTab('dashboard')}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-md-primary text-md-on-primary shadow-lg' : 'text-md-on-surface-variant'}`}
                >
                  {T.charts.title}
                </button>
              </div>

              {activeTab === 'records' ? (
                <>
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-md-on-surface-variant opacity-50">
                        <Search size={18} />
                      </span>
                      <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={T.search}
                        className="w-full pl-10 pr-4 py-3 glass-input rounded-2xl shadow-sm outline-none transition-all"
                      />
                    </div>
                    <div className="relative group">
                       <select 
                        value={sortType}
                        onChange={(e) => setSortType(e.target.value as SortType)}
                        className="h-full glass-input px-4 rounded-2xl text-xs font-bold uppercase tracking-wider appearance-none outline-none pr-8 cursor-pointer"
                       >
                         <option key="newest" value="newest">↑ Nové</option>
                         <option key="oldest" value="oldest">↓ Staré</option>
                         <option key="az" value="az">A-Z</option>
                         <option key="za" value="za">Z-A</option>
                       </select>
                       <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                         <Filter size={14} />
                       </div>
                    </div>
                    <button 
                      onClick={handleToggleViewMode}
                      className="h-full px-4 glass rounded-2xl text-md-primary flex items-center justify-center shadow-sm"
                      title="Přepnout zobrazení"
                    >
                      {selectedDb.viewMode === 'table' ? <LayoutList size={20} /> : <TableIcon size={20} />}
                    </button>
                    {selectedDb.fields.some(f => f.type === 'date' || f.type === 'datetime') && (
                      <button 
                        onClick={() => setIsGrouped(!isGrouped)}
                        className={`h-full px-4 rounded-2xl transition-all shadow-sm flex items-center justify-center ${isGrouped ? 'bg-md-primary text-md-on-primary' : 'glass text-md-primary'}`}
                        title={T.group_by_date}
                      >
                        <CalendarDays size={20} />
                      </button>
                    )}
                  </div>

                  {currentRecords.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                      <FileText size={64} className="mb-4 stroke-[1.5]" />
                      <p className="text-sm font-medium">{T.no_records}</p>
                    </div>
                  ) : (
                    selectedDb.viewMode === 'table' ? (
                      <RecordTableView 
                        database={selectedDb} 
                        records={currentRecords} 
                        onOpen={(r) => { setSelectedRecord(r); setCurrentView('record_detail'); }} 
                        allData={data}
                      />
                    ) : (
                      <div className="flex flex-col gap-3">
                        {isGrouped && groupedRecords ? (
                          Object.entries(groupedRecords).map(([groupName, groupItems]) => {
                            const records = groupItems as DatabaseRecord[];
                            return records.length > 0 && (
                              <div key={groupName} className="flex flex-col gap-2">
                                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-md-primary/60 px-2 mt-2">{groupName}</h3>
                                {records.map(record => (
                                  <div key={record.id}>
                                    <RecordCard 
                                      database={selectedDb} 
                                      record={record} 
                                      allData={data}
                                      onOpen={() => {
                                        setSelectedRecord(record);
                                        setCurrentView('record_detail');
                                      }}
                                    />
                                  </div>
                                ))}
                              </div>
                            );
                          })
                        ) : (
                          currentRecords.map(record => (
                            <div key={record.id}>
                              <RecordCard 
                                database={selectedDb} 
                                record={record} 
                                allData={data}
                                onOpen={() => {
                                  setSelectedRecord(record);
                                  setCurrentView('record_detail');
                                }}
                              />
                            </div>
                          ))
                        )}
                      </div>
                    )
                  )}
                </>
              ) : (
                <DashboardView database={selectedDb} records={data.records.filter(r => r.databaseId === selectedDb.id)} />
              )}
            </motion.div>
          )}

          {currentView === 'create_db' && (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <CreateDbView 
                initialData={selectedDb}
                allData={data}
                onSave={(name, icon, color, fields) => {
                  if (selectedDb) {
                    DatabaseEngine.updateDatabase(selectedDb.id, { name, icon, color, fields });
                    setSelectedDb({ ...selectedDb, name, icon, color, fields });
                    setCurrentView('db_details');
                    refresh();
                  } else {
                    handleCreateDb(name, icon, color, fields);
                  }
                }} 
                onCancel={() => {
                  if (selectedDb) setCurrentView('db_details');
                  else goToHome();
                }} 
              />
            </motion.div>
          )}

          {currentView === 'record_detail' && selectedDb && selectedRecord && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <RecordDetailView 
                database={selectedDb} 
                record={selectedRecord} 
                allData={data}
                onEdit={() => {
                  setEditingRecord(selectedRecord);
                  setCurrentView('record_form');
                }}
                onDelete={() => {
                  setConfirmDialog({
                    isOpen: true,
                    title: 'Smazat záznam?',
                    message: T.confirm_delete_record,
                    onConfirm: () => {
                      DatabaseEngine.deleteRecord(selectedRecord.id);
                      setSelectedRecord(null);
                      setCurrentView('db_details');
                      refresh();
                      setConfirmDialog(null);
                    }
                  });
                }}
                onDuplicate={() => handleDuplicateRecord(selectedRecord.id)}
                onBack={() => setCurrentView('db_details')}
              />
            </motion.div>
          )}

          {currentView === 'record_form' && selectedDb && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <RecordFormView 
                database={selectedDb} 
                record={editingRecord}
                allData={data}
                onSave={(recordData) => {
                  if (editingRecord) {
                    DatabaseEngine.updateRecord(editingRecord.id, recordData);
                  } else {
                    DatabaseEngine.addRecord(selectedDb.id, recordData);
                  }
                  setEditingRecord(null);
                  setCurrentView('db_details');
                  refresh();
                }}
                onCancel={() => {
                  setEditingRecord(null);
                  setCurrentView('db_details');
                }}
              />
            </motion.div>
          )}

          {currentView === 'settings' && (
             <motion.div 
               key="settings"
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               className="flex flex-col gap-6 py-4"
             >
               <h2 className="text-2xl font-semibold mb-2">{T.backup}</h2>
               
               <div className="flex flex-col gap-3">
                 <label className="text-[10px] font-bold text-md-primary uppercase tracking-widest px-1">{T.themes.title}</label>
                 <div className="grid grid-cols-3 gap-2">
                   {(['lavender', 'emerald', 'amber', 'rose', 'midnight', 'volcano'] as AppTheme[]).map(t => (
                     <button 
                       key={t}
                       onClick={() => setTheme(t)}
                       className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all border ${theme === t ? 'bg-md-primary/10 border-md-primary font-bold' : 'bg-white/5 border-white/5 opacity-60'}`}
                     >
                        <div className="w-8 h-8 rounded-full shadow-inner" style={{ backgroundColor: `var(--md-sys-color-primary)` }} data-theme={t}></div>
                        <span className="text-[10px]">{T.themes[t]}</span>
                     </button>
                   ))}
                 </div>
               </div>

               <button 
                onClick={() => {
                  const blob = new Blob([DatabaseEngine.exportData()], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `pdm-backup-${new Date().toISOString().split('T')[0]}.json`;
                  a.click();
                }}
                className="w-full flex items-center justify-between p-4 bg-md-surface-variant rounded-3xl shadow-sm ripple border border-white/5"
               >
                 <div className="flex items-center gap-4">
                   <div className="p-3 bg-md-primary/10 text-md-primary rounded-2xl">
                    <Download size={24} />
                   </div>
                   <div className="text-left font-medium text-md-on-surface">{T.export}</div>
                 </div>
               </button>

               <label className="w-full flex items-center justify-between p-4 bg-md-surface-variant rounded-3xl shadow-sm ripple cursor-pointer border border-white/5">
                 <div className="flex items-center gap-4">
                   <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl">
                    <Upload size={24} />
                   </div>
                   <div className="text-left font-medium text-md-on-surface">{T.import}</div>
                 </div>
                 <input 
                  type="file" 
                  accept=".json" 
                  className="hidden" 
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (e) => {
                        const content = e.target?.result as string;
                        if (DatabaseEngine.importData(content)) {
                          alert(T.import_success);
                          refresh();
                        } else {
                          alert(T.import_error);
                        }
                      };
                      reader.readAsText(file);
                    }
                  }}
                />
               </label>
             </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FAB */}
      <div className="fixed bottom-24 right-6 pointer-events-none z-30">
        <AnimatePresence>
          {['home', 'db_details'].includes(currentView) && (
            <motion.button 
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 90 }}
              onClick={() => {
                if (currentView === 'home') setCurrentView('create_db');
                else setCurrentView('record_form');
              }}
              className="md-fab pointer-events-auto"
            >
              <Plus size={32} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 glass-nav px-6 py-3 pb-8 flex justify-around items-center z-20">
        <button 
          onClick={goToHome}
          className={`flex flex-col items-center gap-1 transition-all ${currentView === 'home' || currentView === 'db_details' || currentView === 'record_detail' ? 'text-md-primary font-bold' : 'text-md-on-surface-variant'}`}
        >
          <div className={`p-1.5 px-6 rounded-full transition-all duration-300 ${currentView === 'home' || currentView === 'db_details' || currentView === 'record_detail' ? 'bg-md-primary/15' : 'hover:bg-white/5'}`}>
            <Home size={22} fill={(currentView === 'home' || currentView === 'db_details' || currentView === 'record_detail') ? 'currentColor' : 'none'} />
          </div>
          <span className="text-[11px] font-medium">{T.home}</span>
        </button>

        <button 
          onClick={() => setCurrentView('create_db')}
          className={`flex flex-col items-center gap-1 transition-all ${currentView === 'create_db' ? 'text-md-primary font-bold' : 'text-md-on-surface-variant'}`}
        >
          <div className={`p-1.5 px-6 rounded-full transition-all duration-300 ${currentView === 'create_db' ? 'bg-md-primary/15' : 'hover:bg-white/5'}`}>
            <Layers size={22} />
          </div>
          <span className="text-[11px] font-medium">{T.new_db}</span>
        </button>

        <button 
          onClick={() => setCurrentView('settings')}
          className={`flex flex-col items-center gap-1 transition-all ${currentView === 'settings' ? 'text-md-primary font-bold' : 'text-md-on-surface-variant'}`}
        >
          <div className={`p-1.5 px-6 rounded-full transition-all duration-300 ${currentView === 'settings' ? 'bg-md-primary/15' : 'hover:bg-white/5'}`}>
            <SettingsIcon size={22} />
          </div>
          <span className="text-[11px] font-medium">{T.settings}</span>
        </button>
      </nav>

      <AnimatePresence>
        {confirmDialog && (
          <ConfirmDialog 
            title={confirmDialog.title}
            message={confirmDialog.message}
            onConfirm={confirmDialog.onConfirm}
            onCancel={() => setConfirmDialog(null)}
          />
        )}
      </AnimatePresence>
    </div>
  </div>
  );
}

// --- Sub-components ---

function DashboardView({ database, records }: { database: DatabaseSchema, records: DatabaseRecord[] }) {
  const numericFields = database.fields.filter(f => f.type === 'number' || f.type === 'formula');
  const selectFields = database.fields.filter(f => f.type === 'select');

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 opacity-40 text-center">
        <Layout size={48} className="mb-4" />
        <p className="font-medium">{T.charts.no_data}</p>
      </div>
    );
  }

  // Calculate stats for numeric fields
  const stats = numericFields.map(field => {
    const values = records.map(r => {
      if (field.type === 'formula') return parseFloat(DatabaseEngine.evaluateFormula(field.formula!, r.data).toString());
      return parseFloat(r.data[field.id]);
    }).filter(v => !isNaN(v));
    
    if (values.length === 0) return null;
    const sum = values.reduce((a, b) => a + b, 0);
    const avg = sum / values.length;
    return { name: field.name, sum, avg, fieldId: field.id };
  }).filter(s => s !== null);

  // Distribution for first select field
  const distField = selectFields[0];
  const distData = distField ? distField.options?.map(opt => ({
    name: opt.label,
    value: records.filter(r => r.data[distField.id] === opt.label).length,
    color: opt.color
  })).filter(d => d.value > 0) : [];

  return (
    <div className="flex flex-col gap-6 py-2">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        {stats.slice(0, 4).map(s => (
          <div key={s!.fieldId} className="glass-card flex flex-col gap-1 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] uppercase font-bold text-md-primary/60 tracking-wider truncate">{s!.name}</span>
            <div className="flex flex-col">
              <span className="text-xl font-light text-md-on-surface">{s!.sum.toLocaleString()}</span>
              <span className="text-[9px] font-bold opacity-40">∅ {s!.avg.toFixed(1)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Distribution Chart */}
      {distData.length > 0 && (
        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-bold text-md-on-surface-variant/60 uppercase tracking-widest px-1">
            {T.charts.distribution}: {distField?.name}
          </label>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {distData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1d1b20', border: 'none', borderRadius: '12px', fontSize: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Numeric Trends (Bar Chart) */}
      {stats.length > 0 && (
        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-bold text-md-on-surface-variant/60 uppercase tracking-widest px-1">
            {T.charts.trends}
          </label>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#938f99' }} />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#1d1b20', border: 'none', borderRadius: '12px', fontSize: '12px' }}
                />
                <Bar dataKey="sum" fill="#b4c5ff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

function DatabaseCard({ db, data, onOpen, onTogglePin, onDuplicate, onDelete }: { db: DatabaseSchema, data: AppData, onOpen: (db: DatabaseSchema) => void, onTogglePin: (id: string) => void, onDuplicate: (id: string) => void, onDelete: (id: string) => void }) {
  const recordCount = data.records.filter(r => r.databaseId === db.id).length;
  const dbColor = db.color || 'var(--md-sys-color-primary)';
  
  return (
    <div 
      onClick={() => onOpen(db)}
      className="glass-card w-full flex items-center justify-between group active:scale-[0.98] transition-all overflow-hidden cursor-pointer p-4 rounded-2xl"
      style={{ borderLeft: `3px solid ${dbColor}` }}
    >
      <div className="flex items-center gap-3">
        <div 
          className="w-10 h-10 rounded-xl flex items-center justify-center border"
          style={{ backgroundColor: `${dbColor}15`, color: dbColor, borderColor: `${dbColor}25` }}
        >
          <DbIcon name={db.icon} size={20} />
        </div>
        <div className="flex flex-col text-left">
          <h3 className="font-bold text-sm text-md-on-surface truncate max-w-[150px]">{db.name}</h3>
          <span className="text-[10px] text-md-on-surface-variant font-bold uppercase tracking-wider opacity-60">
            {recordCount} {recordCount === 1 ? 'položka' : recordCount < 5 ? 'položky' : 'položek'}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate(db.id);
          }}
          className="p-2 rounded-lg text-md-on-surface-variant/20 hover:text-md-on-surface-variant hover:bg-white/5 transition-all opacity-0 group-hover:opacity-100"
          title={T.duplicate}
        >
          <Copy size={16} />
        </button>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin(db.id);
          }}
          className={`p-2 rounded-lg transition-all ${db.isPinned ? 'text-md-primary bg-md-primary/10' : 'text-md-on-surface-variant/20 hover:text-md-on-surface-variant hover:bg-white/5'}`}
        >
          <Pin size={16} fill={db.isPinned ? "currentColor" : "none"} />
        </button>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onDelete(db.id);
          }}
          className="p-2 rounded-lg text-red-500/20 hover:text-red-500 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

function RecordCard({ database, record, onOpen, allData }: { database: DatabaseSchema, record: DatabaseRecord, onOpen: () => void, allData: AppData }) {
  const dbColor = database.color || 'var(--md-sys-color-primary)';
  return (
    <button 
      onClick={onOpen}
      className="glass-card flex flex-col gap-2 relative text-left active:scale-[0.98] transition-all p-4 rounded-2xl"
      style={{ borderRight: `3px solid ${dbColor}40` }}
    >
      <div className="absolute top-4 right-4 text-md-on-surface-variant/40">
        <ChevronRight size={16} />
      </div>
      {database.fields.slice(0, 3).map(field => (
        <div key={field.id} className="flex flex-col min-w-0">
          <span className="text-[10px] uppercase font-bold tracking-widest" style={{ color: dbColor, opacity: 0.7 }}>{field.name}</span>
          <div className="text-sm font-medium text-md-on-surface truncate pr-8">
            <RecordValue field={field} record={record} allData={allData} />
          </div>
        </div>
      ))}
      <div className="mt-1 pt-1 border-t border-white/[0.03] text-[9px] uppercase tracking-wider text-md-on-surface-variant/40 font-bold">
        ID: {record.id.split('-')[0]} • {new Date(record.createdAt).toLocaleDateString()}
      </div>
    </button>
  );
}

function RecordTableView({ database, records, onOpen, allData }: { database: DatabaseSchema, records: DatabaseRecord[], onOpen: (r: DatabaseRecord) => void, allData: AppData }) {
  return (
    <div className="table-container">
      <table className="modern-table">
        <thead>
          <tr>
            {database.fields.map(f => (
              <th key={f.id}>{f.name}</th>
            ))}
            <th className="w-10"></th>
          </tr>
        </thead>
        <tbody>
          {records.map(record => (
            <tr key={record.id} onClick={() => onOpen(record)} className="active:bg-white/[0.02] cursor-pointer">
              {database.fields.map(field => (
                <td key={field.id}>
                  <RecordValue field={field} record={record} allData={allData} />
                </td>
              ))}
              <td>
                <ChevronRight size={14} className="opacity-20" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RecordValue({ field, record, allData }: { field: FieldDefinition, record: DatabaseRecord, allData?: AppData }) {
  if (!record || !record.data) return <span className="opacity-20 italic">—</span>;
  const value = record.data[field.id];
  
  if (field.type === 'formula' && field.formula) {
    try {
      const result = DatabaseEngine.evaluateFormula(field.formula, record.data);
      return <span className="text-md-primary font-bold">{field.prefix}{result}{field.suffix}</span>;
    } catch (e) {
      return <span className="text-red-400 text-[10px]">Error</span>;
    }
  }

  if (field.type === 'relation' && field.relation && allData) {
    const targetDb = allData.databases.find(db => db.id === field.relation?.targetDatabaseId);
    const targetRecord = allData.records.find(r => r.id === value);
    if (targetRecord && targetDb) {
      const displayField = targetDb.fields.find(f => f.id === field.relation?.displayFieldId) || targetDb.fields[0];
      return (
        <span className="flex items-center gap-1.5 p-1 px-2 bg-white/5 rounded-lg border border-white/10 text-[11px] font-medium">
          <Database size={10} className="text-md-primary" />
          <RecordValue field={displayField} record={targetRecord} allData={allData} />
        </span>
      );
    }
  }

  if (value === undefined || value === null || value === '') return <span className="opacity-20 italic">—</span>;
  
  if (field.type === 'toggle') {
    return value ? (
      <span className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
        <CheckCircle2 size={12} /> ANO
      </span>
    ) : (
      <span className="opacity-40 text-[11px] font-bold">NE</span>
    );
  }

  if (field.type === 'auto_id') {
    return <span className="text-md-primary font-bold font-mono text-[11px]">{value}</span>;
  }

  if (field.type === 'select' && field.options) {
    const opt = field.options.find(o => o.label === value);
    if (opt) {
      return (
        <span 
          className="tag" 
          style={{ backgroundColor: `${opt.color}20`, color: opt.color, border: `1px solid ${opt.color}40` }}
        >
          {opt.label}
        </span>
      );
    }
  }

  if (field.type === 'date' || field.type === 'datetime' || field.type === 'time') {
    if (field.type === 'time') return <span className="flex items-center gap-1 font-medium">{value}</span>;
    try {
      const d = new Date(value);
      if (isNaN(d.getTime())) return <span>{value}</span>;
      return (
        <span className="flex items-center gap-1.5">
          {d.toLocaleDateString()} 
          {field.type === 'datetime' && <span className="opacity-40 text-[11px] font-bold">{d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
        </span>
      );
    } catch(e) { return <span>{value}</span>; }
  }

  return (
    <span className="text-md-on-surface">
      {field.prefix}{value}{field.suffix}
    </span>
  );
}

function DbIcon({ name, size = 20 }: { name: string, size?: number }) {
  const icons: Record<string, any> = {
    database: Database,
    filetext: FileText,
    layers: Layers,
    calendar: Calendar,
    hash: Hash,
    type: Type,
    grid: Grid,
  };
  const Icon = icons[name] || Database;
  return <Icon size={size} />;
}

const UI_COLORS = ['#b4c5ff', '#ffb4ab', '#b4ffbd', '#f6ffb4', '#efb4ff', '#ffb4f6', '#ffd2b4', '#b4f0ff'];

function CreateDbView({ initialData, onSave, onCancel, allData }: { initialData?: DatabaseSchema, onSave: (n: string, i: string, c: string, f: any[]) => void, onCancel: () => void, allData: AppData }) {
  const [name, setName] = useState(initialData?.name || '');
  const [icon, setIcon] = useState(initialData?.icon || 'database');
  const [color, setColor] = useState(initialData?.color || UI_COLORS[0]);
  const [fields, setFields] = useState<Partial<FieldDefinition>[]>(initialData?.fields || [
    { id: crypto.randomUUID(), name: 'Předmět', type: 'text', required: true }
  ]);
  const [expandedFieldId, setExpandedFieldId] = useState<string | null>(null);

  const addField = () => {
    setFields([...fields, { id: crypto.randomUUID(), name: '', type: 'text', required: false, options: [] }]);
  };

  const removeField = (id: string) => {
    setFields(fields.filter(f => f.id !== id));
  };

  const updateField = (id: string, updates: Partial<FieldDefinition>) => {
    setFields(fields.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-6 py-4"
    >
      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold px-1 text-md-primary uppercase tracking-widest leading-none mb-1">{T.db_name_label}</label>
        <input 
          autoFocus={!initialData}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="md-input py-4 text-base bg-white/5 border-white/10"
          placeholder="Název vaší databáze..."
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold px-1 text-md-primary uppercase tracking-widest leading-none mb-1">{T.db_icon_label}</label>
        <div className="flex gap-2 p-1 overflow-x-auto hide-scrollbar mb-2">
          {['database', 'grid', 'layers', 'calendar', 'hash', 'type', 'filetext', 'clock', 'calculator', 'palette', 'layout'].map(i => (
            <button 
              key={i}
              onClick={() => setIcon(i)}
              className={`p-3 rounded-xl transition-all flex-shrink-0 ${icon === i ? 'bg-md-primary text-md-on-primary ring-2 ring-md-primary/40' : 'bg-white/5 text-md-on-surface-variant/60 border border-white/5'}`}
            >
              <DbIcon name={i} size={20} />
            </button>
          ))}
        </div>
        <div className="flex gap-3 px-1 py-1">
          {UI_COLORS.map(c => (
            <button 
              key={c}
              onClick={() => setColor(c)}
              className={`w-7 h-7 rounded-full border-2 transition-all ${color === c ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60 scale-90'}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center px-1">
          <label className="text-[10px] font-bold text-md-primary uppercase tracking-widest leading-none">{T.fields}</label>
          <button onClick={addField} className="text-md-primary bg-md-primary/10 font-bold flex items-center gap-1.5 text-[10px] uppercase tracking-wider py-1.5 px-3 rounded-lg border border-md-primary/10 transition-colors hover:bg-md-primary/20">
            <Plus size={14} /> {T.add_field}
          </button>
        </div>

        {fields.map((field) => (
          <div key={field.id} className="glass-card flex flex-col gap-4 relative border border-white/5 p-4 rounded-xl">
            <div className="flex justify-between items-start pr-10">
              <div className="flex flex-col gap-1.5 flex-1">
                <span className="text-[9px] font-bold text-md-on-surface-variant/60 uppercase tracking-widest leading-none">{T.field_name}</span>
                <input 
                  value={field.name}
                  onChange={(e) => updateField(field.id!, { name: e.target.value })}
                  className="bg-transparent border-b border-white/10 focus:border-md-primary py-1 transition-all outline-none font-bold text-sm"
                  placeholder="Název pole..."
                />
              </div>
              <button 
                onClick={() => setExpandedFieldId(expandedFieldId === field.id ? null : field.id!)}
                className={`p-2 rounded-xl transition-all ${expandedFieldId === field.id ? 'bg-md-primary/10 text-md-primary' : 'bg-white/5 text-white/40'}`}
                title="Pokročilé nastavení"
              >
                <SettingsIcon size={16} />
              </button>
            </div>

            <button 
              onClick={() => removeField(field.id!)}
              className="absolute top-2 right-2 text-red-500/40 hover:text-red-400 p-1.5 rounded-lg transition-colors"
            >
              <Trash2 size={16} />
            </button>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-bold text-md-on-surface-variant/60 uppercase tracking-widest leading-none">{T.field_type}</span>
                <GlassSelect 
                  value={field.type}
                  options={Object.entries(T.types).map(([key, label]) => ({ label, value: key }))}
                  onChange={(val) => {
                    const type = val as FieldType;
                    const updates: Partial<FieldDefinition> = { type };
                    if (type === 'select') updates.options = [];
                    if (type === 'formula') updates.formula = { fieldA: '', fieldB: '', operator: '+' };
                    if (type === 'relation') updates.relation = { targetDatabaseId: '', displayFieldId: '' };
                    if (type === 'auto_id') updates.autoId = { prefix: 'ID-', startNumber: 1 };
                    updateField(field.id!, updates);
                  }}
                  placeholder="Typ pole"
                />
              </div>
              <div className="flex items-center gap-2 pt-4">
                <button 
                  onClick={() => updateField(field.id!, { required: !field.required })}
                  className={`w-8 h-4.5 rounded-full transition-colors relative ${field.required ? 'bg-md-primary' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-0.5 w-3.5 h-3.5 bg-white rounded-full transition-all ${field.required ? 'left-4' : 'left-0.5'}`} />
                </button>
                <span className="text-[9px] font-bold text-md-on-surface-variant/60 uppercase tracking-widest leading-none">{T.field_required}</span>
              </div>
            </div>

            {field.type === 'relation' && (
              <div className="flex flex-col gap-3 pt-3 border-t border-white/5 mt-1">
                <span className="text-[9px] font-bold text-md-on-surface-variant/60 uppercase tracking-widest">{T.relation_setup}</span>
                <div className="grid grid-cols-2 gap-2">
                  <GlassSelect 
                    value={field.relation?.targetDatabaseId}
                    options={allData.databases.filter(d => d.id !== initialData?.id).map(d => ({ label: d.name, value: d.id }))}
                    onChange={(val) => updateField(field.id!, { relation: { ...field.relation!, targetDatabaseId: val } as RelationConfig })}
                    placeholder="Cílová databáze"
                  />
                  <GlassSelect 
                    value={field.relation?.displayFieldId}
                    options={allData.databases.find(d => d.id === field.relation?.targetDatabaseId)?.fields.map(f => ({ label: f.name, value: f.id })) || []}
                    onChange={(val) => updateField(field.id!, { relation: { ...field.relation!, displayFieldId: val } as RelationConfig })}
                    placeholder="Zobrazit pole"
                  />
                </div>
              </div>
            )}

            {field.type === 'auto_id' && (
              <div className="flex flex-col gap-3 pt-3 border-t border-white/5 mt-1">
                <span className="text-[9px] font-bold text-md-on-surface-variant/60 uppercase tracking-widest">{T.autoid_setup}</span>
                <div className="grid grid-cols-2 gap-2">
                  <input 
                    type="text"
                    value={field.autoId?.prefix || ''}
                    onChange={(e) => updateField(field.id!, { autoId: { ...field.autoId!, prefix: e.target.value } as AutoIdConfig })}
                    className="bg-white/5 text-[10px] p-2 rounded-lg border border-white/5 font-bold outline-none"
                    placeholder="Prefix (např. ID-)"
                  />
                  <input 
                    type="number"
                    value={field.autoId?.startNumber || 1}
                    onChange={(e) => updateField(field.id!, { autoId: { ...field.autoId!, startNumber: parseInt(e.target.value) || 1 } as AutoIdConfig })}
                    className="bg-white/5 text-[10px] p-2 rounded-lg border border-white/5 font-bold outline-none"
                    placeholder="Začít od..."
                  />
                </div>
              </div>
            )}

            {expandedFieldId === field.id && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="flex flex-col gap-3 pt-3 border-t border-white/5 bg-white/[0.01] -mx-4 px-4 pb-2"
              >
                <span className="text-[9px] font-bold text-md-primary/60 uppercase tracking-widest">{T.field_customization}</span>
                
                <div className="flex flex-col gap-1">
                  <span className="text-[8px] font-bold text-white/30 uppercase tracking-widest">{T.field_desc}</span>
                  <input 
                    value={field.description || ''}
                    onChange={(e) => updateField(field.id!, { description: e.target.value })}
                    className="bg-transparent border-b border-white/5 py-1 text-[11px] outline-none"
                    placeholder="Popis pro uživatele..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-bold text-white/30 uppercase tracking-widest">{T.field_prefix}</span>
                    <input 
                      value={field.prefix || ''}
                      onChange={(e) => updateField(field.id!, { prefix: e.target.value })}
                      className="bg-transparent border-b border-white/5 py-1 text-[11px] outline-none"
                      placeholder="např. $"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-bold text-white/30 uppercase tracking-widest">{T.field_suffix}</span>
                    <input 
                      value={field.suffix || ''}
                      onChange={(e) => updateField(field.id!, { suffix: e.target.value })}
                      className="bg-transparent border-b border-white/5 py-1 text-[11px] outline-none"
                      placeholder="např. kg"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[8px] font-bold text-white/30 uppercase tracking-widest">{T.field_default}</span>
                  <input 
                    value={field.defaultValue || ''}
                    onChange={(e) => updateField(field.id!, { defaultValue: e.target.value })}
                    className="bg-transparent border-b border-white/5 py-1 text-[11px] outline-none"
                    placeholder="Výchozí hodnota..."
                  />
                </div>
              </motion.div>
            )}

            {field.type === 'select' && (
              <div className="flex flex-col gap-3 pt-3 border-t border-white/5 mt-1">
                 <div className="flex justify-between items-center">
                   <span className="text-[9px] font-bold text-md-on-surface-variant/60 uppercase tracking-widest">{T.field_options}</span>
                   <button 
                    onClick={() => {
                      const newOptions = [...(field.options || []), { id: crypto.randomUUID(), label: '', color: UI_COLORS[0] }];
                      updateField(field.id!, { options: newOptions });
                    }}
                    className="text-[9px] font-bold text-md-primary uppercase px-2 py-1 bg-md-primary/5 rounded border border-md-primary/10"
                   >
                     + Možnost
                   </button>
                 </div>
                 
                 <div className="flex flex-col gap-2">
                   {field.options?.map((opt, idx) => (
                     <div key={opt.id} className="flex items-center gap-2 bg-white/[0.02] p-1.5 rounded-lg border border-white/[0.05]">
                        <input 
                          value={opt.label}
                          onChange={(e) => {
                            const newOpts = [...field.options!];
                            newOpts[idx].label = e.target.value;
                            updateField(field.id!, { options: newOpts });
                          }}
                          placeholder="Popis..."
                          className="flex-1 bg-transparent text-xs font-medium outline-none"
                        />
                        <div className="flex gap-1">
                          {UI_COLORS.slice(0, 4).map(c => (
                            <button 
                              key={c}
                              onClick={() => {
                                const newOpts = [...field.options!];
                                newOpts[idx].color = c;
                                updateField(field.id!, { options: newOpts });
                              }}
                              className={`w-4 h-4 rounded-full border border-white/20 transition-transform ${opt.color === c ? 'scale-125 border-white' : 'scale-100'}`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                        <button 
                          onClick={() => updateField(field.id!, { options: field.options!.filter(o => o.id !== opt.id) })}
                          className="p-1 px-1.5 text-red-400/60 transition-colors hover:text-red-400"
                        >
                          <Trash2 size={12} />
                        </button>
                     </div>
                   ))}
                 </div>
              </div>
            )}

            {field.type === 'formula' && (
              <div className="flex flex-col gap-3 pt-3 border-t border-white/5 mt-1">
                <span className="text-[9px] font-bold text-md-on-surface-variant/60 uppercase tracking-widest">{T.formula_setup}</span>
                <div className="grid grid-cols-3 gap-2">
                  <select 
                    value={field.formula?.fieldA}
                    onChange={(e) => updateField(field.id!, { formula: { ...field.formula!, fieldA: e.target.value } as FormulaConfig })}
                    className="bg-white/5 text-[10px] p-2 rounded-lg border border-white/5 font-bold truncate outline-none"
                  >
                    <option key="default" value="">Pole A</option>
                    {fields.filter(f => f.id !== field.id).map(f => (
                      <option key={f.id} value={f.id}>{f.name || 'Nepojmenované'}</option>
                    ))}
                  </select>
                  <select 
                    value={field.formula?.operator}
                    onChange={(e) => updateField(field.id!, { formula: { ...field.formula!, operator: e.target.value } as FormulaConfig })}
                    className="bg-md-primary/10 text-md-primary text-[10px] p-2 rounded-lg border border-md-primary/10 font-bold outline-none"
                  >
                    <option key="+" value="+">+</option>
                    <option key="-" value="-">-</option>
                    <option key="*" value="*">×</option>
                    <option key="/" value="/">÷</option>
                    <option key="%" value="%">%</option>
                    <option key="pow" value="pow">^y</option>
                    <option key="diff_h" value="diff_h">Δ Hodin</option>
                    <option key="diff_m" value="diff_m">Δ Minut</option>
                  </select>
                  <select 
                    value={field.formula?.fieldB}
                    onChange={(e) => updateField(field.id!, { formula: { ...field.formula!, fieldB: e.target.value } as FormulaConfig })}
                    className="bg-white/5 text-[10px] p-2 rounded-lg border border-white/5 font-bold truncate outline-none"
                  >
                    <option key="default" value="">Pole B</option>
                    {fields.filter(f => f.id !== field.id).map(f => (
                      <option key={f.id} value={f.id}>{f.name || 'Nepojmenované'}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="py-2 flex gap-3 pt-2">
        <button onClick={onCancel} className="md-btn-secondary flex-1">{T.cancel}</button>
        <button 
          onClick={() => {
            if (!name.trim()) return;
            onSave(name, icon, color, fields as any[]);
          }}
          className="md-btn-primary flex-[2]"
        >
          {T.save}
        </button>
      </div>
    </motion.div>
  );
}

function GlassSelect({ value, options, onChange, placeholder }: { value: any, options: { label: string, value: any, color?: string }[], onChange: (val: any) => void, placeholder: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find(o => o.value === value);

  return (
    <div className="relative">
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="glass-input w-full py-3 px-4 rounded-xl flex items-center justify-between text-sm font-medium transition-all active:scale-[0.99]"
      >
        <span className={selectedOption ? 'text-md-on-surface' : 'text-md-on-surface-variant/40'}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown size={18} className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]"
            />
            <motion.div 
              initial={{ opacity: 0, y: 5, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5, scale: 0.98 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="absolute left-0 right-0 top-full mt-2 glass z-50 rounded-2xl border border-white/10 shadow-2xl overflow-hidden max-h-[300px] overflow-y-auto hide-scrollbar"
            >
              <div className="p-2 flex flex-col gap-1">
                {options.length === 0 ? (
                  <div className="p-4 text-center opacity-40 text-xs italic">Žádné možnosti</div>
                ) : (
                  options.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onChange(opt.value);
                        setIsOpen(false);
                      }}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition-all ${value === opt.value ? 'bg-md-primary/20 text-md-primary' : 'hover:bg-white/5 text-md-on-surface'}`}
                    >
                      <div className="flex items-center gap-2">
                        {opt.color && (
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: opt.color }} />
                        )}
                        <span className="text-xs font-semibold">{opt.label}</span>
                      </div>
                      {value === opt.value && <Check size={14} />}
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function ConfirmDialog({ title, message, onConfirm, onCancel }: { title: string, message: string, onConfirm: () => void, onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onCancel}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="glass w-full max-w-sm rounded-[32px] p-8 relative z-10 flex flex-col items-center text-center shadow-2xl border border-white/10"
      >
        <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center mb-6">
          <Trash2 size={32} />
        </div>
        <h3 className="text-xl font-bold text-md-on-surface mb-2">{title}</h3>
        <p className="text-sm text-md-on-surface-variant opacity-70 mb-8 leading-relaxed">
          {message}
        </p>
        <div className="flex flex-col w-full gap-3">
          <button 
            onClick={onConfirm}
            className="w-full py-4 bg-red-500 text-white rounded-2xl font-bold active:scale-[0.97] transition-all shadow-lg shadow-red-500/20"
          >
            Smazat navždy
          </button>
          <button 
            onClick={onCancel}
            className="w-full py-4 bg-white/5 text-md-on-surface rounded-2xl font-bold active:scale-[0.97] transition-all border border-white/5"
          >
            Zrušit
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function RecordFormView({ database, record, onSave, onCancel, allData }: { database: DatabaseSchema, record: DatabaseRecord | null, onSave: (d: any) => void, onCancel: () => void, allData: AppData }) {
  const [formData, setFormData] = useState<Record<string, any>>(() => {
    if (record) return record.data;
    const defaults: Record<string, any> = {};
    database.fields.forEach(f => {
      if (f.defaultValue !== undefined && f.defaultValue !== '') defaults[f.id] = f.defaultValue;
    });
    return defaults;
  });

  const updateVal = (fieldId: string, val: any) => {
    setFormData({ ...formData, [fieldId]: val });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-5 py-2"
    >
      {database.fields.map(field => (
        <div key={field.id} className="flex flex-col gap-1.5 px-0.5">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-bold px-1 text-md-primary uppercase tracking-widest flex items-center gap-1.5">
              <FieldIcon type={field.type} size={12} />
              {field.name}
              {field.required && <span className="text-red-400">*</span>}
            </label>
            {field.description && (
              <span className="text-[9px] text-white/40 italic px-1 truncate max-w-[150px]">{field.description}</span>
            )}
          </div>
          
          <div className="relative group">
            {field.prefix && (
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-white/30 pointer-events-none z-10">
                {field.prefix}
              </div>
            )}
            
            {field.type === 'text' && (
              <input 
                value={formData[field.id] || ''}
                onChange={(e) => updateVal(field.id, e.target.value)}
                className={`glass-input py-3 px-4 rounded-xl grayscale-0 transition-all ${field.prefix ? 'pl-8' : ''} ${field.suffix ? 'pr-8' : ''}`}
                placeholder="..."
              />
            )}

            {field.type === 'longtext' && (
              <textarea 
                value={formData[field.id] || ''}
                onChange={(e) => updateVal(field.id, e.target.value)}
                rows={3}
                className={`glass-input py-3 px-4 rounded-xl ${field.prefix ? 'pl-8' : ''} ${field.suffix ? 'pr-8' : ''}`}
                placeholder="..."
              />
            )}

            {field.type === 'number' && (
              <input 
                type="number"
                value={formData[field.id] || ''}
                onChange={(e) => updateVal(field.id, e.target.value)}
                className={`glass-input py-3 px-4 rounded-xl ${field.prefix ? 'pl-8' : ''} ${field.suffix ? 'pr-8' : ''}`}
              />
            )}

            {field.type === 'date' && (
              <div className="flex gap-2">
                <input 
                  type="date"
                  value={formData[field.id] || ''}
                  onChange={(e) => updateVal(field.id, e.target.value)}
                  className="glass-input px-4 py-3 rounded-xl block text-white flex-1"
                />
                <button 
                  onClick={() => updateVal(field.id, new Date().toISOString().split('T')[0])}
                  className="bg-md-primary/10 text-md-primary px-4 rounded-2xl text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95 border border-md-primary/20"
                >
                  {T.today}
                </button>
              </div>
            )}

            {field.type === 'time' && (
              <div className="flex gap-2">
                <input 
                  type="time"
                  value={formData[field.id] || ''}
                  onChange={(e) => updateVal(field.id, e.target.value)}
                  className="glass-input px-4 py-3 rounded-xl block text-white flex-1"
                />
                <button 
                  onClick={() => updateVal(field.id, new Date().toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit', hour12: false }))}
                  className="bg-md-primary/10 text-md-primary px-4 rounded-2xl text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95 border border-md-primary/20"
                >
                  {T.now}
                </button>
              </div>
            )}

            {field.type === 'datetime' && (
              <div className="flex gap-2">
                <input 
                  type="datetime-local"
                  value={formData[field.id] || ''}
                  onChange={(e) => updateVal(field.id, e.target.value)}
                  className="glass-input px-4 py-3 rounded-xl block text-white flex-1"
                />
                <button 
                  onClick={() => {
                    const now = new Date();
                    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
                    updateVal(field.id, now.toISOString().slice(0, 16));
                  }}
                  className="bg-md-primary/10 text-md-primary px-4 rounded-2xl text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95 border border-md-primary/20"
                >
                  {T.now}
                </button>
              </div>
            )}

            {field.type === 'formula' && field.formula && (
              <div className="md-input py-3 bg-md-primary/5 border-md-primary/20 text-md-primary font-bold">
                {field.prefix}{DatabaseEngine.evaluateFormula(field.formula, formData)}{field.suffix}
              </div>
            )}

            {field.type === 'select' && (
              <GlassSelect 
                value={formData[field.id]}
                options={field.options?.map(o => ({ label: o.label, value: o.label, color: o.color })) || []}
                onChange={(val) => updateVal(field.id, val)}
                placeholder="— Vyberte —"
              />
            )}

            {field.type === 'relation' && field.relation && (
              <GlassSelect 
                value={formData[field.id]}
                options={allData.records
                  .filter(r => r.databaseId === field.relation?.targetDatabaseId)
                  .map(r => {
                    const targetDb = allData.databases.find(db => db.id === r.databaseId);
                    const displayField = targetDb?.fields.find(f => f.id === field.relation?.displayFieldId) || targetDb?.fields[0];
                    return {
                      value: r.id,
                      label: displayField ? (r.data[displayField.id]?.toString().slice(0, 30) || r.id.slice(0, 8)) : r.id.slice(0, 8)
                    };
                  })}
                onChange={(val) => updateVal(field.id, val)}
                placeholder="— Propojit záznam —"
              />
            )}

            {field.type === 'toggle' && (
              <div 
                onClick={() => updateVal(field.id, !formData[field.id])}
                className={`md-input py-3 flex items-center justify-between cursor-pointer ${formData[field.id] ? 'bg-md-primary/10 border-md-primary/30' : ''}`}
              >
                <span className="text-xs font-bold uppercase tracking-wider">{formData[field.id] ? 'Zapnuto' : 'Vypnuto'}</span>
                <div className={`w-10 h-5 rounded-full transition-colors relative ${formData[field.id] ? 'bg-md-primary' : 'bg-white/10'}`}>
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${formData[field.id] ? 'left-5.5' : 'left-0.5'}`} />
                </div>
              </div>
            )}

            {field.type === 'auto_id' && (
              <div className="md-input py-3 opacity-60 bg-white/5 border-dashed font-mono text-xs">
                {record ? (formData[field.id] || '—') : 'Generováno automaticky...'}
              </div>
            )}

            {field.type === 'relation' && field.relation && (
              <div /> // Handled by GlassSelect above
            )}

            {field.suffix && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-white/30 pointer-events-none z-10">
                {field.suffix}
              </div>
            )}
          </div>
        </div>
      ))}

      <div className="py-6 flex gap-3 pt-4">
        <button onClick={onCancel} className="md-btn-secondary flex-1">{T.cancel}</button>
        <button 
          onClick={() => {
            const missing = database.fields.filter(f => f.required && !formData[f.id] && f.type !== 'auto_id');
            if (missing.length > 0) {
              console.log('Missing required fields:', missing.map(m => m.name));
              return;
            }
            onSave(formData);
          }}
          className="md-btn-primary flex-[2]"
        >
          {T.save}
        </button>
      </div>
    </motion.div>
  );
}

function RecordDetailView({ database, record, onEdit, onDelete, onDuplicate, onBack, allData }: { database: DatabaseSchema, record: DatabaseRecord, onEdit: () => void, onDelete: () => void, onDuplicate: () => void, onBack: () => void, allData: AppData }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col gap-5 py-2"
    >
      <div className="flex justify-between items-center mb-1">
        <button onClick={onBack} className="flex items-center gap-2 text-md-on-surface-variant font-bold text-[11px] uppercase tracking-wider ripple p-2 pl-0">
          <ArrowLeft size={16} /> {database.name}
        </button>
        <div className="flex gap-2">
          <button onClick={onDuplicate} className="p-2.5 bg-md-primary/10 text-md-primary rounded-xl active:scale-95 transition-all" title={T.duplicate}>
            <Copy size={18} />
          </button>
           <button onClick={onEdit} className="p-2.5 bg-md-primary/10 text-md-primary rounded-xl active:scale-95 transition-all">
            <Edit3 size={18} />
          </button>
          <button onClick={onDelete} className="p-2.5 bg-red-500/10 text-red-400 rounded-xl active:scale-95 transition-all border border-red-500/10">
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {database.fields.map(field => (
          <div key={field.id} className="glass-card flex flex-col gap-1 border border-white/5 p-3 rounded-xl overflow-hidden">
            <div className="flex justify-between items-center gap-1.5 mb-1 opacity-60">
              <div className="flex items-center gap-1.5">
                <FieldIcon type={field.type} size={12} />
                <span className="text-[9px] uppercase font-bold text-md-primary tracking-widest">{field.name}</span>
              </div>
              {field.description && (
                <span className="text-[8px] italic opacity-50 truncate max-w-[120px]">{field.description}</span>
              )}
            </div>
            <div className="text-base font-medium text-md-on-surface break-words">
              <RecordValue field={field} record={record} allData={allData} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2 px-1 flex flex-col gap-0.5 opacity-20">
        <span className="text-[9px] uppercase font-bold tracking-widest">Metadata záznamu</span>
        <span className="text-[10px] font-medium">Vytvořeno: {new Date(record.createdAt).toLocaleString()}</span>
        <span className="text-[10px] font-medium">Poslední změna: {new Date(record.updatedAt).toLocaleString()}</span>
      </div>
    </motion.div>
  );
}

function FieldIcon({ type, size = 18, className }: { type: FieldType, size?: number, className?: string }) {
  const icons: Record<FieldType, any> = {
    text: Type,
    longtext: FileText,
    number: Hash,
    date: Calendar,
    time: Clock,
    datetime: CalendarDays,
    toggle: ToggleRight,
    select: ChevronDown,
    formula: Calculator,
    auto_id: Pin,
    relation: Database
  };
  const Icon = icons[type] || Type;
  return <Icon size={size} className={className} />;
}
