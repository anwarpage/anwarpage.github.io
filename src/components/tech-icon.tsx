import Image from 'next/image';

type TechIconMeta = {
  src: string;
  invertOnDark?: boolean;
  brightenOnDark?: boolean;
  wide?: boolean;
};

const EXACT_ICONS: Record<string, TechIconMeta> = {
  python: { src: '/icons/tech/python.svg' },
  pytorch: { src: '/icons/tech/pytorch.svg' },
  opencv: { src: '/icons/tech/opencv.svg' },
  numpy: { src: '/icons/tech/numpy.svg' },
  fastapi: { src: '/icons/tech/fastapi.svg' },
  pydantic: { src: '/icons/tech/pydantic-icon.svg' },
  pytest: { src: '/icons/tech/pytest.svg' },
  react: { src: '/icons/tech/react.svg' },
  typescript: { src: '/icons/tech/typescript.svg' },
  javascript: { src: '/icons/tech/javascript.svg' },
  'tailwind css': { src: '/icons/tech/tailwindcss.svg' },
  'tailwind css 4': { src: '/icons/tech/tailwindcss.svg' },
  'svelte 5': { src: '/icons/tech/svelte.svg' },
  'sveltekit 2': { src: '/icons/tech/svelte.svg' },
  'supabase (postgres, auth, rls)': { src: '/icons/tech/supabase.svg' },
  'gsap & lenis': { src: '/icons/tech/gsap.svg', invertOnDark: true, wide: true },
  'vitest & playwright': { src: '/icons/tech/vitest.svg' },
  playwright: { src: '/icons/tech/playwright.svg' },
  vercel: { src: '/icons/tech/vercel.svg', invertOnDark: true },
  php: { src: '/icons/tech/php.svg', wide: true },
  laravel: { src: '/icons/tech/laravel.svg' },
  sqlite: { src: '/icons/tech/sqlite.svg', wide: true },
  mysql: { src: '/icons/tech/mysql.svg' },
  kotlin: { src: '/icons/tech/kotlin.svg' },
  'jetpack compose': { src: '/icons/tech/jetpackcompose.svg' },
  'appwrite (auth, databases, storage)': { src: '/icons/tech/appwrite-icon.svg' },
  flutter: { src: '/icons/tech/flutter.svg' },
  dart: { src: '/icons/tech/dart.svg' },
  'c++': { src: '/icons/tech/c-plusplus.svg' },
  'c standard library (stdlib.h)': { src: '/icons/tech/c.svg' },
  'windows api (windows.h)': { src: '/icons/tech/windows.svg' },
  postgresql: { src: '/icons/tech/postgres.svg' },
  'celery & redis': { src: '/icons/tech/celery.svg' },
  minio: { src: '/icons/tech/minio.svg' },
  'sqlalchemy & alembic': { src: '/icons/tech/sqlalchemy.svg', wide: true },
  'deepseek llm': { src: '/icons/tech/deepseek.svg' },
  'telegram bot api': { src: '/icons/tech/telegram.svg' },
  'asyncio & aiohttp': { src: '/icons/tech/aiohttp.svg' },
  'esp32-cam (c/c++)': { src: '/icons/tech/espressif.svg' },
  'mediapipe pose': { src: '/icons/tech/mediapipe.svg' },
  'scikit-learn': { src: '/icons/tech/scikitlearn.svg' },
  'ultralytics yolo': { src: '/icons/tech/ultralytics.svg', brightenOnDark: true },
  'yolov8 (ultralytics)': { src: '/icons/tech/ultralytics.svg', brightenOnDark: true },
  roboflow: { src: '/icons/tech/roboflow.svg' },
  'html/css/javascript': { src: '/icons/tech/html-5.svg' }
};

const PREFIX_ICONS: Array<[string, TechIconMeta]> = [
  ['svelte', { src: '/icons/tech/svelte.svg' }],
  ['tailwind', { src: '/icons/tech/tailwindcss.svg' }],
  ['supabase', { src: '/icons/tech/supabase.svg' }],
  ['appwrite', { src: '/icons/tech/appwrite-icon.svg' }],
  ['postgres', { src: '/icons/tech/postgres.svg' }],
  ['ultralytics', { src: '/icons/tech/ultralytics.svg', brightenOnDark: true }],
  ['yolov', { src: '/icons/tech/ultralytics.svg', brightenOnDark: true }],
  ['deepseek', { src: '/icons/tech/deepseek.svg' }],
  ['mediapipe', { src: '/icons/tech/mediapipe.svg' }],
  ['esp32', { src: '/icons/tech/espressif.svg' }],
  ['telegram', { src: '/icons/tech/telegram.svg' }]
];

function resolveTechIcon(name: string): TechIconMeta | null {
  const key = name.trim().toLowerCase();
  if (EXACT_ICONS[key]) return EXACT_ICONS[key];
  for (const [prefix, meta] of PREFIX_ICONS) {
    if (key.startsWith(prefix)) return meta;
  }
  return null;
}

export function TechIcon({ name }: { name: string }) {
  const meta = resolveTechIcon(name);
  if (!meta) return null;

  const toneClass = meta.invertOnDark
    ? 'dark:invert'
    : meta.brightenOnDark
      ? 'dark:brightness-[2.4] dark:saturate-150'
      : '';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center ${
        meta.wide ? 'h-4 w-5' : 'h-4 w-4'
      }`}
    >
      <Image
        src={meta.src}
        alt=""
        width={meta.wide ? 20 : 16}
        height={16}
        className={`max-h-full max-w-full object-contain ${toneClass}`}
      />
    </span>
  );
}
