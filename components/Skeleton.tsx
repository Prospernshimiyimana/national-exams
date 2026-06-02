import { motion } from "framer-motion";
import { skeletonPulse } from "@/lib/animations";

export default function Skeleton({
  className,
  variant = "default",
}: {
  className?: string;
  variant?: "default" | "text" | "circular" | "rectangular";
}) {
  const baseClass = "rounded-md bg-gray-200";

  const variantClasses = {
    default: "h-4 w-full",
    text: "h-4 w-full",
    circular: "h-10 w-10 rounded-full",
    rectangular: "h-24 w-full",
  };

  return (
    <motion.div
      className={`${baseClass} ${variantClasses[variant]} ${className || ""}`}
      {...skeletonPulse}
    />
  );
}
