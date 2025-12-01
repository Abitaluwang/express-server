import { Router } from 'express';
import * as authorController from '../controllers/authorController';

const router = Router();

router
  .route('/')
  .get(authorController.getAllAuthors)
  .post(authorController.createAuthor);

router
  .route('/:id')
  .get(authorController.getAuthor)
  .put(authorController.updateAuthor)
  .delete(authorController.deleteAuthor);
export default router;
