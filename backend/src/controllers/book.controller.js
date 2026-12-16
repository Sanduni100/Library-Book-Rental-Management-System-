import { BadRequestError, NotFoundError } from '../errors/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as bookService from '../services/book.service.js';
import { streamCover } from '../services/cover.service.js';
import { bookSchema, listBooksQuerySchema, updateBookSchema } from '../validators/book.validator.js';

export const listBooks = asyncHandler(async (req, res) => {
  res.json(await bookService.listBooks(listBooksQuerySchema.parse(req.query)));
});

export const getBook = asyncHandler(async (req, res) => {
  res.json({ book: await bookService.getBookById(req.params.id) });
});

export const getCover = asyncHandler(async (req, res) => {
  const coverId = await bookService.getCoverImageId(req.params.id);
  if (!(await streamCover(coverId, res))) throw new NotFoundError('Cover not found');
});

export const createBook = asyncHandler(async (req, res) => {
  if (!req.file) throw new BadRequestError('A cover image is required');
  const book = await bookService.createBook(bookSchema.parse(req.body), req.file);
  res.status(201).json({ book });
});

export const updateBook = asyncHandler(async (req, res) => {
  const book = await bookService.updateBook(req.params.id, updateBookSchema.parse(req.body), req.file);
  res.json({ book });
});

export const deleteBook = asyncHandler(async (req, res) => {
  await bookService.deleteBook(req.params.id);
  res.status(204).end();
});
