import express from 'express';
import cors from 'cors';
import { PrismaClient } from './generated/prisma/client.js';
import { z, ZodError } from "zod";
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = `${process.env.DATABASE_URL}`;

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const PORT = 8080;
const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ hello: "world" });
});

// Cada participante agora carrega seu personagem_id junto
function gerarRounds(participantes, round = 1) {
  if (participantes.length <= 1) return [];

  const rounds = [];
  const proxima_rodada = [];

  for (let i = 0; i < participantes.length; i += 2) {
    const p1 = participantes[i];
    const p2 = participantes[i + 1];

    if (p2) {
      rounds.push({
        round,
        participante1_id: p1.id,
        participante2_id: p2.id,
        personagem1_id:   p1.personagem_id,
        personagem2_id:   p2.personagem_id,
      });
      proxima_rodada.push(p1);
    } else {
      proxima_rodada.push(p1); // bye
    }
  }

  return [...rounds, ...gerarRounds(proxima_rodada, round + 1)];
}

const withErrorHandler = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (err) {
    next(err);
  }
};

const withValidation = (schema) => (fn) => async (req, res, next) => {
  try {
    req.body = schema.parse(req.body);
    await fn(req, res, next);
  } catch (err) {
    next(err);
  }
};

const torneioDTO = z.object({
  titulo:      z.string().min(2).max(200),
  data_inicio: z.string().datetime(),
  data_final:  z.string().datetime(),
  premio:      z.number().positive(),
});

const participanteDTO = z.object({
  nome: z.string().min(2).max(200),
});

// DTO para gerar bracket — lista de { participante_id, personagem_id }
const gerarBracketDTO = z.object({
  participantes: z.array(
    z.object({
      id:           z.number().int().positive(),
      personagem_id: z.number().int().positive(),
    })
  ).min(2),
});

app.get('/torneios', async (req, res) => {
    const torneios = await prisma.torneios.findMany();
    res.status(200).json(torneios);
})

app.post('/torneios',
  withErrorHandler(
    withValidation(torneioDTO)(async (req, res) => {
      const torneio = await prisma.torneios.create({ data: req.body });
      res.status(201).json(torneio);
    })
  )
);

app.post('/torneios/:id/gerar-bracket',
  withErrorHandler(
    withValidation(gerarBracketDTO)(async (req, res) => {
      const torneio_id = parseInt(req.params.id);

      const torneio = await prisma.torneios.findUnique({ where: { id: torneio_id } });
      if (!torneio) {
        return res.status(404).json({ message: 'Torneio não encontrado.' });
      }

      const { participantes } = req.body; // [{ id, personagem_id }, ...]

      // Valida que todos os participantes existem
      const ids = participantes.map(p => p.id);
      const encontrados = await prisma.participantes.findMany({ where: { id: { in: ids } } });
      if (encontrados.length !== participantes.length) {
        return res.status(400).json({ message: 'Um ou mais participantes não encontrados.' });
      }

      // Valida que todos os personagens existem
      const personagemIds = participantes.map(p => p.personagem_id);
      const personagens = await prisma.personagens.findMany({ where: { id: { in: personagemIds } } });
      if (personagens.length !== new Set(personagemIds).size) {
        return res.status(400).json({ message: 'Um ou mais personagens não encontrados.' });
      }

      const rounds = gerarRounds(participantes);

      await prisma.rounds_Torneio.createMany({
        data: rounds.map(r => ({
          round:            r.round,
          participante1_id: r.participante1_id,
          participante2_id: r.participante2_id,
          personagem1_id:   r.personagem1_id,
          personagem2_id:   r.personagem2_id,
          vencedor_id:      null,
          torneio_id,
        })),
      });

      const roundsCriados = await prisma.rounds_Torneio.findMany({
        where:   { torneio_id },
        orderBy: { round: 'asc' },
        include: {
          participante1: true,
          participante2: true,
          personagem1:   true,
          personagem2:   true,
        },
      });

      res.status(201).json(roundsCriados);
    })
  )
);

app.use((error, req, res, next) => {
  if (error instanceof ZodError) {
    return res.status(400).json(error.issues);
  }
  return res.status(500).json({ message: error.message });
});

app.listen(PORT, () =>
  console.log(`Server Online\nServer listening on port http://localhost:${PORT}`)
);