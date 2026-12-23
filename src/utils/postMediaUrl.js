import { ensureCloudinaryHttps, profilePhotoUrl } from './profilePhotoUrl';

const CLOUDINARY_VIDEO_UPLOAD_RE =
  /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(.+)$/i;

const VIDEO_EXT_RE = /\.(mp4|mov|webm|mkv|avi|m4v)(\?.*)?$/i;

/** Thumbnail keeps the video's own width and height. */
export const POST_VIDEO_THUMBNAIL_TRANSFORM = 'so_0,w_800,c_limit';

function isCloudinaryTransformSegment(segment) {
  if (!segment) return false;
  if (segment.includes(',')) return true;
  return /^(?:so|eo|c|w|h|f|q|g|ar|b|e|t)_/i.test(segment);
}

/** Build a thumbnail URL that keeps the video's width and height. */
function videoThumbnailUrl(url) {
  const resolved = resolvePostMediaUrl(url);
  if (!resolved) return undefined;

  const match = resolved.match(CLOUDINARY_VIDEO_UPLOAD_RE);
  if (!match) return resolved;

  const [, prefix, rest] = match;
  const segments = rest.split('/');
  const hasTransform = isCloudinaryTransformSegment(segments[0]);
  let assetPath = (hasTransform ? segments.slice(1) : segments).join('/');
  assetPath = assetPath.replace(VIDEO_EXT_RE, '.jpg$2');
  if (!/\.(jpe?g|png|webp)(\?.*)?$/i.test(assetPath)) {
    assetPath = `${assetPath}.jpg`;
  }

  return ensureCloudinaryHttps(`${prefix}${POST_VIDEO_THUMBNAIL_TRANSFORM}/${assetPath}`);
}

/** Resolve post media URLs (Cloudinary, relative paths, etc.). */
export function resolvePostMediaUrl(url) {
  const resolved = profilePhotoUrl(url) || (url ? String(url).trim() : undefined);
  return resolved ? ensureCloudinaryHttps(resolved) : undefined;
}

/** Thumbnail for a feed video. Missing stored thumbnails are created from the video URL. */
export function getVideoPosterUrl(item) {
  const storedThumb = resolvePostMediaUrl(item?.thumbnailUrl);
  if (storedThumb) return videoThumbnailUrl(storedThumb);

  const videoUrl = resolvePostMediaUrl(item?.url);
  if (!videoUrl) return undefined;

  if (videoUrl.includes('res.cloudinary.com') && videoUrl.includes('/video/upload/')) {
    return videoThumbnailUrl(videoUrl);
  }

  return undefined;
}

export function isVideoMedia(item) {
  if (!item) return false;
  if (item.kind === 'video') return true;
  const url = String(item.url || '').toLowerCase();
  return /\.(mp4|mov|webm|mkv|avi|m4v)(\?|$)/.test(url);
}
