const ServiceCatalog = require('../models/ServiceCatalog');
const ServiceRequest = require('../models/ServiceRequest');

async function getPublicServices(_req, res, next) {
  try {
    const services = await ServiceCatalog.find({ isActive: true }).sort({ order: 1, title: 1 }).lean();
    return res.json({ success: true, services });
  } catch (error) {
    return next(error);
  }
}

async function getPublicServiceBySlug(req, res, next) {
  try {
    const service = await ServiceCatalog.findOne({
      slug: req.params.slug,
      isActive: true,
    }).lean();
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    return res.json({ success: true, service });
  } catch (error) {
    return next(error);
  }
}

async function submitServiceRequest(req, res, next) {
  try {
    const { name, email, phone, serviceSlug, subService, projectDetails, timeline } = req.body;

    const serviceDoc = await ServiceCatalog.findOne({ slug: String(serviceSlug || '').toLowerCase() }).lean();
    if (!serviceDoc) {
      return res.status(400).json({ success: false, message: 'Please select a valid service category' });
    }

    const requestDoc = await ServiceRequest.create({
      name: String(name || '').trim(),
      email: String(email || '').trim().toLowerCase(),
      phone: String(phone || '').trim(),
      serviceSlug: serviceDoc.slug,
      serviceTitle: serviceDoc.title,
      subService: String(subService || '').trim(),
      projectDetails: String(projectDetails || '').trim(),
      timeline: String(timeline || 'Standard (3-5 days)').trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Your service request has been submitted! Our editorial & creative team will reach out shortly.',
      request: {
        id: requestDoc._id,
        serviceTitle: requestDoc.serviceTitle,
        createdAt: requestDoc.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}

// ============================
// ADMIN SERVICE MANAGEMENT
// ============================

async function listAdminServices(_req, res, next) {
  try {
    const services = await ServiceCatalog.find().sort({ order: 1, title: 1 }).lean();
    return res.json({ success: true, services });
  } catch (error) {
    return next(error);
  }
}

async function updateAdminService(req, res, next) {
  try {
    const service = await ServiceCatalog.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const { title, shortDescription, fullOverview, offerings, deliverables, turnaround, isActive } =
      req.body;

    if (title !== undefined) service.title = String(title).trim();
    if (shortDescription !== undefined) service.shortDescription = String(shortDescription).trim();
    if (fullOverview !== undefined) service.fullOverview = String(fullOverview).trim();
    if (Array.isArray(offerings)) service.offerings = offerings.map((s) => String(s).trim()).filter(Boolean);
    if (Array.isArray(deliverables)) service.deliverables = deliverables.map((s) => String(s).trim()).filter(Boolean);
    if (turnaround !== undefined) service.turnaround = String(turnaround).trim();
    if (isActive !== undefined) service.isActive = Boolean(isActive);

    await service.save();
    return res.json({ success: true, message: 'Service updated successfully', service });
  } catch (error) {
    return next(error);
  }
}

async function listAdminServiceRequests(req, res, next) {
  try {
    const { status = 'all' } = req.query;
    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }

    const requests = await ServiceRequest.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    return res.json({ success: true, requests });
  } catch (error) {
    return next(error);
  }
}

async function updateAdminServiceRequest(req, res, next) {
  try {
    const { status, adminNotes } = req.body;
    const allowed = ['new', 'in_review', 'contacted', 'completed'];
    const update = {};
    if (status && allowed.includes(status)) update.status = status;
    if (adminNotes !== undefined) update.adminNotes = String(adminNotes).trim();

    const updated = await ServiceRequest.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Service request not found' });
    }
    return res.json({ success: true, message: 'Request updated', request: updated });
  } catch (error) {
    return next(error);
  }
}

async function deleteAdminServiceRequest(req, res, next) {
  try {
    const deleted = await ServiceRequest.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Service request not found' });
    }
    return res.json({ success: true, message: 'Service request deleted' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getPublicServices,
  getPublicServiceBySlug,
  submitServiceRequest,
  listAdminServices,
  updateAdminService,
  listAdminServiceRequests,
  updateAdminServiceRequest,
  deleteAdminServiceRequest,
};
