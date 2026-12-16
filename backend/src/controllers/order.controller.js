import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePaging } from '../utils/pagination.js';
import * as orderService from '../services/order.service.js';

export const checkout = asyncHandler(async (req, res) => {
  res.status(201).json(await orderService.checkout(req.user));
});

export const listMyOrders = asyncHandler(async (req, res) => {
  res.json(await orderService.listOrdersForUser(req.user._id, parsePaging(req.query)));
});

export const getOrder = asyncHandler(async (req, res) => {
  res.json({ order: await orderService.getOrderForUser(req.params.id, req.user) });
});

export const returnOrder = asyncHandler(async (req, res) => {
  res.json({ order: await orderService.returnOrder(req.params.id, req.user) });
});
