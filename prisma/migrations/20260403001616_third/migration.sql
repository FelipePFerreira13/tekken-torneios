/*
  Warnings:

  - Added the required column `personagem1_id` to the `Rounds_Torneio` table without a default value. This is not possible if the table is not empty.
  - Added the required column `personagem2_id` to the `Rounds_Torneio` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Rounds_Torneio" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "round" INTEGER NOT NULL,
    "participante1_id" INTEGER NOT NULL,
    "participante2_id" INTEGER NOT NULL,
    "vencedor_id" INTEGER NOT NULL,
    "personagem1_id" INTEGER NOT NULL,
    "personagem2_id" INTEGER NOT NULL,
    "torneio_id" INTEGER NOT NULL,
    CONSTRAINT "Rounds_Torneio_participante1_id_fkey" FOREIGN KEY ("participante1_id") REFERENCES "Participantes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Rounds_Torneio_participante2_id_fkey" FOREIGN KEY ("participante2_id") REFERENCES "Participantes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Rounds_Torneio_vencedor_id_fkey" FOREIGN KEY ("vencedor_id") REFERENCES "Participantes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Rounds_Torneio_id_fkey" FOREIGN KEY ("id") REFERENCES "Personagens" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Rounds_Torneio_id_fkey" FOREIGN KEY ("id") REFERENCES "Personagens" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Rounds_Torneio_torneio_id_fkey" FOREIGN KEY ("torneio_id") REFERENCES "Torneios" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Rounds_Torneio" ("id", "participante1_id", "participante2_id", "round", "torneio_id", "vencedor_id") SELECT "id", "participante1_id", "participante2_id", "round", "torneio_id", "vencedor_id" FROM "Rounds_Torneio";
DROP TABLE "Rounds_Torneio";
ALTER TABLE "new_Rounds_Torneio" RENAME TO "Rounds_Torneio";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
