import { useEffect, useRef, useState } from "react";
import { Download, ImagePlus, RotateCcw } from "lucide-react";
import { img, palette } from "./data";
import "./preview.css";

type Pose = { x: number; y: number; size: number };
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(v, max));
function fit(p: Pose, aspect: number) {
  const size = clamp(p.size, 15, Math.min(96, 210 / aspect));
  return {
    size,
    x: clamp(p.x, size / 200, 1 - size / 200),
    y: clamp(p.y, (size / 100) * aspect * 0.4, 0.985),
  };
}

// Use the strongest continuous horizontal edge in the lower half as the skirting board.
// All positions refer to the centre of the base of the sofa, in image fractions.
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
  const pose = fit(
    {
      x: x / 120,
      y: Math.min(0.93, floor / 100 + 0.115),
      size: Math.round(clamp(105 / aspect, 42, 86)),
    },
    aspect,
  );
  return {
    image,
    aspect,
    pose,
    brightness: clamp(0.65 + sum / 48000, 0.7, 1.04),
  };
}
async function load(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}
type Scene = ReturnType<typeof analyse>;
export function RoomPreview({
  color,
  variants,
  choose,
}: {
  color: string;
  variants: Record<string, string>;
  choose: (color: string) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    file = useRef<HTMLInputElement>(null);
  const drag = useRef<{ dx: number; dy: number; id: number } | null>(null);
  const [scene, setScene] = useState<Scene>(),
    [pose, setPose] = useState<Pose>(),
    [before, showBefore] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [custom, setCustom] = useState(false);
  const shade = variants[color] ? color : "Бежевый";
  const source = img(
    variants[shade] ? "cut-" + variants[shade] : "cut-bergamo",
  );
  const [sofa, setSofa] = useState<HTMLImageElement>();
  useEffect(() => {
    let active = true;
    load(source)
      .then((im) => {
        if (active) setSofa(im);
      })
      .catch(() => {
        if (active) setError("Не удалось загрузить фото дивана.");
      });
    return () => {
      active = false;
    };
  }, [source]);
  async function changeRoom(photo?: File) {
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
    const url = photo ? URL.createObjectURL(photo) : img("try-room");
    try {
      const room = analyse(await load(url));
      setCustom(!!photo);
      setScene(room);
      setPose(room.pose);
      showBefore(false);
    } catch {
      setError("Не удалось открыть снимок. Попробуйте JPG или PNG.");
    } finally {
      if (photo) URL.revokeObjectURL(url);
      setBusy(false);
    }
  }
  useEffect(() => {
    void changeRoom();
  }, []);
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
    if (before || !sofa) return;
    const width = (w * pose.size) / 100,
      height = (width * sofa.height) / sofa.width;
    ctx.save();
    ctx.translate(w * pose.x, h * pose.y);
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
    ctx.drawImage(sofa, -width / 2, -height, width, height);
    ctx.restore();
  }, [scene, pose, sofa, before]);
  function move(p: Pose) {
    if (scene) {
      showBefore(false);
      setPose(fit(p, scene.aspect));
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
          aria-label="Примерка дивана. Перемещайте диван пальцем или клавишами со стрелками."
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
          {before ? "С диваном" : "Без дивана"}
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
            if (f) void changeRoom(f);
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
              Цвет · <b>{shade}</b>
            </div>
            <div className="swatches">
              {["Бежевый", ...Object.keys(variants)].map((c) => (
                <button
                  key={c}
                  aria-label={c}
                  title={c}
                  aria-pressed={shade === c}
                  style={{ background: palette[c] }}
                  onClick={() => {
                    choose(c);
                    showBefore(false);
                  }}
                />
              ))}
            </div>
            {color !== shade && (
              <small>
                Выбранного оттенка нет для примерки. Показан бежевый.
              </small>
            )}
            <label>
              Размер на фото
              <input
                type="range"
                min="15"
                max={Math.floor(Math.min(96, 210 / scene.aspect))}
                value={pose.size}
                onChange={(e) =>
                  move({ ...pose, size: Number(e.target.value) })
                }
              />
            </label>
            <small>
              Перетащите диван на нужное место. Масштаб приблизительный, ширина
              дивана 220 см.
            </small>
            <div className="tryActions">
              <button
                className="outline"
                aria-label="Вернуть исходное положение"
                title="Вернуть исходное положение"
                onClick={() => move(scene.pose)}
              >
                <RotateCcw />
              </button>
              <button
                className="outline"
                disabled={
                  !sofa ||
                  busy ||
                  before ||
                  !sofa.src.endsWith(source.replace(/^\.\//, ""))
                }
                onClick={() => {
                  const a = document.createElement("a");
                  a.download = "bergamo.jpg";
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
