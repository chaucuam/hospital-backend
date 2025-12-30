const express = require("express");
const router = express.Router();
const Appointment = require("../models/Appointment");
const { verifyToken, isDoctorOrAdmin } = require("../middleware/authMiddleware");

// 📌 GET: Lấy tất cả lịch khám (cho bác sĩ/admin)
router.get("/", verifyToken, isDoctorOrAdmin, async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ date: -1, createdAt: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({
      message: "Lỗi lấy danh sách lịch khám",
      error: error.message,
    });
  }
});

// 📌 GET: Lấy lịch khám theo số điện thoại (public hoặc cho bệnh nhân)
router.get("/by-phone", async (req, res) => {
  const { phone } = req.query;
  
  if (!phone) {
    return res.status(400).json({ message: "Thiếu số điện thoại" });
  }
  
  try {
    const appointments = await Appointment.find({ phone }).sort({ date: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({
      message: "Lỗi tìm lịch khám",
      error: error.message,
    });
  }
});

// 📌 POST: Lưu lịch khám (public - bệnh nhân có thể đặt)
router.post("/", async (req, res) => {
  try {
    const { fullName, phone, department, date } = req.body;
    
    // Validate
    if (!fullName || !phone || !department || !date) {
      return res.status(400).json({
        message: "Thiếu thông tin bắt buộc (tên, SĐT, khoa, ngày khám)",
      });
    }
    
    const appointment = new Appointment(req.body);
    await appointment.save();
    
    res.status(201).json({
      message: "Đặt lịch thành công",
      data: appointment,
    });
  } catch (error) {
    res.status(400).json({
      message: "Lỗi đặt lịch",
      error: error.message,
    });
  }
});

// 📌 PUT: Cập nhật lịch khám (chỉ bác sĩ/admin)
router.put("/:id", verifyToken, isDoctorOrAdmin, async (req, res) => {
  try {
    const updatedAppointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedAppointment) {
      return res.status(404).json({ message: "Không tìm thấy lịch khám" });
    }

    res.json({
      message: "Cập nhật lịch khám thành công",
      data: updatedAppointment,
    });
  } catch (error) {
    res.status(400).json({
      message: "Lỗi cập nhật lịch khám",
      error: error.message,
    });
  }
});

// 📌 DELETE: Xóa lịch khám (chỉ bác sĩ/admin)
router.delete("/:id", verifyToken, isDoctorOrAdmin, async (req, res) => {
  try {
    const deletedAppointment = await Appointment.findByIdAndDelete(req.params.id);

    if (!deletedAppointment) {
      return res.status(404).json({ message: "Không tìm thấy lịch khám" });
    }

    res.json({ message: "Xóa lịch khám thành công" });
  } catch (error) {
    res.status(500).json({
      message: "Lỗi xóa lịch khám",
      error: error.message,
    });
  }
});

module.exports = router;