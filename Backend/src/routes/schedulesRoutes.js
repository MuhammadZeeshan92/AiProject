import { Router } from 'express'
import { listSchedulesController } from '../controllers/schedulesController.js'

const router = Router()

router.get('/', listSchedulesController)

export default router
