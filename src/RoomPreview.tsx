import { useEffect, useMemo, useRef, useState } from "react";
import { Download, ImagePlus, RotateCcw } from "lucide-react";
import { img, palette, type Product } from "./data";
import "./preview.css";

type Pose = { x: number; y: number; size: number };
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(v, max));
function fit(p: Pose, ratio: number) {
  const size = clamp(
    p.size,
    1,
    Math.max(1, Math.floor(Math.min(96, 94 / ratio))),
  );
  return {
    size,
    x: clamp(p.x, size / 200, 1 - size / 200),
    y: clamp(p.y, (size * ratio) / 100, 0.985),
  };
}

// Use the strongest continuous horizontal edge in the lower half as the skirting board.
// All positions refer to the centre of the base of the product, in image fractions.
function analyse(image: HTMLImageElement) {
  const sample = document.createElement("canvas");
  sample.width = 120;
  sample.height = 100;
  const ctx = sample.getContext("2d")!;
  ctx.drawImage(image, 0, 0, 120, 100);
  const pixels = ctx.getImageData(0, 0, 120, 100).data;
  function light(x: number, y: number) {
    const i = 4 * (y * 120 + x);
    return (pixels[i] + 2 * pixels[i + 1] + pixels[i + 2]) / 4;
  }
  let floor = 67,
    best = 7;
  for (let y = 47; y < 84; y++) {
    let contrast = 0;
    for (let x = 14; x < 106; x++)
      contrast += Math.min(40, Math.abs(light(x, y) - light(x, y - 2)));
    const score = contrast / 92 - Math.abs(67 - y) * 0.26;
    if (score > best) {
      best = score;
      floor = y;
    }
  }
  const aspect = image.width / image.height;
  let x = 60,
    min = Infinity;
  for (let mid = 45; mid <= 75; mid += 3) {
    let edges = 0;
    for (let i = mid - 31; i < mid + 31; i++)
      for (let j = floor - 19; j < floor; j++)
        edges += Math.abs(light(i + 1, j) - light(i, j));
    const cost = edges + Math.abs(mid - 60) * 90;
    if (cost < min) {
      min = cost;
      x = mid;
    }
  }
  let sum = 0;
  for (let i = 20; i < 100; i++) sum += light(i, floor - 6);
  return {
    image,
    aspect,
    x: x / 120,
    floor: floor / 100,
    brightness: clamp(0.65 + sum / 48000, 0.7, 1.04),
  };
}
async function load(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}
// Preserve luminance detail and alpha. Keep dark legs and light bedding untinted.
function tint(item: HTMLImageElement, hex: string) {
  const layer = document.createElement("canvas");
  layer.width = item.width;
  layer.height = item.height;
  const ctx = layer.getContext("2d")!;
  ctx.drawImage(item, 0, 0);
  const frame = ctx.getImageData(0, 0, item.width, item.height),
    data = frame.data;
  const target =
    hex === "#fff"
      ? [255, 255, 255]
      : [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  let sum = 0,
    count = 0;
  for (let i = 0; i < data.length; i += 4) {
    const l = (data[i] + 2 * data[i + 1] + data[i + 2]) / 4;
    if (data[i + 3] > 128 && l > 38 && l < 232) {
      sum += l;
      count++;
    }
  }
  const base = count ? sum / count : 150;
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const l = (data[i] + 2 * data[i + 1] + data[i + 2]) / 4;
    const neutral =
      Math.max(data[i], data[i + 1], data[i + 2]) -
      Math.min(data[i], data[i + 1], data[i + 2]);
    const weight =
      clamp((l - 14) / 40, 0, 1) * clamp((235 - l + neutral) / 30, 0, 1);
    for (let channel = 0; channel < 3; channel++) {
      const tone = target[channel] * 0.93 + (l - base) * 0.92;
      data[i + channel] += weight * (tone - data[i + channel]);
    }
  }
  ctx.putImageData(frame, 0, 0);
  return layer;
}
type Scene = ReturnType<typeof analyse>;
export function RoomPreview({
  product,
  color,
  variants,
  choose,
}: {
  product: Product;
  color: string;
  variants: Record<string, string>;
  choose: (color: string) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    file = useRef<HTMLInputElement>(null);
  const drag = useRef<{ dx: number; dy: number; id: number } | null>(null);
  const [scene, setScene] = useState<Scene>(),
    [adjusted, setPose] = useState<Pose>(),
    [before, showBefore] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [custom, setCustom] = useState(false);

  const source = img(
    variants[color] ? "cut-" + variants[color] : product.cover,
  );
  const approximate = color !== product.color && !variants[color];
  const [item, setItem] = useState<HTMLImageElement>();
  const renderItem = useMemo(
    () => (item && approximate ? tint(item, palette[color]) : item),
    [item, approximate, color],
  );
  const ready = item?.src === new URL(source, document.baseURI).href;
  const wall = product.id === "s2";
  const sampleRoom = wall || product.h >= 140 ? "try-wall" : "try-room";
  const ratio = scene && item ? (scene.aspect * item.height) / item.width : 1;
  const maxSize = Math.max(1, Math.floor(Math.min(96, 94 / ratio)));
  const initial =
    scene &&
    fit(
      {
        x: scene.x,
        y: wall ? scene.floor * 0.72 : Math.min(0.94, scene.floor + 0.115),
        size: Math.round(
          Math.min(
            maxSize,
            Math.max(10, ((105 / scene.aspect) * product.w) / 220),
            (wall ? 36 : 78) / ratio,
          ),
        ),
      },
      ratio,
    );
  const pose = adjusted ? fit(adjusted, ratio) : initial;
  useEffect(() => {
    let active = true;
    load(source)
      .then((im) => {
        if (active) setItem(im);
      })
      .catch(() => {
        if (active) setError("Не удалось загрузить фото товара.");
      });
    return () => {
      active = false;
    };
  }, [source]);
  async function changeRoom(sample: string, photo?: File) {
    if (
      photo &&
      (!/^image\/(jpeg|webp|png|heic|heif|avif)$/i.test(photo.type) ||
        photo.size > 25 * 1024 * 1024)
    ) {
      setError("Выберите фотографию JPG, PNG или WebP до 25 МБ.");
      return;
    }
    setBusy(true);
    setError("");
    const url = photo ? URL.createObjectURL(photo) : img(sample);
    try {
      const room = analyse(await load(url));
      setCustom(!!photo);
      setScene(room);
      setPose(undefined);
      showBefore(false);
    } catch {
      setError("Не удалось открыть снимок. Попробуйте JPG или PNG.");
    } finally {
      if (photo) URL.revokeObjectURL(url);
      setBusy(false);
    }
  }
  useEffect(() => {
    void changeRoom(sampleRoom);
  }, [sampleRoom]);
  useEffect(() => {
    const el = canvas.current;
    if (!el || !scene || !pose) return;
    const { image, aspect, brightness } = scene;
    const w = Math.min(image.width, 1920, Math.round(1920 * aspect)),
      h = Math.round(w / aspect);
    if (el.width !== w || el.height !== h) {
      el.width = w;
      el.height = h;
    }
    const ctx = el.getContext("2d")!;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(image, 0, 0, w, h);
    if (before || !item || !ready || !renderItem) return;
    const width = (w * pose.size) / 100,
      height = (width * item.height) / item.width;
    ctx.save();
    ctx.translate(w * pose.x, h * pose.y);
    if (!wall && product.id !== "rug")
      for (const [spread, depth, alpha] of [
        [0.64, 0.073, 0.45],
        [0.53, 0.022, 0.7],
      ]) {
        ctx.save();
        ctx.scale(width * spread, width * depth);
        const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        shadow.addColorStop(0, "rgba(35,21,10," + alpha + ")");
        shadow.addColorStop(1, "rgba(35,21,10,0)");
        ctx.fillStyle = shadow;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
      }
    ctx.filter = "brightness(" + brightness + ")";
    ctx.drawImage(renderItem, -width / 2, -height, width, height);
    ctx.restore();
  }, [scene, pose, item, before, ready, wall, product.id, renderItem]);
  function move(p: Pose) {
    if (scene) {
      showBefore(false);
      setPose(fit(p, ratio));
    }
  }
  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) / r.width,
      y: (e.clientY - r.top) / r.height,
    };
  }
  return (
    <div className="tryPanel">
      <div className="tryStage">
        <canvas
          ref={canvas}
          tabIndex={0}
          aria-label={
            product.name +
            ". Перемещайте предмет пальцем или клавишами со стрелками."
          }
          onPointerDown={(e) => {
            if (!pose || !e.isPrimary || before) return;
            const p = point(e);
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = {
              dx: p.x - pose.x,
              dy: p.y - pose.y,
              id: e.pointerId,
            };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (d?.id !== e.pointerId || !pose) return;
            const p = point(e);
            move({ ...pose, x: p.x - d.dx, y: p.y - d.dy });
          }}
          onLostPointerCapture={() => (drag.current = null)}
          onKeyDown={(e) => {
            if (!pose || !e.key.startsWith("Arrow")) return;
            e.preventDefault();
            move({
              ...pose,
              x:
                pose.x +
                (e.key === "ArrowLeft"
                  ? -0.015
                  : e.key === "ArrowRight"
                    ? 0.015
                    : 0),
              y:
                pose.y +
                (e.key === "ArrowUp"
                  ? -0.015
                  : e.key === "ArrowDown"
                    ? 0.015
                    : 0),
            });
          }}
        />
        <button
          className="tryToggle"
          disabled={!scene}
          onClick={() => showBefore(!before)}
        >
          {before ? "С товаром" : "Без товара"}
        </button>
      </div>
      <div className="tryTools">
        <strong>{custom ? "Ваше фото" : "Пример комнаты"}</strong>
        <p>
          Снимите свободное место прямо перед собой, чтобы были видны пол и
          стена.
        </p>
        <input
          hidden
          ref={file}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void changeRoom(sampleRoom, f);
            e.target.value = "";
          }}
        />
        <button
          className="primary"
          disabled={busy}
          onClick={() => file.current?.click()}
        >
          <ImagePlus />
          {busy ? "Загрузка…" : custom ? "Заменить фото" : "Загрузить фото"}
        </button>
        <small>Фото остаётся на вашем устройстве.</small>
        {error && (
          <p role="alert" className="red">
            {error}
          </p>
        )}
        {scene && pose && (
          <>
            <div>
              Цвет · <b>{color}</b>
            </div>
            {product.colors.length > 1 && (
              <div className="swatches">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    aria-label={c}
                    title={c}
                    aria-pressed={color === c}
                    style={{ background: palette[c] }}
                    onClick={() => {
                      choose(c);
                      showBefore(false);
                    }}
                  />
                ))}
              </div>
            )}
            {approximate && (
              <small>
                Цвет смоделирован и может отличаться от реальной обивки.
              </small>
            )}
            <label>
              Размер на фото
              <input
                type="range"
                min="1"
                max={maxSize}
                value={pose.size}
                onChange={(e) =>
                  move({ ...pose, size: Number(e.target.value) })
                }
              />
            </label>
            <small>
              Перетащите предмет на нужное место. Масштаб приблизительный.
              Размеры модели — {product.sizes}.
            </small>
            <div className="tryActions">
              <button
                className="outline"
                aria-label="Вернуть исходное положение"
                title="Вернуть исходное положение"
                onClick={() => initial && move(initial)}
              >
                <RotateCcw />
              </button>
              <button
                className="outline"
                disabled={!ready || busy || before}
                onClick={() => {
                  const a = document.createElement("a");
                  a.download = product.id + ".jpg";
                  a.href = canvas.current!.toDataURL("image/jpeg", 0.92);
                  a.click();
                }}
              >
                <Download />
                Сохранить фото
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
