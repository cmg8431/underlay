import { useEffect } from 'react';
import { type UseUnderlayReturn, useUnderlay } from 'underlay';

/** Root 바깥(컨트롤 패널)에서 reveal / instant open 같은 컨텍스트 API를 쓰기 위한 브릿지 */
export function Bridge({ apiRef }: { apiRef: React.RefObject<UseUnderlayReturn | null> }) {
  const api = useUnderlay();
  useEffect(() => {
    apiRef.current = api;
  });
  return null;
}
