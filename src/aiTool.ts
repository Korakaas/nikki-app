import { CorrectionFailure, obj, postApi, type ApiResponse } from './api'
import type { Settings } from './types'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface ToolDef {
  name: string
  description: string
  input_schema: Record<string, unknown>
}

/**
 * Les modèles actuels réfléchissent avant de répondre, et cette réflexion compte dans max_tokens.
 * C'est un plafond : seuls les jetons réellement utilisés sont facturés.
 */
export const THINKING_ROOM = 3000

/** Le bloc de l'outil, s'il y est. Une réponse coupée n'est jamais acceptée, même à moitié remplie. */
export function toolBlock(r: ApiResponse, name: string) {
  if (r.stop_reason === 'max_tokens') throw new CorrectionFailure('format', 'La réponse a été coupée. Réessaie.')
  return r.content?.find((b) => b.type === 'tool_use' && b.name === name)
}

/**
 * Un appel à un outil Claude, avec le modèle léger d'abord (bien moins cher) puis le modèle
 * principal s'il échoue : erreur, réponse coupée, ou contenu que `read` refuse.
 * Une seule nouvelle tentative si la réponse n'appelle pas l'outil.
 * `answerTokens` est la place de la réponse seule ; chaque appel est compté dans le mois (voir postApi).
 */
export async function callTool<T>(
  settings: Settings,
  tool: ToolDef,
  system: string,
  userContent: string | ChatMessage[],
  answerTokens: number,
  read: (input: Record<string, unknown>) => T,
): Promise<T> {
  const light = settings.lightModel?.trim()
  if (light && light !== settings.model) {
    try {
      return await callWith(settings, light, tool, system, userContent, answerTokens, read)
    } catch {
      // on retente avec le modèle principal
    }
  }
  return callWith(settings, settings.model, tool, system, userContent, answerTokens, read)
}

async function callWith<T>(
  settings: Settings,
  model: string,
  tool: ToolDef,
  system: string,
  userContent: string | ChatMessage[],
  answerTokens: number,
  read: (input: Record<string, unknown>) => T,
): Promise<T> {
  const body = (retry: boolean) => ({
    model,
    max_tokens: answerTokens + THINKING_ROOM,
    system:
      system +
      (retry ? `\n\nIMPORTANT : ta réponse précédente n'appelait pas l'outil. Appelle maintenant ${tool.name}, sans autre texte.` : ''),
    tools: [tool],
    tool_choice: { type: 'auto' },
    messages: typeof userContent === 'string' ? [{ role: 'user', content: userContent }] : userContent,
  })
  const find = (r: ApiResponse) => toolBlock(r, tool.name)
  let block = find(await postApi(settings, body(false)))
  if (!block) block = find(await postApi(settings, body(true)))
  if (!block) throw new CorrectionFailure('format', "La réponse n'a pas le bon format.")
  return read(obj(block.input))
}
