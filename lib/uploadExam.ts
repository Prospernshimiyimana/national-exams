import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import { db } from "./firebase";
import { EXAMS_COLLECTION } from "./exams/constants";
import type { Exam, UploadExamMetadata } from "@/types/exam";

export type UploadExamResult =
  | { success: true }
  | { success: false; error: string };

export const MAX_PDF_BYTES = 10 * 1024 * 1024;

function validatePdf(file: File): string | null {
  if (file.size === 0) return "File is empty";
  if (file.size > MAX_PDF_BYTES) return "PDF must be 10MB or smaller";
  const okMime = file.type === "application/pdf" || file.type === "";
  const okName = file.name.toLowerCase().endsWith(".pdf");
  if (!okMime && !okName) return "Only PDF files are allowed";
  return null;
}

function validateMetadata(data: UploadExamMetadata): string | null {
  const fields: (keyof UploadExamMetadata)[] = [
    "title",
    "subject",
    "year",
    "level",
  ];
  for (const key of fields) {
    if (typeof data[key] !== "string" || !data[key].trim()) {
      return `Missing or invalid field: ${key}`;
    }
  }
  return null;
}

/**
 * Uploads a PDF to Cloudinary, then creates a Firestore document
 * under {@link EXAMS_COLLECTION} with `approved` set based on user role.
 * Uses unsigned upload preset for client-side uploads.
 */
export async function uploadExam(
  file: File,
  data: UploadExamMetadata,
  uploadedBy: string,
  onProgress?: (progress: number) => void,
  approved: boolean = false
): Promise<UploadExamResult> {
  console.log("[uploadExam] Starting Cloudinary upload for file:", file.name);
  
  const pdfError = validatePdf(file);
  if (pdfError) {
    console.error("[uploadExam] PDF validation failed:", pdfError);
    return { success: false, error: pdfError };
  }
  if (!uploadedBy.trim()) {
    console.error("[uploadExam] No user ID provided");
    return { success: false, error: "Login required" };
  }

  const metaError = validateMetadata(data);
  if (metaError) {
    console.error("[uploadExam] Metadata validation failed:", metaError);
    return { success: false, error: metaError };
  }

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || cloudName === "your_cloud_name") {
    console.error("[uploadExam] Cloudinary cloud name not configured");
    return { 
      success: false, 
      error: "Cloudinary not configured. Please set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME in .env.local" 
    };
  }

  if (!uploadPreset || uploadPreset === "your_upload_preset") {
    console.error("[uploadExam] Cloudinary upload preset not configured");
    return { 
      success: false, 
      error: "Cloudinary not configured. Please set NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in .env.local" 
    };
  }

  const examPayload: Omit<Exam, "id" | "createdAt" | "pdfUrl"> = {
    title: data.title.trim(),
    subject: data.subject.trim(),
    year: data.year.trim(),
    level: data.level.trim(),
    approved,
    uploadedBy,
    views: 0,
    downloads: 0,
  };

  try {
    console.log("[uploadExam] Uploading to Cloudinary");
    
    // Create FormData for Cloudinary upload
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);
    formData.append("folder", "rwanda-exams-hub");
    formData.append("public_id", `${uuidv4()}-${file.name.replace(/\.[^/.]+$/, "")}`);
    formData.append("resource_type", "raw");

    // Upload to Cloudinary with progress tracking
    const xhr = new XMLHttpRequest();
    
    const uploadPromise = new Promise<{ secure_url: string }>((resolve, reject) => {
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          console.log("[uploadExam] Upload progress:", progress, "%");
          onProgress?.(progress);
        }
      });

      xhr.addEventListener("load", () => {
        if (xhr.status === 200) {
          try {
            const response = JSON.parse(xhr.responseText);
            console.log("[uploadExam] Cloudinary upload successful:", response.secure_url);
            resolve(response);
          } catch (parseError) {
            console.error("[uploadExam] Failed to parse Cloudinary response:", parseError);
            reject(new Error("Failed to parse upload response"));
          }
        } else {
          console.error("[uploadExam] Cloudinary upload failed with status:", xhr.status);
          console.error("[uploadExam] Response:", xhr.responseText);
          let errorMessage = `Upload failed with status ${xhr.status}`;
          try {
            const errorResponse = JSON.parse(xhr.responseText);
            if (errorResponse.error) {
              errorMessage = errorResponse.error.message || errorMessage;
            }
          } catch {
            // If response isn't JSON, use the status message
          }
          reject(new Error(errorMessage));
        }
      });

      xhr.addEventListener("error", () => {
        console.error("[uploadExam] Cloudinary upload error");
        reject(new Error("Upload failed due to network error"));
      });

      xhr.addEventListener("timeout", () => {
        console.error("[uploadExam] Cloudinary upload timed out");
        reject(new Error("Upload timed out"));
      });

      xhr.timeout = 5 * 60 * 1000; // 5 minutes timeout
      xhr.open("POST", `https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`);
      xhr.send(formData);
    });

    const cloudinaryResponse = await uploadPromise;
    const pdfUrl = cloudinaryResponse.secure_url;

    console.log("[uploadExam] Writing to Firestore");
    try {
      await addDoc(collection(db, EXAMS_COLLECTION), {
        ...examPayload,
        pdfUrl,
        createdAt: serverTimestamp(),
      });
      console.log("[uploadExam] Firestore write successful");
    } catch (firestoreError) {
      console.error("[uploadExam] Firestore write failed:", firestoreError);
      throw firestoreError;
    }

    console.log("[uploadExam] Upload completed successfully");
    return { success: true };
  } catch (error) {
    console.error("[uploadExam] Upload failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Upload failed",
    };
  }
}
