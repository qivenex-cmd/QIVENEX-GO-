import { deps } from '../_shared/deps.ts'
import { webhookHandler } from '../_shared/http.ts'

declare const Deno: { serve(handler: (req: Request) => Promise<Response>): void }

Deno.serve(webhookHandler(deps))
