import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "system",
    },
    organizationName: {
      type: String,
      default: "Kinetic EMS",
      trim: true,
    },
    timezone: {
      type: String,
      default: "Asia/Kathmandu",
      trim: true,
    },
    workStart: {
      type: String,
      default: "09:00",
    },
    workEnd: {
      type: String,
      default: "18:00",
    },
    annualLeaveDays: {
      type: Number,
      default: 15,
      min: 0,
    },
  },
  { timestamps: true }
);

const Setting = mongoose.model("Setting", settingSchema);
export default Setting;
