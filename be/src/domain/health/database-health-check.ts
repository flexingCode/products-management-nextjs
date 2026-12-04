export interface DatabaseHealthCheck {
  ping(): Promise<boolean>;
}
