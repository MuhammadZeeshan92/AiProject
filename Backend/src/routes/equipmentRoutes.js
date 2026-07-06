import { Router } from 'express'
import { listEquipmentController } from '../controllers/equipmentController.js'

const router = Router()

router.get('/', listEquipmentController)

export default router
