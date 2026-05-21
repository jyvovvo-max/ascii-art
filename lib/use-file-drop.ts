"use client";

import { useEffect, useRef, useState } from "react";

type Options = {
  onFile: (file: File, event: DragEvent) => void;
  /** 파일 타입 검사. true 반환 시 수락. 미지정 시 모두 수락. */
  accept?: (file: File) => boolean;
};

/**
 * 페이지 전역 파일 드롭 훅.
 * - window 레벨에서 dragover/drop 디폴트 동작 차단 (파일을 브라우저가 열지 않도록)
 * - dragenter/dragleave 카운터로 자식 요소 이동 시 깜빡임 방지
 * - dataTransfer.types 에 "Files" 가 있을 때만 활성
 */
export function useFileDrop({ onFile, accept }: Options) {
  const [isDragging, setIsDragging] = useState(false);
  // 콜백을 ref 로 보관해서 리스너 재등록 없이 최신 콜백 호출
  const onFileRef = useRef(onFile);
  const acceptRef = useRef(accept);
  useEffect(() => {
    onFileRef.current = onFile;
    acceptRef.current = accept;
  });

  useEffect(() => {
    let counter = 0;

    const hasFiles = (e: DragEvent) =>
      Array.from(e.dataTransfer?.types ?? []).includes("Files");

    const onDragEnter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      counter += 1;
      setIsDragging(true);
    };
    const onDragOver = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
    };
    const onDragLeave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      counter = Math.max(0, counter - 1);
      if (counter === 0) setIsDragging(false);
    };
    const onDrop = (e: DragEvent) => {
      if (!e.dataTransfer?.files?.length) return;
      e.preventDefault();
      counter = 0;
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (acceptRef.current && !acceptRef.current(file)) return;
      onFileRef.current(file, e);
    };

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, []);

  return isDragging;
}
