import { AppData, DatabaseSchema, DatabaseRecord, ViewMode } from '../types';

const STORAGE_KEY = 'memento_clone_data';

const initialData: AppData = {
  databases: [],
  records: [],
};

export const DatabaseEngine = {
  load(): AppData {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return initialData;
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse storage', e);
      return initialData;
    }
  },

  save(data: AppData) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  createDatabase(name: string, icon: string, color: string, fields: any[]): DatabaseSchema {
    const data = this.load();
    const newDb: DatabaseSchema = {
      id: crypto.randomUUID(),
      name,
      icon,
      color,
      fields,
      createdAt: Date.now(),
      lastAccessedAt: Date.now(),
      isPinned: false,
    };
    data.databases.push(newDb);
    this.save(data);
    return newDb;
  },

  updateDatabase(id: string, updates: Partial<DatabaseSchema>) {
    const data = this.load();
    const index = data.databases.findIndex(db => db.id === id);
    if (index !== -1) {
      data.databases[index] = { ...data.databases[index], ...updates };
      this.save(data);
    }
  },

  togglePin(id: string) {
    this.updateDatabase(id, { isPinned: !this.load().databases.find(db => db.id === id)?.isPinned });
  },

  setViewMode(id: string, viewMode: ViewMode) {
    this.updateDatabase(id, { viewMode });
  },

  markAccessed(id: string) {
    const data = this.load();
    const index = data.databases.findIndex(db => db.id === id);
    if (index !== -1) {
      data.databases[index].lastAccessedAt = Date.now();
      this.save(data);
    }
  },

  deleteDatabase(id: string) {
    const data = this.load();
    data.databases = data.databases.filter(db => db.id !== id);
    data.records = data.records.filter(rec => rec.databaseId !== id);
    this.save(data);
  },

  addRecord(databaseId: string, recordData: Record<string, any>): DatabaseRecord {
    const data = this.load();
    const db = data.databases.find(d => d.id === databaseId);
    
    // Handle Auto ID fields
    const finalData = { ...recordData };
    if (db) {
      db.fields.forEach(field => {
        if (field.type === 'auto_id' && field.autoId) {
          const recordsInDb = data.records.filter(r => r.databaseId === databaseId);
          const prefix = field.autoId.prefix || '';
          let maxNum = (field.autoId.startNumber || 1) - 1;

          recordsInDb.forEach(r => {
            const val = r.data[field.id];
            if (val && typeof val === 'string' && val.startsWith(prefix)) {
              const numPart = parseInt(val.substring(prefix.length));
              if (!isNaN(numPart) && numPart > maxNum) {
                maxNum = numPart;
              }
            }
          });
          
          finalData[field.id] = `${prefix}${maxNum + 1}`;
        }
      });
    }

    const newRecord: DatabaseRecord = {
      id: crypto.randomUUID(),
      databaseId,
      data: finalData,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    data.records.push(newRecord);
    this.save(data);
    return newRecord;
  },

  updateRecord(recordId: string, recordData: Record<string, any>) {
    const data = this.load();
    const index = data.records.findIndex(rec => rec.id === recordId);
    if (index !== -1) {
      data.records[index].data = recordData;
      data.records[index].updatedAt = Date.now();
      this.save(data);
    }
  },

  deleteRecord(recordId: string) {
    const data = this.load();
    data.records = data.records.filter(rec => rec.id !== recordId);
    this.save(data);
  },

  exportData(): string {
    return JSON.stringify(this.load(), null, 2);
  },

  importData(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.databases && parsed.records) {
        this.save(parsed);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Import failed', e);
      return false;
    }
  },

  evaluateFormula(formula: any, recordData: Record<string, any>): string | number {
    const { fieldA, fieldB, operator } = formula;
    const valA = recordData[fieldA];
    const valB = recordData[fieldB];

    const parseDate = (val: any) => {
      if (!val) return new Date(NaN);
      if (typeof val === 'string' && val.includes(':') && !val.includes('-')) {
        // Assume HH:mm time
        return new Date(`1970-01-01T${val}`);
      }
      return new Date(val);
    };

    if (operator === 'diff_h' || operator === 'diff_m') {
      const d1 = parseDate(valA);
      const d2 = parseDate(valB);
      if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return '—';
      
      const diffMs = Math.abs(d2.getTime() - d1.getTime());
      if (operator === 'diff_h') return (diffMs / (1000 * 60 * 60)).toFixed(1);
      return Math.floor(diffMs / (1000 * 60));
    }

    const nA = parseFloat(valA);
    const nB = parseFloat(valB);
    if (isNaN(nA) || isNaN(nB)) return '—';

    switch (operator) {
      case '+': return nA + nB;
      case '-': return nA - nB;
      case '*': return nA * nB;
      case '/': return nB === 0 ? 'Div0' : (nA / nB).toFixed(2);
      case '%': return nA % nB;
      case 'pow': return Math.pow(nA, nB).toFixed(2);
      default: return '—';
    }
  },

  duplicateRecord(recordId: string): DatabaseRecord | null {
    const data = this.load();
    const original = data.records.find(r => r.id === recordId);
    if (!original) return null;

    const newRecord: DatabaseRecord = {
      ...original,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    data.records.push(newRecord);
    this.save(data);
    return newRecord;
  },

  duplicateDatabase(dbId: string): DatabaseSchema | null {
    const data = this.load();
    const original = data.databases.find(db => db.id === dbId);
    if (!original) return null;

    const newDb: DatabaseSchema = {
      ...original,
      id: crypto.randomUUID(),
      name: `${original.name} (Kopie)`,
      createdAt: Date.now(),
      lastAccessedAt: Date.now(),
      isPinned: false
    };
    data.databases.push(newDb);
    this.save(data);
    return newDb;
  }
};
