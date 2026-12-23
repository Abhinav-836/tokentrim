import { MODEL_PRICES } from '@/data/prices';
import { IMAGE_SIZE, shareImage } from '@/lib/server/share-image';

export const size = IMAGE_SIZE;
export const contentType = 'image/png';
export const alt = 'TokenTrim: find out what your LLM bill should be';

export default function Image() {
  return shareImage({ after: 'Find out what your LLM bill should be.', line: `${MODEL_PRICES.length} models, 6 providers, no login.` });
}
