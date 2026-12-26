import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as supportTicketService from '../services/supportTicket.service.js';

// ===============================
// USER
// ===============================
export const createTicket = asyncHandler(async (req, res) => {
  const ticket = await supportTicketService.createTicket(req.user._id, req.body);
  res.status(201).json(new ApiResponse(201, ticket, 'Ticket created successfully'));
});

export const getMyTickets = asyncHandler(async (req, res) => {
  const tickets = await supportTicketService.getUserTickets(req.user._id, req.query.status);
  res.json(new ApiResponse(200, tickets, 'Tickets fetched'));
});

export const getTicket = asyncHandler(async (req, res) => {
  const ticket = await supportTicketService.getTicketById(
    req.user._id,
    req.params.id,
    req.user.role === 'admin'
  );
  res.json(new ApiResponse(200, ticket, 'Ticket fetched'));
});

export const replyTicket = asyncHandler(async (req, res) => {
  const ticket = await supportTicketService.replyToTicket(
    req.user._id,
    req.user.role,
    req.params.id,
    req.body.message
  );
  res.json(new ApiResponse(200, ticket, 'Reply added'));
});

// ===============================
// ADMIN
// ===============================
export const getAllTickets = asyncHandler(async (req, res) => {
  const tickets = await supportTicketService.getAllTickets(
    req.query.status,
    req.query.priority
  );
  res.json(new ApiResponse(200, tickets, 'All tickets fetched'));
});

export const updateStatus = asyncHandler(async (req, res) => {
  const ticket = await supportTicketService.updateTicketStatus(
    req.params.id,
    req.body.status,
    req.user._id
  );
  res.json(new ApiResponse(200, ticket, 'Ticket status updated'));
});