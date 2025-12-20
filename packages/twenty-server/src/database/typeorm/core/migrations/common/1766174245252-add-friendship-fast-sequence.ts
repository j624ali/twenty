import { MigrationInterface, QueryRunner } from "typeorm";

export class AddFriendshipFastSequence1766174245252 implements MigrationInterface {
    name = 'AddFriendshipFastSequence1766174245252'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "core"."friendshipFastSequence" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "workspaceId" uuid NOT NULL, "entityType" character varying NOT NULL, "currentValue" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "IDX_FRIENDSHIP_FAST_SEQUENCE_WORKSPACE_ID_ENTITY_TYPE" UNIQUE ("workspaceId", "entityType"), CONSTRAINT "PK_27dd8cbb6c7166d84b105285869" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_FRIENDSHIP_FAST_SEQUENCE_WORKSPACE_ID" ON "core"."friendshipFastSequence" ("workspaceId") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "core"."IDX_FRIENDSHIP_FAST_SEQUENCE_WORKSPACE_ID"`);
        await queryRunner.query(`DROP TABLE "core"."friendshipFastSequence"`);
    }

}
