import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import type { TraceValue } from './lib/types';
import { CATEGORIES, MIN_DIFFICULTY, MAX_DIFFICULTY } from './lib/constants';

// カテゴリの enum。readonly タプルをそのまま渡す。
const categoryEnum = z.enum(CATEGORIES);

/**
 * トレースの1セル値スキーマ。
 * 配列が配列を含む（2次元配列）ため再帰的。z.lazy で自己参照を解決する。
 */
const traceValueSchema: z.ZodType<TraceValue> = z.lazy(() =>
  z.union([
    z.object({ kind: z.literal('number'), value: z.number() }),
    z.object({ kind: z.literal('string'), value: z.string() }),
    z.object({ kind: z.literal('boolean'), value: z.boolean() }),
    z.object({ kind: z.literal('undef') }),
    z.object({ kind: z.literal('array'), value: z.array(traceValueSchema) }),
  ]),
);

const traceStepSchema = z.object({
  step: z.number().int().positive(),
  line: z.number().int().positive(),
  // 列名→値。そのステップで埋めさせたい変数だけを持つ（疎）。
  values: z.record(z.string(), traceValueSchema),
});

const traceAnswerSchema = z.object({
  columns: z.array(z.string()),
  steps: z.array(traceStepSchema),
});

const problems = defineCollection({
  loader: glob({ base: './src/content/problems', pattern: '**/*.json' }),
  schema: z
    .object({
      id: z.string(),
      title: z.string(),
      difficulty: z.number().int().min(MIN_DIFFICULTY).max(MAX_DIFFICULTY),
      category: categoryEnum,
      code: z.string(),
      questionText: z.string(),
      // 多肢選択（choices + correctIndex）か、記述解答（expectedAnswer）のいずれか。
      choices: z.array(z.object({ text: z.string() })).optional(),
      correctIndex: z.number().int().nonnegative().optional(),
      expectedAnswer: z.string().optional(),
      traceAnswer: traceAnswerSchema.optional(),
      explanation: z.string(),
      // 関連解説の参照キー（references の id）。無ければ category で代替表示する。
      reference: z.string().optional(),
    })
    // 解答方式は「多肢選択」か「記述」のどちらか一方だけを指定させる。
    .refine(
      (p) =>
        (p.choices != null && p.correctIndex != null) !==
        (p.expectedAnswer != null),
      {
        message:
          '選択肢(choices と correctIndex) か 記述解答(expectedAnswer) のどちらか一方を指定してください',
      },
    ),
});

const references = defineCollection({
  loader: glob({ base: './src/content/references', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    category: categoryEnum.optional(),
    summary: z.string().optional(),
    // 早見表内での表示順。
    order: z.number().int().optional(),
  }),
});

export const collections = { problems, references };
