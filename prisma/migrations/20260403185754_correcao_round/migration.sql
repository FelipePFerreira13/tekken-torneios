-- DropForeignKey
ALTER TABLE "Rounds_Torneio" DROP CONSTRAINT "Rounds_Torneio_vencedor_id_fkey";

-- AlterTable
ALTER TABLE "Rounds_Torneio" ALTER COLUMN "vencedor_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Rounds_Torneio" ADD CONSTRAINT "Rounds_Torneio_vencedor_id_fkey" FOREIGN KEY ("vencedor_id") REFERENCES "Participantes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
