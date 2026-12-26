import { useState } from 'react';

export function useResources<T>(create: () => T) {
  // oxlint-disable-next-line react/hook-use-state -- R3F owns disposal; replacing live GPU resources would break bindings.
  const [resource] = useState(create);
  return resource;
}
