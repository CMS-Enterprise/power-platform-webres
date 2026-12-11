export type OperationResult<T> = {
  success: boolean;
  data: T;
  error?: Error | { message?: string };
};

export function requireSuccess<T>(
  result: OperationResult<T>,
  fallback: string
): T {
  if (!result.success) {
    const detail = result.error?.message?.trim();
    throw new Error(
      detail ? `${fallback} Dataverse reported: ${detail}` : fallback
    );
  }
  return result.data;
}

export function requireData<T>(
  result: OperationResult<T>,
  fallback: string
): T {
  const data = requireSuccess(result, fallback);
  if (data === undefined || data === null) throw new Error(fallback);
  return data;
}
