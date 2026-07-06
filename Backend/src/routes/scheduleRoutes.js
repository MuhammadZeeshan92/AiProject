import { Router } from 'express'
import {
  createScheduleController,
  modifyScheduleController,
  removeScheduleController,
} from '../controllers/schedulesController.js'

const router = Router()

router.post('/', createScheduleController)
router.put('/:id', modifyScheduleController)
router.delete('/:id', removeScheduleController)

export default router
