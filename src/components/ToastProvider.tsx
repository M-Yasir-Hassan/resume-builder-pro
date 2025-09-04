"use client";

import { Toaster, toast } from "sonner";

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      expand={false}
      richColors
      closeButton
      theme="light"
      toastOptions={{
        style: {
          background: "var(--color-card)",
          border: "1px solid var(--color-border)",
          color: "var(--color-foreground)",
        },
        className: "font-sans",
        descriptionClassName: "text-muted-foreground",
      }}
      className="toaster group"
      gap={8}
      visibleToasts={5}
    />
  );
}

/**
 * Toast Usage Examples:
 * 
 * Import toast from sonner at the top of your component:
 * import { toast } from "sonner";
 * 
 * Basic toasts:
 * toast("Event has been created");
 * toast.success("Data saved successfully");
 * toast.error("Failed to delete item");
 * toast.warning("Storage is almost full");
 * toast.info("New update available");
 * 
 * Loading toast:
 * const loadingToast = toast.loading("Saving changes...");
 * // Later dismiss it:
 * toast.dismiss(loadingToast);
 * // Or update it:
 * toast.success("Changes saved!", { id: loadingToast });
 * 
 * Toast with description:
 * toast("Event created", {
 *   description: "Your event has been scheduled for tomorrow at 2 PM",
 * });
 * 
 * Toast with action button:
 * toast("File deleted", {
 *   description: "The file has been moved to trash",
 *   action: {
 *     label: "Undo",
 *     onClick: () => {
 *       // Restore file logic
 *       toast.success("File restored");
 *     },
 *   },
 * });
 * 
 * Custom styled toast:
 * toast("Custom message", {
 *   duration: 5000,
 *   style: {
 *     background: "var(--color-accent)",
 *     color: "var(--color-accent-foreground)",
 *   },
 * });
 * 
 * Promise-based toast (auto handles loading/success/error):
 * const promise = fetch("/api/data");
 * toast.promise(promise, {
 *   loading: "Loading data...",
 *   success: "Data loaded successfully",
 *   error: "Failed to load data",
 * });
 * 
 * Dismissing toasts:
 * toast.dismiss(); // Dismiss all
 * toast.dismiss(toastId); // Dismiss specific toast
 * 
 * Rich content toast:
 * toast(
 *   <div className="flex items-center gap-2">
 *     <BellRing className="h-4 w-4" />
 *     <span>New notification received</span>
 *   </div>,
 *   { duration: 4000 }
 * );
 */