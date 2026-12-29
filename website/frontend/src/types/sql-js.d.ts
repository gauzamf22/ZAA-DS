declare module "sql.js" {
  export interface SqlJsConfig {
    locateFile?: (file: string) => string;
  }
  export interface SqlJsQueryResult {
    columns: string[];
    values: unknown[][];
  }
  export class Database {
    constructor(data?: ArrayLike<number> | Uint8Array | null);
    exec(sql: string): SqlJsQueryResult[];
    close(): void;
  }
  export interface SqlJsStatic {
    Database: typeof Database;
  }
  export default function initSqlJs(config?: SqlJsConfig): Promise<SqlJsStatic>;
}
