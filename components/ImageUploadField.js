"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxFileSize = 5 * 1024 * 1024;

export default function ImageUploadField({
  files,
  onChange,
  multiple = false,
  maxFiles = 1,
  label = "ছবি",
  helpText = "JPG, PNG বা WebP · প্রতিটি সর্বোচ্চ ৫ MB · Cloudinary-তে সংরক্ষিত",
}) {
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  function selectFiles(event) {
    const selected = Array.from(event.target.files || []);
    event.target.value = "";
    if (!selected.length) return;
    if ((!multiple && selected.length > 1) || files.length + selected.length > maxFiles) {
      setError(`সর্বোচ্চ ${maxFiles}টি ছবি নির্বাচন করুন`);
      return;
    }
    if (selected.some((file) => !allowedTypes.has(file.type))) {
      setError("শুধু JPG, PNG অথবা WebP ছবি নির্বাচন করুন");
      return;
    }
    if (selected.some((file) => file.size > maxFileSize)) {
      setError("প্রতিটি ছবির আকার সর্বোচ্চ ৫ MB হতে পারবে");
      return;
    }
    setError("");
    onChange(multiple ? [...files, ...selected] : selected);
  }

  return (
    <div className="image-upload-field">
      <label className="image-upload-trigger">
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} onChange={selectFiles} />
        <span className="image-upload-icon" aria-hidden="true">＋</span>
        <span><strong>{label} যোগ করুন</strong><small>{helpText}</small></span>
      </label>
      {error && <p className="image-upload-error" role="alert">{error}</p>}
      {files.length > 0 && (
        <div className="image-upload-previews">
          {files.map((file, index) => (
            <div className="image-upload-preview" key={`${file.name}-${file.lastModified}-${index}`}>
              {previews[index] && <Image src={previews[index]} alt={`নির্বাচিত ছবি ${index + 1}`} width={112} height={82} unoptimized />}
              <span title={file.name}>{file.name}</span>
              <button type="button" onClick={() => onChange(files.filter((_, fileIndex) => fileIndex !== index))} aria-label={`${index + 1} নম্বর ছবি সরান`}>×</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
