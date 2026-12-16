import { asyncHandler } from '../utils/asyncHandler.js';
import * as cartService from '../services/cart.service.js';
import { bulkItemsSchema, cartItemSchema, parseValidItems, quantitySchema } from '../validators/cart.validator.js';

export const getCart = asyncHandler(async (req, res) => {
  res.json(await cartService.getCart(req.user._id));
});

export const addItem = asyncHandler(async (req, res) => {
  const cart = await cartService.addItem(req.user._id, cartItemSchema.parse(req.body));
  res.status(201).json(cart);
});

export const updateItem = asyncHandler(async (req, res) => {
  const { quantity } = quantitySchema.parse(req.body);
  res.json(await cartService.updateItemQuantity(req.user._id, req.params.itemId, quantity));
});

export const removeItem = asyncHandler(async (req, res) => {
  res.json(await cartService.removeItem(req.user._id, req.params.itemId));
});

export const clearCart = asyncHandler(async (req, res) => {
  res.json(await cartService.clearCart(req.user._id));
});

export const mergeCart = asyncHandler(async (req, res) => {
  const items = parseValidItems(bulkItemsSchema.parse(req.body).items);
  res.json(await cartService.mergeGuestItems(req.user._id, items));
});

export const previewCart = asyncHandler(async (req, res) => {
  const items = parseValidItems(bulkItemsSchema.parse(req.body).items);
  res.json(await cartService.previewGuestItems(items));
});
