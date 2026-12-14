import Turf from './turf.model.js';
import ApiError from '../../utils/ApiError.js';
import asyncHandler from '../../utils/asyncHandler.js';

const FIELDS = ['name', 'description', 'address', 'area', 'city', 'sports', 'pricePerHour', 'openHour', 'closeHour', 'images', 'amenities'];
const pick = (body) => FIELDS.reduce((acc, k) => (body[k] !== undefined ? { ...acc, [k]: body[k] } : acc), {});
const rx = (s) => new RegExp(String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

// Loads a turf and makes sure the caller owns it (admins may manage any)
const loadOwned = async (req) => {
  const turf = await Turf.findById(req.params.id);
  if (!turf) throw new ApiError(404, 'Turf not found');
  if (req.user.role !== 'admin' && !turf.owner.equals(req.user._id)) {
    throw new ApiError(403, 'You can only manage your own turfs');
  }
  return turf;
};

// POST /api/turfs  (owner)
export const createTurf = asyncHandler(async (req, res) => {
  const turf = await Turf.create({ ...pick(req.body), owner: req.user._id });
  res.status(201).json({ success: true, turf });
});

// GET /api/turfs?q=&sport=&area=&minPrice=&maxPrice=   (public)
export const getTurfs = asyncHandler(async (req, res) => {
  const { q, sport, area, minPrice, maxPrice } = req.query;
  const filter = { status: 'approved' };
  if (q) filter.$or = [{ name: rx(q) }, { area: rx(q) }, { address: rx(q) }];
  if (sport) filter.sports = sport;
  if (area) filter.area = rx(area);
  if (minPrice || maxPrice) {
    filter.pricePerHour = {};
    if (minPrice) filter.pricePerHour.$gte = Number(minPrice);
    if (maxPrice) filter.pricePerHour.$lte = Number(maxPrice);
  }
  const turfs = await Turf.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: turfs.length, turfs });
});

// GET /api/turfs/mine  (owner)
export const getMyTurfs = asyncHandler(async (req, res) => {
  const turfs = await Turf.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, count: turfs.length, turfs });
});

// GET /api/turfs/:id  (public)
export const getTurfById = asyncHandler(async (req, res) => {
  const turf = await Turf.findById(req.params.id).populate('owner', 'name phone');
  if (!turf || turf.status !== 'approved') throw new ApiError(404, 'Turf not found');
  res.json({ success: true, turf });
});

// PUT /api/turfs/:id  (owner of turf / admin)
export const updateTurf = asyncHandler(async (req, res) => {
  const turf = await loadOwned(req);
  Object.assign(turf, pick(req.body));
  await turf.save(); // runs validators
  res.json({ success: true, turf });
});

// DELETE /api/turfs/:id  (owner of turf / admin)
export const deleteTurf = asyncHandler(async (req, res) => {
  const turf = await loadOwned(req);
  await turf.deleteOne();
  res.json({ success: true, message: 'Turf deleted' });
});
