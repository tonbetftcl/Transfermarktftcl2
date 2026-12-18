import { z } from 'zod'

export const clubSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1, 'Название клуба обязательно').max(100),
  logo: z.string().max(10 * 1024 * 1024).optional().nullable()
    .refine(
      (val) => !val || val.startsWith('data:image/') || val.startsWith('http'),
      'Логотип должен быть data URL или https ссылкой'
    ),
  budget: z.number().int().min(0).default(0),
  coach_name: z.string().max(100).optional().nullable(),
})

export const clubUpdateSchema = clubSchema.partial().required({ name: true })

export const playerSchema = z.object({
  id: z.string().uuid().optional(),
  full_name: z.string().min(1, 'Имя игрока обязательно').max(100),
  position: z.enum(['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST', 'CF']),
  price: z.number().int().min(0).default(0),
  peak_price: z.number().int().min(0).default(0),
  club_id: z.string().uuid().nullable(),
  age: z.number().int().min(15).max(50).optional().nullable(),
})

export const playerUpdateSchema = playerSchema.partial().required({ full_name: true, position: true })

export const transferSchema = z.object({
  id: z.string().uuid().optional(),
  player_name: z.string().min(1, 'Имя игрока обязательно').max(100),
  from_club: z.string().min(1).max(100).default('Свободный агент'),
  to_club: z.string().min(1, 'Выберите клуб назначения').max(100),
  fee: z.number().int().min(0).default(0),
  type: z.enum(['transfer', 'loan', 'free']).default('transfer'),
  seasons: z.number().int().min(1).max(10).optional().nullable(),
})

export const transferUpdateSchema = transferSchema.partial().required({ player_name: true, to_club: true })

export function validateBody<T>(schema: z.ZodSchema<T>, body: unknown): { success: true; data: T } | { success: false; error: string } {
  const result = schema.safeParse(body)
  if (!result.success) {
    const errors = result.error.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ')
    return { success: false, error: errors }
  }
  return { success: true, data: result.data }
}