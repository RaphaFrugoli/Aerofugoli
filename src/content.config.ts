import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Os nomes dos campos aqui são os mesmos do painel (.pages.yml).
export const CATEGORIAS = [
  'imoveis',
  'eventos',
  'mineracao-industrial',
  'fpv',
  'turismo',
  'publicidade',
] as const;

const trabalhos = defineCollection({
  loader: glob({ base: './src/content/trabalhos', pattern: '*.md' }),
  schema: ({ image }) =>
    z.object({
      titulo: z.string(),
      resumo: z.string().default(''),
      categorias: z.array(z.enum(CATEGORIAS)).min(1),
      cliente: z.string().optional(),
      cidade: z.string(),
      data: z.coerce.date(),
      capa: image(),
      capaAlt: z.string().default(''),
      video: z.string().optional(),
      galeria: z.array(image()).default([]),
      equipamento: z.string().optional(),
      destaque: z.boolean().default(false),
      ordem: z.number().default(0),
      exemplo: z.boolean().default(false),
    }),
});

const categorias = defineCollection({
  loader: glob({ base: './src/content/categorias', pattern: '*.md' }),
  schema: ({ image }) =>
    z.object({
      nome: z.string(),
      chamada: z.string(),
      descricao: z.string(),
      foto: image(),
      paraQuem: z.array(z.string()).default([]),
      entregas: z.array(z.string()).default([]),
      perguntas: z
        .array(z.object({ pergunta: z.string(), resposta: z.string() }))
        .default([]),
      mensagemWhatsApp: z.string(),
      ordem: z.number().default(0),
    }),
});

export const collections = { trabalhos, categorias };
