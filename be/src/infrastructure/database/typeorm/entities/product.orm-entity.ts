import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'products' })
export class ProductOrmEntity {
  @PrimaryColumn({ type: 'int' })
  id!: number;

  @Column({ name: 'upc_code', type: 'bigint' })
  upcCode!: string;

  @Column({ name: 'upc_description', type: 'text' })
  upcDescription!: string;

  @Column({ name: 'subcategory_code', type: 'varchar', length: 32 })
  subcategoryCode!: string;

  @Column({ name: 'date_added', type: 'timestamptz', nullable: true })
  dateAdded!: Date | null;

  @Column({ name: 'updated_date', type: 'timestamptz', nullable: true })
  updatedDate!: Date | null;

  @Column({ name: 'added_by', type: 'varchar', length: 64 })
  addedBy!: string;

  @Column({ name: 'modified_by', type: 'varchar', length: 64 })
  modifiedBy!: string;
}
