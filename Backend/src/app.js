import cors from 'cors'
import express from 'express'
import { requestLogger } from './middleware/requestLogger.js'
import { notFound } from './middleware/notFound.js'
import { errorHandler } from './middleware/errorHandler.js'
import apiRoutes from './routes/index.js'

const app = express()
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173'

app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  }),
)
app.use(express.json())
app.use(requestLogger)
app.use('/api', apiRoutes)
app.get('/health', (_request, response) => {
  response.status(200).json({ success: true, message: 'SmartOR AI backend is running', data: {} })
})
app.use(notFound)
app.use(errorHandler)

export default app
