export function requestDeletionRemark(itemLabel: string): string | null {
  const remark = window.prompt(`Enter deletion remark for ${itemLabel}:`);

  if (remark === null) return null;

  const trimmed = remark.trim();
  if (!trimmed) {
    window.alert('Deletion remark is required.');
    return null;
  }

  if (trimmed.length > 500) {
    window.alert('Deletion remark must be at most 500 characters.');
    return null;
  }

  return trimmed;
}
