import express from 'express';
import {
  createString,
  getAllStrings,
  getStringByValue,
  deleteStringByValue,
  filterByNaturalLanguage,
} from '../controllers/string.controller.js';

const router = express.Router();

router.post('/strings', createString);

router.get('/strings/filter-by-natural-language', filterByNaturalLanguage);

router.get('/strings', getAllStrings);


router.get('/strings/:value', getStringByValue);

router.delete('/strings/:value', deleteStringByValue);


export default router;
