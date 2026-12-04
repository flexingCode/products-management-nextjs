import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsers1733337700000 implements MigrationInterface {
  name = 'CreateUsers1733337700000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "users" (
        "email" character varying(255) NOT NULL,
        "password" character varying(255) NOT NULL,
        "role" character varying(32) NOT NULL,
        CONSTRAINT "PK_users" PRIMARY KEY ("email"),
        CONSTRAINT "CHK_users_role" CHECK ("role" IN ('admin', 'manager'))
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
