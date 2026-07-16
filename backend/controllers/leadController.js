const asyncHandler = require('express-async-handler');
const { Parser } = require('json2csv');
const Lead = require('../models/Lead');

// Build a Mongo filter object from query params shared by list + export + stats
const buildFilter = (query) => {
  const filter = {};

  if (query.status) filter.status = query.status;
  if (query.source) filter.source = query.source;
  if (query.priority) filter.priority = query.priority;

  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
      { company: { $regex: query.search, $options: 'i' } },
      { phone: { $regex: query.search, $options: 'i' } },
    ];
  }

  return filter;
};

// @desc    List leads with search, filter, sort, pagination
// @route   GET /api/leads
// @access  Private
const getLeads = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const sortField = ['name', 'createdAt', 'status', 'priority'].includes(req.query.sortBy)
    ? req.query.sortBy
    : 'createdAt';
  const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

  const filter = buildFilter(req.query);

  const [leads, total] = await Promise.all([
    Lead.find(filter)
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limit)
      .populate('assignedTo', 'name email')
      .populate('notes.author', 'name'),
    Lead.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: leads,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

// @desc    Get a single lead
// @route   GET /api/leads/:id
// @access  Private
const getLeadById = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id)
    .populate('assignedTo', 'name email')
    .populate('notes.author', 'name');

  if (!lead) {
    res.status(404);
    throw new Error('Lead not found');
  }

  res.json({ success: true, data: lead });
});

// @desc    Create a lead
// @route   POST /api/leads
// @access  Private
const createLead = asyncHandler(async (req, res) => {
  const { name, email, phone, company, source, status, priority, assignedTo } = req.body;

  const lead = await Lead.create({
    name,
    email,
    phone,
    company,
    source,
    status,
    priority,
    assignedTo: assignedTo || req.admin._id,
    createdBy: req.admin._id,
  });

  res.status(201).json({ success: true, data: lead });
});

// @desc    Update a lead (including status changes)
// @route   PUT /api/leads/:id
// @access  Private
const updateLead = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'email', 'phone', 'company', 'source', 'status', 'priority', 'assignedTo'];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const lead = await Lead.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!lead) {
    res.status(404);
    throw new Error('Lead not found');
  }

  res.json({ success: true, data: lead });
});

// @desc    Delete a lead
// @route   DELETE /api/leads/:id
// @access  Private
const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findByIdAndDelete(req.params.id);

  if (!lead) {
    res.status(404);
    throw new Error('Lead not found');
  }

  res.json({ success: true, data: { id: req.params.id } });
});

// @desc    Add a follow-up note to a lead
// @route   POST /api/leads/:id/notes
// @access  Private
const addNote = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    res.status(404);
    throw new Error('Lead not found');
  }

  lead.notes.unshift({ text: req.body.text, author: req.admin._id });
  await lead.save();
  await lead.populate('notes.author', 'name');

  res.status(201).json({ success: true, data: lead.notes });
});

// @desc    Delete a note by its id (searches across leads since notes are embedded)
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = asyncHandler(async (req, res) => {
  const lead = await Lead.findOneAndUpdate(
    { 'notes._id': req.params.id },
    { $pull: { notes: { _id: req.params.id } } },
    { new: true }
  );

  if (!lead) {
    res.status(404);
    throw new Error('Note not found');
  }

  res.json({ success: true, data: { id: req.params.id } });
});

// @desc    Export the current filtered lead list as CSV
// @route   GET /api/leads/export/csv
// @access  Private
const exportLeadsCsv = asyncHandler(async (req, res) => {
  const filter = buildFilter(req.query);
  const leads = await Lead.find(filter).lean();

  const fields = ['name', 'email', 'phone', 'company', 'source', 'status', 'priority', 'createdAt'];
  const parser = new Parser({ fields });
  const csv = parser.parse(leads);

  res.header('Content-Type', 'text/csv');
  res.attachment(`leads-export-${Date.now()}.csv`);
  res.send(csv);
});

module.exports = {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  addNote,
  deleteNote,
  exportLeadsCsv,
  buildFilter,
};
