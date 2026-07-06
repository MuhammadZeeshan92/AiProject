import { Router } from 'express'
import { listRoomsController } from '../controllers/roomsController.js'

const router = Router()

router.get('/', listRoomsController)

export default router
