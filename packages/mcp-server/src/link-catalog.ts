import { DatabaseSync } from "node:sqlite";
import { mkdirSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import {
  type ChartLink,
  type ChartLinkSyncStatus,
  ChartLinkSchema,
} from "@open-thinkcell/contracts";

export interface LinkCatalogOptions {
  dbPath?: string;
}

export class LinkCatalog {
  private db: DatabaseSync;

  constructor(options?: LinkCatalogOptions) {
    const dbPath = options?.dbPath ?? resolve(process.cwd(), "data/links.db");

    if (dbPath !== ":memory:") {
      const parentDir = dirname(dbPath);
      if (!existsSync(parentDir)) {
        mkdirSync(parentDir, { recursive: true });
      }
    }

    this.db = new DatabaseSync(dbPath);
    this.initSchema();
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS chart_links (
        id TEXT PRIMARY KEY,
        presentation_path TEXT,
        slide_id TEXT,
        shape_id TEXT,
        chart_id TEXT,
        source_type TEXT,
        source_workbook TEXT,
        source_sheet TEXT,
        source_range TEXT,
        data_hash TEXT,
        sync_status TEXT,
        link_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_chart_links_pres ON chart_links(presentation_path);
      CREATE INDEX IF NOT EXISTS idx_chart_links_chart ON chart_links(chart_id);
    `);
  }

  public upsertLink(link: ChartLink, presentationPath?: string): void {
    // Validate with Zod before persistence
    const validated = ChartLinkSchema.parse(link);
    const presPath = presentationPath ?? validated.presentation.presentationId ?? "";
    const chartId = validated.chart.specSnapshot.id;
    const now = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO chart_links (
        id, presentation_path, slide_id, shape_id, chart_id,
        source_type, source_workbook, source_sheet, source_range,
        data_hash, sync_status, link_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        presentation_path = excluded.presentation_path,
        slide_id = excluded.slide_id,
        shape_id = excluded.shape_id,
        chart_id = excluded.chart_id,
        source_type = excluded.source_type,
        source_workbook = excluded.source_workbook,
        source_sheet = excluded.source_sheet,
        source_range = excluded.source_range,
        data_hash = excluded.data_hash,
        sync_status = excluded.sync_status,
        link_json = excluded.link_json,
        updated_at = excluded.updated_at
    `);

    stmt.run(
      validated.id,
      presPath,
      validated.presentation.slideId ?? null,
      validated.presentation.shapeId ?? null,
      chartId,
      validated.source.type,
      validated.source.workbookName ?? null,
      validated.source.worksheet ?? null,
      validated.source.range ?? null,
      validated.source.dataHash ?? null,
      validated.sync.status,
      JSON.stringify(validated),
      validated.createdAt ?? now,
      now
    );
  }

  public getLinkById(id: string): ChartLink | null {
    const stmt = this.db.prepare("SELECT link_json FROM chart_links WHERE id = ?");
    const row = stmt.get(id) as { link_json?: string } | undefined;
    if (!row || !row.link_json) return null;
    return ChartLinkSchema.parse(JSON.parse(row.link_json));
  }

  public getLinkByChartId(chartId: string, presentationPath?: string): ChartLink | null {
    let stmt: ReturnType<DatabaseSync["prepare"]>;
    let row: { link_json?: string } | undefined;

    if (presentationPath) {
      stmt = this.db.prepare(
        "SELECT link_json FROM chart_links WHERE chart_id = ? AND presentation_path = ? LIMIT 1"
      );
      row = stmt.get(chartId, presentationPath) as { link_json?: string } | undefined;
    } else {
      stmt = this.db.prepare("SELECT link_json FROM chart_links WHERE chart_id = ? LIMIT 1");
      row = stmt.get(chartId) as { link_json?: string } | undefined;
    }

    if (!row || !row.link_json) return null;
    return ChartLinkSchema.parse(JSON.parse(row.link_json));
  }

  public listLinks(presentationPath?: string): ChartLink[] {
    let stmt: ReturnType<DatabaseSync["prepare"]>;
    let rows: Array<{ link_json: string }>;

    if (presentationPath) {
      stmt = this.db.prepare("SELECT link_json FROM chart_links WHERE presentation_path = ?");
      rows = stmt.all(presentationPath) as unknown as Array<{ link_json: string }>;
    } else {
      stmt = this.db.prepare("SELECT link_json FROM chart_links");
      rows = stmt.all() as unknown as Array<{ link_json: string }>;
    }

    return rows.map((r) => ChartLinkSchema.parse(JSON.parse(r.link_json)));
  }

  public deleteLink(id: string): boolean {
    const stmt = this.db.prepare("DELETE FROM chart_links WHERE id = ?");
    stmt.run(id);
    return true;
  }

  public updateSyncStatus(
    id: string,
    status: ChartLinkSyncStatus,
    newHash?: string
  ): void {
    const link = this.getLinkById(id);
    if (!link) return;

    link.sync.status = status;
    link.sync.lastSyncedAt = new Date().toISOString();
    if (newHash) {
      link.source.dataHash = newHash;
    }

    this.upsertLink(link);
  }

  public close(): void {
    this.db.close();
  }
}
