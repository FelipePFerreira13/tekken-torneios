-- CreateTable
CREATE TABLE "Torneios" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titulo" TEXT NOT NULL,
    "data_inicio" DATETIME NOT NULL,
    "data_final" DATETIME NOT NULL,
    "premio" DECIMAL NOT NULL
);

-- CreateTable
CREATE TABLE "Participantes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Personagens" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Rounds_Torneio" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "round" INTEGER NOT NULL,
    "participante1_id" INTEGER NOT NULL,
    "participante2_id" INTEGER NOT NULL,
    "torneio_id" INTEGER NOT NULL,
    CONSTRAINT "Rounds_Torneio_participante1_id_fkey" FOREIGN KEY ("participante1_id") REFERENCES "Participantes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Rounds_Torneio_participante2_id_fkey" FOREIGN KEY ("participante2_id") REFERENCES "Participantes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Rounds_Torneio_torneio_id_fkey" FOREIGN KEY ("torneio_id") REFERENCES "Torneios" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
