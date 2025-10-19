const express = require('express');
const { getSchools, getSchool, createSchool, updateSchool, deleteSchool } = require('../controllers/schoolController');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getSchools)
  .post(protect, authorize('admin'), createSchool);

router.route('/:id')
  .get(getSchool)
  .put(protect, authorize('admin'), updateSchool)
  .delete(protect, authorize('admin'), deleteSchool);

module.exports = router;
