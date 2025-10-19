const School = require('../models/School');

// @desc Get all schools
// @route GET /api/schools
// @access Public
exports.getSchools = async (req, res) => {
  try {
    const { search, district, division } = req.query;
    let query = {};

    // 🔍 Text search - match only name-related fields, not EIIN
    if (search) {
      query.$or = [
        { Name: { $regex: search, $options: 'i' } },
        { SCHOOL_NAME: { $regex: search, $options: 'i' } },
        { INSTITUTE_NAME_NEW: { $regex: search, $options: 'i' } },
        { Location: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
      ];
    }

    // 🌍 Filter by district (CSV doesn’t have district field, use Location)
    if (district) {
      query.$or = query.$or || [];
      query.$or.push({ Location: { $regex: district, $options: 'i' } });
    }

    // 🏙️ Filter by division (also via Location)
    if (division) {
      query.$or = query.$or || [];
      query.$or.push({ Location: { $regex: division, $options: 'i' } });
    }

    const schools = await School.find(query)
      .select('Name Location Type EIIN') // only return relevant fields
      .sort({ Name: 1 })
      .limit(100);

    // 🧩 Transform data to consistent format
    const transformedSchools = schools.map(school => {
      const schoolObj = school.toObject ? school.toObject() : school;
      return {
        _id: schoolObj._id,
        name: schoolObj.Name || schoolObj.SCHOOL_NAME || schoolObj.INSTITUTE_NAME_NEW || 'Unknown School',
        eiin: schoolObj.EIIN || '',
        location: schoolObj.Location || '',
        type: schoolObj.Type || '',
        district: district || '',
        division: division || '',
      };
    });

    res.status(200).json({
      success: true,
      count: transformedSchools.length,
      data: transformedSchools,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get single school
// @route GET /api/schools/:id
// @access Public
exports.getSchool = async (req, res) => {
  try {
    const school = await School.findById(req.params.id);
    if (!school) {
      return res.status(404).json({ success: false, message: 'School not found' });
    }
    res.status(200).json({ success: true, data: school });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Create school (Admin only)
// @route POST /api/schools
// @access Private/Admin
exports.createSchool = async (req, res) => {
  try {
    const school = await School.create(req.body);
    res.status(201).json({ success: true, data: school });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update school (Admin only)
// @route PUT /api/schools/:id
// @access Private/Admin
exports.updateSchool = async (req, res) => {
  try {
    const school = await School.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!school) {
      return res.status(404).json({ success: false, message: 'School not found' });
    }
    res.status(200).json({ success: true, data: school });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Delete school (Admin only)
// @route DELETE /api/schools/:id
// @access Private/Admin
exports.deleteSchool = async (req, res) => {
  try {
    const school = await School.findByIdAndDelete(req.params.id);
    if (!school) {
      return res.status(404).json({ success: false, message: 'School not found' });
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
