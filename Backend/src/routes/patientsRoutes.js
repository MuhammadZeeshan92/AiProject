import { Router } from 'express'
import { listPatientsController } from '../controllers/patientsController.js'

const router = Router()

router.get('/', listPatientsController)

export default router
