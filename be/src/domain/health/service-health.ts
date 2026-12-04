export type HealthState = 'up' | 'down';

export type ServiceHealth = {
  api: HealthState;
  database: HealthState;
};
