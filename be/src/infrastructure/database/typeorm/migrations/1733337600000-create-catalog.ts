import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCatalog1733337600000 implements MigrationInterface {
  name = 'CreateCatalog1733337600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "categories" (
        "code" character varying(32) NOT NULL,
        CONSTRAINT "PK_categories" PRIMARY KEY ("code")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "subcategories" (
        "code" character varying(32) NOT NULL,
        "category_code" character varying(32) NOT NULL,
        CONSTRAINT "PK_subcategories" PRIMARY KEY ("code"),
        CONSTRAINT "FK_subcategories_category"
          FOREIGN KEY ("category_code") REFERENCES "categories" ("code")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "products" (
        "id" integer NOT NULL,
        "upc_code" bigint NOT NULL,
        "upc_description" text NOT NULL,
        "subcategory_code" character varying(32) NOT NULL,
        "date_added" TIMESTAMP WITH TIME ZONE,
        "updated_date" TIMESTAMP WITH TIME ZONE,
        "added_by" character varying(64) NOT NULL,
        "modified_by" character varying(64) NOT NULL,
        CONSTRAINT "PK_products" PRIMARY KEY ("id"),
        CONSTRAINT "FK_products_subcategory"
          FOREIGN KEY ("subcategory_code") REFERENCES "subcategories" ("code")
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_subcategories_category_code"
      ON "subcategories" ("category_code")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_products_subcategory_code"
      ON "products" ("subcategory_code")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "products"`);
    await queryRunner.query(`DROP TABLE "subcategories"`);
    await queryRunner.query(`DROP TABLE "categories"`);
  }
}
