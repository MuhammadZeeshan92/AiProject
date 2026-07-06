import { Router } from 'express'
import { listDoctorsController } from '../controllers/doctorsController.js'

const router = Router()

router.get('/', listDoctorsController)

export default router
