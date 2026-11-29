export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface User {
  id: string | number;
  name: string;
  email: string;
  is_active?: boolean;
  organization_id?: string | number | null;
  permissions?: string[];
  roles?: Role[];
}

export interface Role {
  id: string;
  name: string;
  code: string;
  permissions?: Permission[];
}

export interface Permission {
  id: string;
  code: string;
  description: string;
}

export interface Organization {
  id: string;
  name: string;
  code: string;
  timezone: string;
}

export interface Material {
  id: string;
  code: string;
  name: string;
  description: string | null;
  is_active: boolean;
  category: MaterialCategory;
  category_id?: number;
  base_unit: Unit;
  base_unit_id?: string;
  organization_id: string;
}

export interface MaterialCategory {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  is_active: boolean;
}

export interface Unit {
  id: string;
  code: string;
  name: string;
  symbol: string;
  dimension?: string | null;
}

export interface Location {
  id: string;
  code: string;
  name: string;
  location_type: string;
  is_active: boolean;
}

export interface MaterialMovement {
  id: string;
  movement_number: string;
  movement_type: string;
  movement_date: string;
  status: 'draft' | 'posted' | 'reversed';
  reference_type?: string | null;
  reference_id?: string | null;
  created_by: string;
  posted_at: string | null;
  lines: MovementLine[];
}

export interface MovementLine {
  id: string;
  material: Material;
  material_id?: string;
  quantity: string | number;
  unit: Unit;
  unit_id?: string;
  from_location: Location | null;
  from_location_id?: string | null;
  to_location: Location | null;
  to_location_id?: string | null;
  unit_cost: string | null;
}

export interface ProductionRecord {
  id: string;
  production_number: string;
  process_code: string;
  production_date: string;
  status: 'draft' | 'finalized';
  created_by?: string;
  inputs: ProductionInput[];
  outputs: ProductionOutput[];
}

export interface ProductionInput {
  id: string;
  material: Material;
  material_id?: string;
  quantity: string | number;
  unit: Unit;
  unit_id?: string;
  source_movement_line_id?: string | null;
}

export interface ProductionOutput {
  id: string;
  output_name: string;
  output_type: 'product' | 'by_product' | 'waste';
  output_material: Material | null;
  output_material_id?: string | null;
  quantity: string | number;
  unit: Unit;
  unit_id?: string;
}

export interface MaterialBalance {
  material_id: number;
  material: Material;
  unit: string;
  opening: string | number;
  in: string | number;
  out: string | number;
  closing: string | number;
  period_start: string;
  period_end: string;
}

export interface MaterialFlow {
  id: string;
  flow_type: string;
  quantity: string | number;
  unit: Unit;
  source_entity_type?: string | null;
  source_entity_id?: string | null;
  calculation_version?: string | null;
  production_record?: ProductionRecord;
}

export interface MaterialLoss {
  id: string;
  loss_category: string;
  quantity: string | number;
  unit: Unit;
  valuation_amount?: string | number | null;
  method_version?: string | null;
  production_record_id?: string | null;
}

export interface MfcaAnalysis {
  id: number;
  analysis_number: string;
  period_start: string;
  period_end: string;
  scope_type: string;
  scope_id?: number | null;
  method_version: string;
  status: string;
  calculated_at: string | null;
  result_snapshot: Record<string, unknown> | null;
}

export interface Report {
  id: string;
  report_type: string;
  parameters: Record<string, unknown> | null;
  generated_at: string | null;
  status: string;
  file_path: string | null;
}

export interface AuditLog {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  actor_user_id: string | null;
  ip_address: string | null;
  created_at: string;
  user?: User;
}

export interface DashboardSummary {
  total_materials: number;
  active_materials: number;
  total_movements_this_month: number;
  total_production_this_month: number;
  low_stock_materials: number;
}

export interface MovementTrendItem {
  date: string;
  movements_count: number;
  production_count: number;
}
