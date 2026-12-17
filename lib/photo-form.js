export async function readPhotoForm(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Choose a food photo.");
  const chunks = [];
  let size = 0;
  while (true) {
    const {value, done} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 4100000) {
      await reader.cancel();
      const error = new Error("Choose an image smaller than 4 MB.");
      error.status = 413;
      throw error;
    }
    chunks.push(value);
  }
  try {
    return await new Response(new Blob(chunks), {
      headers: {"content-type": request.headers.get("content-type") || ""},
    }).formData();
  } catch {
    throw new Error("The photo upload could not be read. Choose the photo again.");
  }
}
