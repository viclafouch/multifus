import { createFileRoute } from '@tanstack/react-router'
import { respondWithLlms } from '@/helpers/llms'

export const Route = createFileRoute('/es/llms.txt')({
  server: {
    handlers: {
      GET: () => {
        return respondWithLlms('es')
      }
    }
  }
})
