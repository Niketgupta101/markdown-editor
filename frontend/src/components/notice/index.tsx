"use client";

import { X } from "lucide-react";
import { useSyncExternalStore } from "react";
import { noticeService } from "src/services/notice.service";
import IconButton from "../icon-button";
import styles from "./styles.module.css";

export default function Notice() {
  const message = useSyncExternalStore(noticeService.subscribe, noticeService.getMessage, () => null);

  if (!message) {
    return null;
  }

  return (
    <div role="alert" className={styles.notice}>
      {message}
      <IconButton label="Close" onClick={() => noticeService.setMessage(null)}>
        <X size={16} />
      </IconButton>
    </div>
  );
}
