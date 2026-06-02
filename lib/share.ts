/**
 * Utility functions for sharing exam pages
 */

/**
 * Get the current page URL
 */
export function getCurrentUrl(): string {
  if (typeof window !== 'undefined') {
    return window.location.href;
  }
  return '';
}

/**
 * Generate a share URL for an exam
 */
export function generateExamShareUrl(examId: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
  return `${baseUrl}/exams/${examId}`;
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      return false;
    }
  }
  return false;
}

/**
 * Generate WhatsApp share URL
 */
export function generateWhatsAppShareUrl(url: string, title: string): string {
  const message = `Check out this exam: ${title} - ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

/**
 * Generate Facebook share URL
 */
export function generateFacebookShareUrl(url: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
}

/**
 * Generate Twitter (X) share URL
 */
export function generateTwitterShareUrl(url: string, title: string): string {
  const text = `Check out this exam: ${title}`;
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

/**
 * Generate email share URL
 */
export function generateEmailShareUrl(url: string, title: string): string {
  const subject = `Check out this exam: ${title}`;
  const body = `I found this exam that might be useful:\n\n${title}\n${url}`;
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
