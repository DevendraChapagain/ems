import Setting from "../models/setting.model.js";

const DEFAULTS = {
  key: "system",
  organizationName: "Kinetic EMS",
  timezone: "Asia/Kathmandu",
  workStart: "09:00",
  workEnd: "18:00",
  annualLeaveDays: 15,
};

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

async function getOrCreateSettings() {
  return Setting.findOneAndUpdate(
    { key: "system" },
    { $setOnInsert: DEFAULTS },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
}

export async function getSettings(req, res) {
  try {
    const settings = await getOrCreateSettings();
    return res.status(200).json({ settings });
  } catch (error) {
    console.error("Get settings error:", error.message);
    return res.status(500).json({ message: "Error fetching settings" });
  }
}

export async function updateSettings(req, res) {
  try {
    const { organizationName, timezone, workStart, workEnd, annualLeaveDays } = req.body;
    const updates = {};

    if (organizationName !== undefined) {
      const trimmed = String(organizationName).trim();
      if (!trimmed) {
        return res.status(400).json({ message: "organizationName cannot be empty" });
      }
      updates.organizationName = trimmed;
    }
    if (timezone !== undefined) {
      const trimmed = String(timezone).trim();
      if (!trimmed) {
        return res.status(400).json({ message: "timezone cannot be empty" });
      }
      updates.timezone = trimmed;
    }
    if (workStart !== undefined) {
      if (!TIME_RE.test(String(workStart))) {
        return res.status(400).json({ message: "workStart must be HH:MM" });
      }
      updates.workStart = String(workStart);
    }
    if (workEnd !== undefined) {
      if (!TIME_RE.test(String(workEnd))) {
        return res.status(400).json({ message: "workEnd must be HH:MM" });
      }
      updates.workEnd = String(workEnd);
    }
    if (annualLeaveDays !== undefined) {
      const days = Number(annualLeaveDays);
      if (!Number.isFinite(days) || days < 0) {
        return res.status(400).json({ message: "annualLeaveDays must be a non-negative number" });
      }
      updates.annualLeaveDays = days;
    }

    const settings = await getOrCreateSettings();
    Object.assign(settings, updates);
    await settings.save();

    return res.status(200).json({
      message: "Settings updated successfully",
      settings,
    });
  } catch (error) {
    console.error("Update settings error:", error.message);
    return res.status(500).json({ message: "Error updating settings" });
  }
}
