export type FieldType = 'text' | 'longtext' | 'number' | 'date' | 'time' | 'datetime' | 'toggle' | 'select' | 'formula' | 'auto_id' | 'relation';
export type ViewMode = 'list' | 'table';
export type FormulaOperator = '+' | '-' | '*' | '/' | '%' | 'pow' | 'diff_h' | 'diff_m';
export type AppTheme = 'lavender' | 'emerald' | 'amber' | 'rose' | 'midnight' | 'volcano';

export interface SelectOption {
  id: string;
  label: string;
  color: string;
}

export interface FormulaConfig {
  fieldA: string;
  fieldB: string;
  operator: FormulaOperator;
}

export interface RelationConfig {
  targetDatabaseId: string;
  displayFieldId: string;
}

export interface AutoIdConfig {
  prefix: string;
  startNumber: number;
}

export interface FieldDefinition {
  id: string;
  name: string;
  type: FieldType;
  required: boolean;
  options?: SelectOption[]; // For 'select' type
  formula?: FormulaConfig; // For 'formula' type
  relation?: RelationConfig; // For 'relation' type
  autoId?: AutoIdConfig; // For 'auto_id' type
  prefix?: string;
  suffix?: string;
  defaultValue?: any;
  description?: string;
}

export interface DatabaseSchema {
  id: string;
  name: string;
  icon: string;
  color?: string;
  fields: FieldDefinition[];
  createdAt: number;
  lastAccessedAt?: number;
  isPinned?: boolean;
  viewMode?: ViewMode;
}

export interface DatabaseRecord {
  id: string;
  databaseId: string;
  data: Record<string, any>;
  createdAt: number;
  updatedAt: number;
}

export interface AppData {
  databases: DatabaseSchema[];
  records: DatabaseRecord[];
}
