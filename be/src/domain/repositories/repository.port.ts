export interface RepositoryPort<T> {
  findById(id: string): Promise<T | null>;
}
