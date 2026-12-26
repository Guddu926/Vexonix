import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as announcementService from '../services/announcement.service.js';

// ===============================
// USER ROUTES
// ===============================
export const getMyAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await announcementService.getUserAnnouncements(req.user._id);
  res.json(new ApiResponse(200, announcements, 'Announcements fetched'));
});

export const markAsRead = asyncHandler(async (req, res) => {
  const announcement = await announcementService.markAnnouncementAsRead(
    req.user._id,
    req.params.id
  );
  res.json(new ApiResponse(200, announcement, 'Announcement marked as read'));
});

// ===============================
// ADMIN ROUTES
// ===============================
export const createAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await announcementService.createAnnouncement(
    req.user._id,
    req.body
  );
  res.status(201).json(new ApiResponse(201, announcement, 'Announcement created'));
});

export const getAllAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await announcementService.getAllAnnouncements(
    Number(req.query.limit) || 50
  );
  res.json(new ApiResponse(200, announcements, 'Announcements fetched'));
});

export const updateAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await announcementService.updateAnnouncement(
    req.params.id,
    req.body
  );
  res.json(new ApiResponse(200, announcement, 'Announcement updated'));
});

export const deleteAnnouncement = asyncHandler(async (req, res) => {
  await announcementService.deleteAnnouncement(req.params.id);
  res.json(new ApiResponse(200, null, 'Announcement deleted'));
});