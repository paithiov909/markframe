import { useEffect, useState } from "react";
import type { ImageMeta } from "./copy";

function Frame({ image }: { image: ImageMeta }) {
  const [shown, setShown] = useState<ImageMeta | null>(null);
  const [failed, setFailed] = useState("");

  const layers = shown && shown.id !== image.id ? [shown, image] : [image];

  return (
    <>
      {layers.map((item) => (
        <img
          key={item.id}
          src={`/api/images/${item.id}/content`}
          alt={item === image ? image.filename : ""}
          onLoad={(event) => {
            setFailed("");
            event.currentTarget.classList.add("ready");
          }}
          onAnimationEnd={() => setShown(item)}
          onError={() => setFailed(item.id)}
        />
      ))}
      {failed === image.id && <p role="alert">Unable to load image.</p>}
    </>
  );
}

type Props = {
  image: ImageMeta | null;
  images: ImageMeta[];
  error: string;
  onSelect: (image: ImageMeta) => void;
  onReview: () => void;
};

export function DisplayView({
  image,
  images,
  error,
  onSelect,
  onReview,
}: Props) {
  const [idle, setIdle] = useState(false);
  const index = images.findIndex((item) => item.id === image?.id);
  const previous = images[index + 1];
  const next = images[index - 1];

  useEffect(() => {
    let timer: number;
    function wake() {
      setIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdle(true), 2500);
    }
    const events = ["pointermove", "pointerdown", "keydown", "focusin"];
    events.forEach((name) => window.addEventListener(name, wake));
    wake();
    return () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, wake));
    };
  }, []);

  return (
    <main
      className={idle ? "display idle" : "display"}
      aria-label="Display view"
    >
      {image ? <Frame image={image} /> : <p>No images</p>}
      {error && <p role="alert">{error}</p>}
      <nav aria-label="Display controls">
        <button
          aria-label="Previous image"
          disabled={!previous}
          onClick={() => onSelect(previous)}
        >
          ←
        </button>
        <button onClick={onReview}>Review</button>
        <button
          aria-label="Next image"
          disabled={!next}
          onClick={() => onSelect(next)}
        >
          →
        </button>
      </nav>
    </main>
  );
}
