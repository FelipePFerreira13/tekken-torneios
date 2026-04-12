import express from "express";
import cors from "cors";
import { PrismaClient } from "./generated/prisma/client.js";
import { z, ZodError } from "zod";
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import swaggerUi from "swagger-ui-express";

const connectionString = `${process.env.DATABASE_URL}`;

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const PORT = 8080;
const app = express();
app.use(cors());
app.use(express.json());

const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "API Tekken Torneios",
    version: "1.0.0",
    description: "Documentacao da API para torneios, confrontos e resultados.",
  },
  servers: [
    {
      url: `http://localhost:${PORT}`,
    },
  ],
  paths: {
    "/": {
      get: {
        summary: "Health check da API",
        responses: {
          200: {
            description: "API online",
          },
        },
      },
    },
    "/torneios": {
      get: {
        summary: "Lista todos os torneios",
        responses: {
          200: {
            description: "Lista de torneios",
          },
        },
      },
      post: {
        summary: "Cria um torneio",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["titulo", "data_inicio", "data_final", "premio"],
                properties: {
                  titulo: { type: "string", example: "Torneio Tekken SP" },
                  data_inicio: { type: "string", format: "date-time" },
                  data_final: { type: "string", format: "date-time" },
                  premio: { type: "number", example: 1000 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Torneio criado" },
          400: { description: "Dados invalidos" },
        },
      },
    },
    "/torneios/{id}/gerar-bracket": {
      post: {
        summary: "Gera confrontos (bracket) para um torneio",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["participantes"],
                properties: {
                  participantes: {
                    type: "array",
                    minItems: 2,
                    items: {
                      type: "object",
                      required: ["id", "personagem_id"],
                      properties: {
                        id: { type: "integer", example: 1 },
                        personagem_id: { type: "integer", example: 10 },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Confrontos gerados" },
          404: { description: "Torneio nao encontrado" },
          400: { description: "Dados invalidos" },
        },
      },
    },
    "/torneios/{id}/partidas": {
      get: {
        summary: "Lista partidas de um torneio",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: { description: "Lista de partidas do torneio" },
          404: { description: "Torneio nao encontrado" },
        },
      },
    },
    "/torneios/{id}/participantes": {
      get: {
        summary: "Lista participantes do torneio",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: { description: "Lista de participantes do torneio" },
          404: { description: "Torneio nao encontrado" },
        },
      },
    },
    "/torneios/{id}/personagens": {
      get: {
        summary: "Lista personagens usados no torneio",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: { description: "Lista de personagens do torneio" },
          404: { description: "Torneio nao encontrado" },
        },
      },
    },
    "/participantes": {
      post: {
        summary: "Cria um participante",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["nome"],
                properties: {
                  nome: { type: "string", example: "Player 1" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Participante criado" },
          400: { description: "Dados invalidos" },
        },
      },
    },
    "/personagens": {
      get: {
        summary: "Lista personagens cadastrados",
        responses: {
          200: { description: "Lista de personagens" },
        },
      },
    },
    "/personagens-multiplos": {
      post: {
        summary: "Cadastra personagens padrao em lote",
        responses: {
          201: { description: "Personagens cadastrados" },
        },
      },
    },
    "/rounds/{id}/vencedor": {
      patch: {
        summary: "Atualiza vencedor do round",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["vencedor_id"],
                properties: {
                  vencedor_id: { type: "integer", example: 1 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Vencedor atualizado" },
          400: { description: "Dados invalidos" },
          404: { description: "Round nao encontrado" },
        },
      },
    },
  },
};

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (req, res) => {
  res.json({ hello: "world" });
});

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
        personagem1_id: p1.personagem_id,
        personagem2_id: p2.personagem_id,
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
  titulo: z.string().min(2).max(200),
  data_inicio: z.string().datetime(),
  data_final: z.string().datetime(),
  premio: z.number().positive(),
});

const participanteDTO = z.object({
  nome: z.string().min(2).max(200),
});

const personagensDTO = z.array(
  z.object({
    nome: z.string().min(2).max(40),
  }),
);

const gerarBracketDTO = z.object({
  participantes: z
    .array(
      z.object({
        id: z.number().int().positive(),
        personagem_id: z.number().int().positive(),
      }),
    )
    .min(2),
});

app.get("/torneios", async (req, res) => {
  const torneios = await prisma.torneios.findMany();
  res.status(200).json(torneios);
});

app.post(
  "/torneios",
  withErrorHandler(
    withValidation(torneioDTO)(async (req, res) => {
      const torneio = await prisma.torneios.create({ data: req.body });
      res.status(201).json(torneio);
    }),
  ),
);

app.post(
  "/torneios/:id/gerar-bracket",
  withErrorHandler(
    withValidation(gerarBracketDTO)(async (req, res) => {
      const torneio_id = parseInt(req.params.id);

      const torneio = await prisma.torneios.findUnique({
        where: { id: torneio_id },
      });
      if (!torneio) {
        return res.status(404).json({ message: "Torneio não encontrado." });
      }

      const { participantes } = req.body;

      const ids = participantes.map((p) => Number(p.id));
      const encontrados = await prisma.participantes.findMany({
        where: { id: { in: ids } },
      });
      if (encontrados.length !== participantes.length) {
        return res
          .status(400)
          .json({ message: "Um ou mais participantes não encontrados." });
      }

      const personagemIds = participantes.map((p) => p.personagem_id);
      const personagens = await prisma.personagens.findMany({
        where: { id: { in: personagemIds } },
      });
      if (personagens.length !== new Set(personagemIds).size) {
        return res
          .status(400)
          .json({ message: "Um ou mais personagens não encontrados." });
      }

      const rounds = gerarRounds(participantes);

      await prisma.rounds_Torneio.createMany({
        data: rounds.map((r) => ({
          round: r.round,
          participante1_id: r.participante1_id,
          participante2_id: r.participante2_id,
          personagem1_id: r.personagem1_id,
          personagem2_id: r.personagem2_id,
          vencedor_id: r.vencedor_id ?? null,
          torneio_id,
        })),
      });

      const roundsCriados = await prisma.rounds_Torneio.findMany({
        where: { torneio_id },
        orderBy: { round: "asc" },
        include: {
          participante1: true,
          participante2: true,
          personagem1: true,
          personagem2: true,
        },
      });

      res.status(201).json(roundsCriados);
    }),
  ),
);

app.use((error, req, res, next) => {
  if (error instanceof ZodError) {
    return res.status(400).json(error.issues);
  }
  return res.status(500).json({ message: error.message });
});

app.listen(PORT, () =>
  console.log(
    `Server Online\nServer listening on port http://localhost:${PORT}`,
  ),
);

app.get("/torneios/:id/partidas", async (req, res) => {
  try {
    const torneio_id = parseInt(req.params.id);

    const torneio = await prisma.torneios.findUnique({
      where: { id: torneio_id },
    });
    if (!torneio) {
      return res.status(404).json({ message: "Torneio não encontrado." });
    }

    const matches = await prisma.rounds_Torneio.findMany({
      where: { torneio_id },
      orderBy: { round: "asc" },
      include: {
        participante1: true,
        participante2: true,
        personagem1: true,
        personagem2: true,
      },
    });

    const faseMap = {
      1: "Quartas de Final",
      2: "Semifinal",
      3: "Final",
    };

    const formatted = matches.map((match) => ({
      id: match.id,
      fase: faseMap[match.round] || `Round ${match.round}`,

      jogador1: {
        id: match.participante1?.id,
        nickname: match.participante1?.nome,
        personagem: match.personagem1?.nome,
      },

      jogador2: {
        id: match.participante2?.id,
        nickname: match.participante2?.nome,
        personagem: match.personagem2?.nome,
      },

      vencedor: match.vencedor_id
        ? match.vencedor_id === match.participante1_id
          ? match.participante1?.nome
          : match.participante2?.nome
        : null,

      status: match.vencedor_id ? "concluido" : "pendente",
    }));

    res.status(200).json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao buscar partidas do torneio" });
  }
});

app.get("/torneios/:id/participantes", async (req, res) => {
  try {
    const torneio_id = parseInt(req.params.id);

    const torneio = await prisma.torneios.findUnique({
      where: { id: torneio_id },
    });
    if (!torneio) {
      return res.status(404).json({ message: "Torneio não encontrado." });
    }

    const rounds = await prisma.rounds_Torneio.findMany({
      where: { torneio_id },
      select: {
        participante1_id: true,
        participante2_id: true,
      },
    });

    const participanteIds = [
      ...new Set(
        rounds.flatMap((r) => [r.participante1_id, r.participante2_id]),
      ),
    ];

    const participantes = await prisma.participantes.findMany({
      where: { id: { in: participanteIds } },
      orderBy: { id: "asc" },
    });

    res.status(200).json(participantes);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Erro ao buscar participantes do torneio" });
  }
});

app.get("/torneios/:id/personagens", async (req, res) => {
  try {
    const torneio_id = parseInt(req.params.id);

    const torneio = await prisma.torneios.findUnique({
      where: { id: torneio_id },
    });
    if (!torneio) {
      return res.status(404).json({ message: "Torneio não encontrado." });
    }

    const rounds = await prisma.rounds_Torneio.findMany({
      where: { torneio_id },
      select: {
        personagem1_id: true,
        personagem2_id: true,
      },
    });

    const personagemIds = [
      ...new Set(rounds.flatMap((r) => [r.personagem1_id, r.personagem2_id])),
    ];

    const personagens = await prisma.personagens.findMany({
      where: { id: { in: personagemIds } },
      orderBy: { id: "asc" },
    });

    res.status(200).json(personagens);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao buscar personagens do torneio" });
  }
});

app.post(
  "/participantes",
  withErrorHandler(
    withValidation(participanteDTO)(async (req, res) => {
      const participante = await prisma.participantes.create({
        data: req.body,
      });

      res.status(201).json(participante);
    }),
  ),
);

app.get("/personagens", async (req, res) => {
  const personagens = await prisma.personagens.findMany();
  res.status(200).json(personagens);
});

app.post(
  "/personagens-multiplos",
  withErrorHandler(async (req, res) => {
    const personagens = [
      { nome: "Alisa Bosconovitch" },
      { nome: "Anna Williams" },
      { nome: "Armor King" },
      { nome: "Asuka Kazama" },
      { nome: "Azucena Milagros" },
      { nome: "Bryan Fury" },
      { nome: "Claudio Serafino" },
      { nome: "Clive Rosfield" },
      { nome: "Devil Jin" },
      { nome: "Eddy Gordo" },
      { nome: "Fahkumram" },
      { nome: "Feng Wei" },
      { nome: "Heihachi Mishima" },
      { nome: "Hwoarang" },
      { nome: "JACK-8" },
      { nome: "Jin Kazama" },
      { nome: "Jun Kazama" },
      { nome: "Kazuya Mishima" },
      { nome: "King" },
      { nome: "Kuma" },
      { nome: "Lars Alexandersson" },
      { nome: "Lee Chaolan" },
      { nome: "Leo Kliesen" },
      { nome: "Leroy Smith" },
      { nome: "Lidia Sobieska" },
      { nome: "Lili De Rochefort" },
      { nome: "Ling Xiaoyu" },
      { nome: "Marshall Law" },
      { nome: "Miary Zo" },
      { nome: "Nina Williams" },
      { nome: "Panda" },
      { nome: "Paul Phoenix" },
      { nome: "Raven" },
      { nome: "Reina" },
      { nome: "Sergei Dragunov" },
      { nome: "Shaheen" },
      { nome: "Steve Fox" },
      { nome: "Victor Chevalier" },
      { nome: "Yoshimitsu" },
      { nome: "Zafina" },
    ];

    const result = await prisma.personagens.createMany({
      data: personagens,
      skipDuplicates: true,
    });

    res.status(201).json(result);
  }),
);

// app.post('/personagens',
//   withErrorHandler(
//     withValidation(participanteDTO)(async (req, res) => {
//       const personagem = await prisma.personagens.create({
//         data: req.body
//       });
//
//       res.status(201).json(personagem);
//     })
//   )
// );

const atualizarVencedorDTO = z.object({
  vencedor_id: z.number().int().positive(),
});

app.patch(
  "/rounds/:id/vencedor",
  withErrorHandler(
    withValidation(atualizarVencedorDTO)(async (req, res) => {
      const round_id = parseInt(req.params.id);
      const { vencedor_id } = req.body;

      const round = await prisma.rounds_Torneio.findUnique({
        where: { id: round_id },
      });

      if (!round) {
        return res.status(404).json({ message: "Round não encontrado." });
      }

      const participante = await prisma.participantes.findUnique({
        where: { id: vencedor_id },
      });

      if (!participante) {
        return res
          .status(400)
          .json({ message: "Participante não encontrado." });
      }

      if (
        vencedor_id !== round.participante1_id &&
        vencedor_id !== round.participante2_id
      ) {
        return res.status(400).json({
          message: "O vencedor deve ser um dos participantes do round.",
        });
      }

      const atualizado = await prisma.rounds_Torneio.update({
        where: { id: round_id },
        data: { vencedor_id },
      });

      res.status(200).json(atualizado);
    }),
  ),
);
