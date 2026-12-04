import { Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'categories' })
export class CategoryOrmEntity {
  @PrimaryColumn({ type: 'varchar', length: 32 })
  code!: string;
}
