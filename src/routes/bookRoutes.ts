import express from 'express';
import {
    createBook,
    getAllBooks,
    getBook,
    updateBook,
    deleteBook,
    addPage,
    updatePage,
    deletePage,
    getPages
} from '../controllers/bookController';

const router = express.Router();

// Book CRUD
router.post('/', createBook);
router.get('/', getAllBooks);
router.get('/:id', getBook);
router.put('/:id', updateBook);
router.delete('/:id', deleteBook);

// Page Management
router.post('/:id/pages', addPage);
router.get('/:id/pages', getPages);
router.put('/:id/pages/:pageNumber', updatePage);
router.delete('/:id/pages/:pageNumber', deletePage);

export default router;




