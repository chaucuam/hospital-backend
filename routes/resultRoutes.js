const express = require("express");
const router = express.Router();
const Result = require("../models/Result");
const { verifyToken, isDoctorOrAdmin } = require("../middleware/authMiddleware");

// TEST ROUTE
router.get("/test", (req, res) => {
  res.send("✅ resultRoutes working");
});

/**
 * GET /api/results/all
 * Lấy tất cả kết quả khám (CẦN TOKEN - chỉ bác sĩ hoặc admin)
 */
router.get("/all", verifyToken, isDoctorOrAdmin, async (req, res) => {
  try {
    const results = await Result.find().sort({ examDate: -1 });
    res.json(results);
  } catch (err) {
    console.error("Lỗi lấy danh sách:", err);
    res.status(500).json({ message: "Lỗi server", error: err.message });
  }
});

/**
 * GET /api/results?phone=...
 * Tra cứu kết quả khám theo SĐT (PUBLIC - không cần token)
 */
router.get("/", async (req, res) => {
  const { phone } = req.query;

  if (!phone) {
    return res.status(400).json({ message: "Thiếu số điện thoại" });
  }

  try {
    const results = await Result.find({ phone }).sort({ examDate: -1 });

    if (results.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy kết quả khám" });
    }

    res.json(results);
  } catch (err) {
    console.error("Lỗi tra cứu:", err);
    res.status(500).json({ message: "Lỗi server", error: err.message });
  }
});

/**
 * POST /api/results
 * Lưu kết quả khám (CẦN TOKEN - chỉ bác sĩ hoặc admin)
 */
router.post("/", verifyToken, isDoctorOrAdmin, async (req, res) => {
  try {
    // Validate dữ liệu
    const { patientName, phone, examDate, department } = req.body;
    
    if (!patientName || !phone || !examDate || !department) {
      return res.status(400).json({ 
        message: "Thiếu thông tin bắt buộc (tên, SĐT, ngày khám, khoa)" 
      });
    }

    const newResult = new Result(req.body);
    await newResult.save();

    res.status(201).json({
      message: "Lưu kết quả khám thành công",
      data: newResult,
    });
  } catch (err) {
    console.error("Lỗi lưu kết quả:", err);
    res.status(400).json({
      message: "Lỗi lưu kết quả",
      error: err.message,
    });
  }
});

/**
 * PUT /api/results/:id
 * Cập nhật kết quả khám (CẦN TOKEN)
 */
router.put("/:id", verifyToken, isDoctorOrAdmin, async (req, res) => {
  try {
    const updatedResult = await Result.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedResult) {
      return res.status(404).json({ message: "Không tìm thấy kết quả" });
    }

    res.json({
      message: "Cập nhật thành công",
      data: updatedResult,
    });
  } catch (err) {
    console.error("Lỗi cập nhật:", err);
    res.status(400).json({
      message: "Lỗi cập nhật kết quả",
      error: err.message,
    });
  }
});

/**
 * DELETE /api/results/:id
 * Xóa kết quả khám (CẦN TOKEN - chỉ admin)
 */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
  

    const deletedResult = await Result.findByIdAndDelete(req.params.id);

    if (!deletedResult) {
      return res.status(404).json({ message: "Không tìm thấy kết quả" });
    }

    res.json({ message: "Xóa thành công" });
  } catch (err) {
    console.error("Lỗi xóa:", err);
    res.status(500).json({
      message: "Lỗi xóa kết quả",
      error: err.message,
    });
  }
});

module.exports = router;