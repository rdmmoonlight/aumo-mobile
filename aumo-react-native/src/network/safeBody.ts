import { ApiError } from './apiClient';

const MAX_ERROR_TEXT = 150;

// Memastikan response bertipe JSON sebelum di-parse. Jika server membalas HTML
// (mis. halaman gateway Render saat cold start), dilempar ApiError dengan pesan
// yang jelas, bukan galat parse JSON yang membingungkan. Padanan SafeBody.kt.
// Tipe "+json" (mis. application/problem+json dari ASP.NET) ikut diterima.
export async function safeBody<T>(response: Response): Promise<T> {
  const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  const isJson = type === 'application/json' || (type?.endsWith('+json') ?? false);

  if (type && !isJson) {
    const text = await response.text();
    const shortText = text.length > MAX_ERROR_TEXT ? `${text.slice(0, MAX_ERROR_TEXT)}...` : text;
    throw new ApiError(
      `Server returned non-JSON response (${response.status}): ${shortText}`,
      response.status,
    );
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError(`Respons server bukan JSON yang valid (${response.status}).`, response.status);
  }
}
