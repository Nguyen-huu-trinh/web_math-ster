import { toast } from "sonner";

export async function checkLessonAccess(id: string, notify = true) {
  try {
    const response = await fetch(
      `/api/students/lesson-contents/${encodeURIComponent(id)}/access`,
      { credentials: "include", cache: "no-store" }
    );
    const result = await response.json();
    if (!response.ok) throw new Error(result.message);
    if (result.allowed === true) return true;
    if (notify) toast.warning(result.message || "Chưa đủ điều kiện xem tài liệu.");
  } catch {
    if (notify) toast.error("Không thể kiểm tra quyền truy cập. Vui lòng thử lại.");
  }
  return false;
}

// Call directly from the click handler. Waiting for the access check first
// can lose the browser's user activation, especially in mobile webviews.
export async function openStudyLink(
  value: string | null | undefined,
  accessId?: string,
  onOpen?: () => Promise<void>
) {
  const url = value?.trim();
  let destination: URL;
  try {
    if (!url) throw new Error();
    destination = new URL(url, window.location.href);
  } catch {
    toast.error("Không tìm thấy đường dẫn hợp lệ.");
    return;
  }
  if (!["https:", "http:"].includes(destination.protocol)) {
    toast.error("Đường dẫn không được hỗ trợ.");
    return;
  }

  let tab: Window | null = null;
  try {
    tab = window.open("about:blank", "_blank");
    if (tab) {
      // Keep a handle until access is confirmed without exposing the opener.
      tab.opener = null;
      if (accessId) tab.document.body.textContent = "Đang kiểm tra quyền truy cập…";
    }
  } catch {
    tab?.close?.();
    tab = null;
  }
  if (accessId && !(await checkLessonAccess(accessId))) {
    tab?.close();
    return;
  }

  const navigate = (doc: Document) => {
    const link = doc.createElement("a");
    link.href = destination.href;
    link.rel = "noopener noreferrer";
    link.target = "_self";
    link.click();
  };
  const recordOpen = async () => {
    try {
      await onOpen?.();
    } catch {
      toast.error("Không thể lưu tiến độ bài học.");
    }
  };
  try {
    if (tab && !tab.closed && tab.location.href === "about:blank") {
      navigate(tab.document);
      return recordOpen();
    }
  } catch {
    // Some webviews expose a WindowProxy but disallow access to its document.
  }
  toast.warning("Trình duyệt đã chặn tab mới.", {
    duration: 10000,
    action: {
      label: "Mở trong tab này",
      onClick: async () => {
        await recordOpen();
        navigate(document);
      },
    },
  });
}
