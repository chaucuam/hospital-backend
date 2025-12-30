const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
    },
    patientName: {
      type: String,
      required: true,
    },
    examDate: {
      type: Date,
      required: true,
    },
    department: {
      type: String,
      required: true,
    },
    diagnosis: String,
    result: String,
    prescription: String,
    note: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Result", resultSchema);
