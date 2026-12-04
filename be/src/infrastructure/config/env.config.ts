export class EnvConfig {
  readonly port: number;

  constructor() {
    const parsed = Number(process.env.PORT ?? '3000');
    this.port = Number.isInteger(parsed) && parsed > 0 ? parsed : 3000;
  }
}
