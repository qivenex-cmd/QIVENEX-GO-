import { deps } from '../_shared/deps.ts'
import { checkHandler } from '../_shared/http.ts'

declare const Deno: { serve(handler: (req: Request) => Promise<Response>): void }

Deno.serve(checkHandler(deps))
