/**
 * Tải sẵn + giải mã toàn bộ ảnh trong src/assets (kể cả photos/) trước khi vào app,
 * để hover/popup hiện ảnh ngay, không phải chờ mạng ở production.
 */

// Vite tự gom mọi ảnh trong src/assets, trả về URL đã hash cho production.
// Nếu dùng Vite 4 trở xuống: đổi `query: '?url', import: 'default'` thành `as: 'url'`.
const modules = import.meta.glob('../assets/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

export const ASSET_IMAGE_URLS: string[] = Object.values(modules)

const TIMEOUT_MS = 20000

// Giữ tham chiếu để trình duyệt không bỏ ảnh đã giải mã khỏi bộ nhớ
const keep: HTMLImageElement[] = []

function loadOne(src: string): Promise<void> {
  return new Promise<void>(resolve => {
    const img = new Image()
    img.decoding = 'async'
    keep.push(img)

    const timer = setTimeout(resolve, TIMEOUT_MS) // quá lâu thì bỏ qua, không kẹt loader
    const finish = () => { clearTimeout(timer); resolve() }

    img.src = src
    if (typeof img.decode === 'function') {
      img.decode().then(finish, finish) // lỗi vẫn finish để không chặn app
    } else {
      img.onload = finish
      img.onerror = finish
    }
  })
}

export async function preloadImages(urls: string[] = ASSET_IMAGE_URLS): Promise<void> {
  await Promise.all(urls.map(loadOne))
}