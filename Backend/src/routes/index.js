import { Router } from 'express'
import doctorsRoutes from './doctorsRoutes.js'
import patientsRoutes from './patientsRoutes.js'
import roomsRoutes from './roomsRoutes.js'
import equipmentRoutes from './equipmentRoutes.js'
import schedulesRoutes from './schedulesRoutes.js'
import scheduleRoutes from './scheduleRoutes.js'

const router = Router()

router.use('/doctors', doctorsRoutes)
router.use('/patients', patientsRoutes)
router.use('/rooms', roomsRoutes)
router.use('/equipment', equipmentRoutes)
router.use('/schedules', schedulesRoutes)
router.use('/schedule', scheduleRoutes)

export default router
