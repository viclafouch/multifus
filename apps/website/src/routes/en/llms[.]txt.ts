import { createFileRoute } from '@tanstack/react-router'
import { respondWithLlms } from '@/helpers/llms'

export const Route = createFileRoute('/en/llms.txt')({
  server: {
    handlers: {
      GET: () => {
        return respondWithLlms('en')
      }
    }
  }
})
