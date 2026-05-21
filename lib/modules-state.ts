export type ModuleAsset = {
  id: string;
  /** SVG 마크업 (다음 단계에서 stroke 등 변형 시 사용) */
  source: string;
  /** 미리보기/렌더용 blob URL */
  url: string;
  /** 파일명 (내부적 참조용) */
  name: string;
  revoke: () => void;
};

export function generateAssetId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `m_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}
