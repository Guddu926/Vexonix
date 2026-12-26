import SupportTicket from '../models/SupportTicket.model.js';
import User from '../models/User.model.js';
import Notification from '../models/Notification.model.js';
import ApiError from '../utils/ApiError.js';
import { emitToUser, emitToAdmins } from '../utils/socketEmitter.js';

// ===============================
// USER: CREATE TICKET
// ===============================
export const createTicket = async (userId, { subject, description, priority }) => {
  if (!subject || !description) {
    throw new ApiError(400, 'Subject and description are required');
  }

  const ticket = await SupportTicket.create({
    user: userId,
    subject: subject.trim(),
    description: description.trim(),
    priority: priority || 'medium',
    status: 'open',
  });

  // Notify user
  await Notification.create({
    user: userId,
    title: 'Support Ticket Created',
    message: `Your support ticket "${ticket.subject}" has been submitted.`,
    type: 'system',
    referenceId: ticket._id,
    referenceModel: 'SupportTicket',
  });

  // Socket events
  emitToUser(userId, 'ticket:created', {
    ticketId: ticket._id,
    subject: ticket.subject,
    status: ticket.status,
  });

  emitToAdmins('admin:ticket-created', {
    ticketId: ticket._id,
    userId,
    subject: ticket.subject,
    priority: ticket.priority,
  });

  return ticket;
};

// ===============================
// USER: GET MY TICKETS
// ===============================
export const getUserTickets = async (userId, status = null) => {
  const query = { user: userId };
  if (status) query.status = status;

  return await SupportTicket.find(query)
    .sort({ createdAt: -1 })
    .populate('replies.sender', 'name email role');
};

// ===============================
// USER/ADMIN: GET SINGLE TICKET
// ===============================
export const getTicketById = async (userId, ticketId, isAdmin = false) => {
  const query = isAdmin ? { _id: ticketId } : { _id: ticketId, user: userId };

  const ticket = await SupportTicket.findOne(query)
    .populate('user', 'name email')
    .populate('assignedTo', 'name email')
    .populate('replies.sender', 'name email role');

  if (!ticket) throw new ApiError(404, 'Ticket not found');
  return ticket;
};

// ===============================
// USER/ADMIN: REPLY TO TICKET
// ===============================
export const replyToTicket = async (userId, userRole, ticketId, message) => {
  if (!message || !message.trim()) {
    throw new ApiError(400, 'Message is required');
  }

  const ticket = await SupportTicket.findById(ticketId);
  if (!ticket) throw new ApiError(404, 'Ticket not found');

  // Permission check
  if (userRole !== 'admin' && ticket.user.toString() !== userId.toString()) {
    throw new ApiError(403, 'Not authorized to reply to this ticket');
  }

  // Agar closed/resolved hai, toh reopen
  if (ticket.status === 'closed' || ticket.status === 'resolved') {
    ticket.status = 'open';
  }

  ticket.replies.push({
    sender: userId,
    senderRole: userRole === 'admin' ? 'admin' : 'member',
    message: message.trim(),
  });

  // Agar admin reply kar raha hai, toh assignedTo set karo
  if (userRole === 'admin') {
    ticket.assignedTo = userId;
    if (ticket.status === 'open') ticket.status = 'in-progress';
  }

  await ticket.save();

  // Notifications
  if (userRole === 'admin') {
    await Notification.create({
      user: ticket.user,
      title: 'Support Reply',
      message: `Admin replied to your ticket "${ticket.subject}".`,
      type: 'system',
      referenceId: ticket._id,
      referenceModel: 'SupportTicket',
    });
  } else {
    // User replied → notify admins via socket
    emitToAdmins('admin:ticket-reply', {
      ticketId: ticket._id,
      userId,
      subject: ticket.subject,
    });
  }

  // Socket event
  if (userRole === 'admin') {
    emitToUser(ticket.user, 'ticket:reply', {
      ticketId: ticket._id,
      subject: ticket.subject,
      message: message.trim(),
      status: ticket.status,
    });
  }

  return ticket;
};

// ===============================
// ADMIN: GET ALL TICKETS
// ===============================
export const getAllTickets = async (status = null, priority = null) => {
  const query = {};
  if (status) query.status = status;
  if (priority) query.priority = priority;

  return await SupportTicket.find(query)
    .populate('user', 'name email')
    .populate('assignedTo', 'name email')
    .sort({ priority: -1, createdAt: -1 });
};

// ===============================
// ADMIN: UPDATE TICKET STATUS
// ===============================
export const updateTicketStatus = async (ticketId, status, adminId = null) => {
  const allowed = ['open', 'in-progress', 'resolved', 'closed'];
  if (!allowed.includes(status)) {
    throw new ApiError(400, 'Invalid status');
  }

  const ticket = await SupportTicket.findById(ticketId);
  if (!ticket) throw new ApiError(404, 'Ticket not found');

  ticket.status = status;
  if (status === 'resolved') ticket.resolvedAt = new Date();
  if (status === 'closed') ticket.closedAt = new Date();
  if (adminId && !ticket.assignedTo) ticket.assignedTo = adminId;

  await ticket.save();

  // Notify user
  await Notification.create({
    user: ticket.user,
    title: `Ticket ${status.toUpperCase()}`,
    message: `Your ticket "${ticket.subject}" is now ${status}.`,
    type: 'system',
    referenceId: ticket._id,
    referenceModel: 'SupportTicket',
  });

  emitToUser(ticket.user, 'ticket:status', {
    ticketId: ticket._id,
    status,
    subject: ticket.subject,
  });

  return ticket;
};