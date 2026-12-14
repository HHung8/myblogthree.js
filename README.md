# Hùng Blog
React + Vite + TypeScript + Tailwind CSS v4 + React Three Fiber.

    npm install
    npm run dev

Thêm bài viết mới trong `src/data/posts.ts`.

## Diorama (cảnh 3D ở trang About)

Mọi thứ nằm trong `src/diorama/`:

| File | Dùng để |
|---|---|
| `config.ts` | **Chỉnh giao diện**: màu, chữ, popup, vị trí/xoay/kích thước đồ vật, camera, ánh sáng, hiệu ứng, nền đất & hoa |
| `models/*` | Hình dạng voxel của từng đồ vật (lều, giá vẽ, laptop, cặp sách, máy ảnh, cây…) |
| `effects.tsx` | Lửa, khói, than hồng, đom đóm, lá rơi, sao |
| `Scene.tsx` | Ghép cảnh từ config (tường kính, đồ vật, hậu kỳ) |
| `InfoPopup.tsx` | Popup khi bấm vào đồ vật |
| `voxel.tsx` | Bộ máy voxel (hiếm khi cần sửa) |
