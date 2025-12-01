import {Request,Response,NextFunction} from 'express';
import Author from '../models/Author';
import { AppError } from '../middlewares/error.middleware';


export const createAuthor = async ( //async function to handle the creation of a new author.
    req: Request,
     res: Response,
    next: NextFunction
) => {
    try { //try-catch block to handle errors
        const author = await Author.create(req.body); //req.body contains the data sent by the client to create a new author.
        res.status(201).json({
            status: 'success',
            data: { author }
        });
    } catch (error) {
        next(error);
    }
};

export const getAllAuthors = async ( //async function to get all authors from the database.
    req: Request, //request object
    res: Response, //response object
    next: NextFunction  //next function to pass errors to the error handling middleware
) => {
    try {
        const authors = await Author.find();    //get all authors from MongoDB
        res.status(200).json({ //send response
            status: 'success',
            results: authors.length, //number of authors
            data: { authors } //send authors as json response
        });
    } catch (error) {
        next(error);
    }   };
export const getAuthor = async ( //async function to get a single author by ID
    req: Request,
    res: Response,
    next: NextFunction
  )=> {

    try {
        const author = await Author.findById(req.params.id); //find author by id
        if (!author) { //if author not found, send 404 error
            return next(new AppError('No author found with that ID', 404));
        }
        res.status(200).json({ //send response
            status: 'success',
            data: { author } //send author as json response
        });
    }catch(error){
        next(error);
    }
    };
export const updateAuthor = async (   //async function to update an author by ID
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const author = await Author.findByIdAndUpdate  
(req.params.id, req.body, { new: true, runValidators: true }); //find author by id and update
        if (!author) { 
            return next(new AppError('No author found with that ID', 404));
        }   
        res.status(200).json({
            status: 'success',
            data: { author }
        });
    }   
    catch (error) {
        next(error);
    }   
};
export const deleteAuthor = async ( //async function to delete an author by ID
    req: Request,
    res: Response,  
    next: NextFunction
) => {
    try {   
        const author = await Author.findByIdAndDelete(req.params.id);   //find author by id and delete
        if (!author) {
            return next(new AppError('No author found with that ID', 404));
        }
        res.status(204).json({
            status: 'success',
            data: null
        });
    } catch (error) {
        next(error);
    }
    };
