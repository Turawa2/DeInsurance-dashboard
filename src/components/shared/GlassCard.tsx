import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  gradient?: boolean;
  glow?: "purple" | "blue" | "green";
  hover?: boolean;
}

export function GlassCard({ className, gradient, glow, hover, children, ...props }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "rounded-xl glass p-6",
        gradient && "gradient-border",
        glow === "purple" && "glow-purple",
        glow === "blue" && "glow-blue",
        glow === "green" && "glow-green",
        hover && "transition-all duration-300 hover:scale-[1.02] hover:border-primary/40 cursor-pointer",
        className
      )}
      {...(props as any)}
    >
      {children}
    </motion.div>
  );
}
