export function isVideoUrl(url: string) {
  return /\.(mp4|webm)(\?.*)?$/i.test(url);
}

export function isImageUrl(url: string) {
  return /\.(jpe?g|png|webp|gif|svg)(\?.*)?$/i.test(url);
}
