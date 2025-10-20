import express from 'express';
import {
  createString,
  getAllStrings,
  getStringByValue,
  deleteStringByValue,
} from '../controllers/string.controller.js';

const router = express.Router();

router.route('/').post(createString).get(getAllStrings);
router.route('/:value').get(getStringByValue).delete(deleteStringByValue);

export default router;
