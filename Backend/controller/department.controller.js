import Department from "../models/department.model.js";

export async function getDepartments(req, res) {
  try {
    const departments = await Department.find().sort({ name: 1 });
    return res.status(200).json({ total: departments.length, departments });
  } catch (error) {
    console.error("Get departments error:", error.message);
    return res.status(500).json({ message: "Error fetching departments" });
  }
}

export async function createDepartment(req, res) {
  try {
    const { name, description = "" } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: "Department name is required" });
    }
    const trimmed = String(name).trim();
    const existing = await Department.findOne({
      name: { $regex: `^${trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    });
    if (existing) {
      return res.status(400).json({ message: "Department already exists" });
    }
    const department = await Department.create({
      name: trimmed,
      description: String(description).trim(),
    });
    return res.status(201).json({
      message: "Department created successfully",
      department,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({ message: "Department already exists" });
    }
    console.error("Create department error:", error.message);
    return res.status(500).json({ message: "Error creating department" });
  }
}

export async function updateDepartment(req, res) {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const department = await Department.findById(id);
    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }
    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (!trimmed) {
        return res.status(400).json({ message: "Department name cannot be empty" });
      }
      department.name = trimmed;
    }
    if (description !== undefined) {
      department.description = String(description).trim();
    }
    await department.save();
    return res.status(200).json({
      message: "Department updated successfully",
      department,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({ message: "Department already exists" });
    }
    console.error("Update department error:", error.message);
    return res.status(500).json({ message: "Error updating department" });
  }
}

export async function deleteDepartment(req, res) {
  try {
    const { id } = req.params;
    const department = await Department.findByIdAndDelete(id);
    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }
    return res.status(200).json({ message: "Department deleted successfully" });
  } catch (error) {
    console.error("Delete department error:", error.message);
    return res.status(500).json({ message: "Error deleting department" });
  }
}
