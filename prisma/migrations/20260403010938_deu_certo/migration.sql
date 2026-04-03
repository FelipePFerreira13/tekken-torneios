-- CreateTable
CREATE TABLE "Torneios" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "data_inicio" TIMESTAMP(3) NOT NULL,
    "data_final" TIMESTAMP(3) NOT NULL,
    "premio" DECIMAL(65,30) NOT NULL,

    CONSTRAINT "Torneios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Personagens" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "Personagens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Rounds_Torneio" (
    "id" SERIAL NOT NULL,
    "round" INTEGER NOT NULL,
    "participante1_id" INTEGER NOT NULL,
    "participante2_id" INTEGER NOT NULL,
    "vencedor_id" INTEGER NOT NULL,
    "personagem1_id" INTEGER NOT NULL,
    "personagem2_id" INTEGER NOT NULL,
    "torneio_id" INTEGER NOT NULL,

    CONSTRAINT "Rounds_Torneio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Participantes" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "Participantes_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Rounds_Torneio" ADD CONSTRAINT "Rounds_Torneio_participante1_id_fkey" FOREIGN KEY ("participante1_id") REFERENCES "Participantes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rounds_Torneio" ADD CONSTRAINT "Rounds_Torneio_participante2_id_fkey" FOREIGN KEY ("participante2_id") REFERENCES "Participantes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rounds_Torneio" ADD CONSTRAINT "Rounds_Torneio_vencedor_id_fkey" FOREIGN KEY ("vencedor_id") REFERENCES "Participantes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rounds_Torneio" ADD CONSTRAINT "Rounds_Torneio_personagem1_id_fkey" FOREIGN KEY ("personagem1_id") REFERENCES "Personagens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rounds_Torneio" ADD CONSTRAINT "Rounds_Torneio_personagem2_id_fkey" FOREIGN KEY ("personagem2_id") REFERENCES "Personagens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rounds_Torneio" ADD CONSTRAINT "Rounds_Torneio_torneio_id_fkey" FOREIGN KEY ("torneio_id") REFERENCES "Torneios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
