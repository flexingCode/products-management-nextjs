import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'subcategories' })
export class SubcategoryOrmEntity {
  @PrimaryColumn({ type: 'varchar', length: 32 })
  code!: string;

  @Column({ name: 'category_code', type: 'varchar', length: 32 })
  categoryCode!: string;
}
