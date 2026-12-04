export class DatabaseConfig {
  connectionString(): string | undefined {
    return process.env.DATABASE_URL;
  }
}
