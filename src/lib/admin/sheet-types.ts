/**
 * Shared shapes for the Excel bulk-import feature. Kept free of any Node-only
 * imports so the browser component (SheetImport.tsx) can import the types
 * without dragging read-excel-file / write-excel-file into the client bundle.
 */

export type SheetFieldType =
  | "text"
  | "textarea"
  | "richtext"
  | "number"
  | "date"
  | "datetime"
  | "boolean"
  | "select";

export interface SheetField {
  /** Real database column name (from the fixed schema — never user input). */
  name: string;
  /** Column title shown in the .xlsx header row. */
  header: string;
  type: SheetFieldType;
  required?: boolean;
  options?: string[];
  width?: number;
}

export interface SheetResource {
  key: string;
  label: string;
  table: string;
  /** Column a sheet row is matched on (slug / episode_no / question…). */
  identity: string;
  /** Column that must be present to create a brand-new row. */
  titleField: string;
  fields: SheetField[];
}

export type SheetRowAction = "created" | "updated" | "unchanged" | "failed";

export interface SheetRowResult {
  row: number;
  label: string;
  action: SheetRowAction;
  changed: string[];
  error: string | null;
}

export interface SheetReport {
  fileName: string;
  applied: boolean;
  columns: number;
  /** Column titles in the sheet that no admin field answers to. */
  ignored: string[];
  rowsWithoutData: number;
  results: SheetRowResult[];
  created: number;
  updated: number;
  unchanged: number;
  failed: number;
}
