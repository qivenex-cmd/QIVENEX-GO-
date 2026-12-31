import { deps } from '../_shared/deps.ts'
import { startHandler } from '../_shared/http.ts'

declare const Deno: { serve(handler: (req: Request) => Promise<Response>): void }

Deno.serve(startHandler(deps))
