/** ไฟล์: ตรวจชนิด/ขนาดฝั่ง client · FileRef ที่ api.uploadFile() คืนมา */

/** ค่าที่ api.uploadFile() คืนมา {id, name, size, mime, url?} */
export function isFileRef(v) {
  return (
    typeof v === "object" &&
    v !== null &&
    typeof v.id === "string" &&
    typeof v.name === "string" &&
    typeof v.size === "number" &&
    typeof v.mime === "string"
  );
}

/** 834000 → "814 KB" */
export function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** ".jpg,.jpeg,image/png" → "JPG, JPEG, PNG" */
export function describeAccept(accept) {
  const names = accept
    .split(",")
    .map((s) => s.trim().replace(/^\./, "").replace(/^.*\//, "").toUpperCase())
    .filter((s) => s && s !== "*");
  return [...new Set(names)].join(", ");
}

/** ไฟล์ตรงกับ accept ไหม (".pdf", "image/png", "image/*") */
export function matchesAccept(file, accept) {
  const rules = accept.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

/** คืน "type" | "size" เมื่อไม่ผ่าน · null เมื่อผ่าน */
export function checkFile(file, accept, maxSizeMB) {
  if (!matchesAccept(file, accept)) return "type";
  if (file.size > maxSizeMB * 1024 * 1024) return "size";
  return null;
}
